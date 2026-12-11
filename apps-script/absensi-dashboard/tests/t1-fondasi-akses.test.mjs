import assert from 'node:assert/strict';
import {createHmac} from 'node:crypto';
import test from 'node:test';
import {sessionHarness,plain} from './support/sesi-harness.mjs';

function siap(){
  const x=sessionHarness(),{t}=x,{c}=t;
  c.console={log(){}};
  c.Utilities.computeHmacSha256Signature=(value,key)=>[...createHmac('sha256',key).update(value).digest()];
  x.asOwner();
  const second=t.addUser({nama:'Admin Kedua',email:'admin2@test.invalid',peran:'admin_pelatihan',id_permintaan:'t1_create_other_admin'});
  const owner=t.users().find(u=>u.email==='owner@test.invalid');
  c.siapkanFondasiAksesPanitia({konfirmasi:true});
  t.provider({profile:{email:'admin2@test.invalid',sub:'998877665544332211009',name:'Admin Kedua'}});
  const secondSession=t.finishApp(t.startApp());
  const request={target:second.id,sebelumnya:owner.id,konfirmasi:true,id_permintaan:'t1_transfer_admin_0001'};
  return {...x,c,second,owner,secondSession,request};
}

test('T1 menyiapkan tab secara aditif dan memberi peran warisan tanpa migrasi baris',()=>{
  const {t,c,owner,staff,call}=siap();
  const schemas=plain(c.skemaFondasiAkses_());
  for(const [name,header] of Object.entries(schemas))assert.deepEqual(t.access.store[name].values[0],header);
  for(const [name,header] of Object.entries(plain(c.skemaDirektoriAkses_())))assert.deepEqual(t.access.store[name].values[0],header);
  const old=plain(t.access.store);
  c.siapkanFondasiAksesPanitia({konfirmasi:true});
  assert.deepEqual(plain(t.access.store),old);
  assert.equal(c.muatManajemenAksesPanitia().fondasi.utama,owner.id);
  assert.equal(call(staff,'muatKehadiranIndex','SES001').sukses,true);
  assert.throws(()=>call(staff,'muatKehadiranIndex','SES002'),/AKSES_DITOLAK/);
  t.deny();
  assert.throws(()=>c.siapkanFondasiAksesPanitia({konfirmasi:true}),/Hanya pemilik/);
});

test('T1 membatasi pengelolaan Admin, mencatat alih dan pemulihan, serta mengulang tanpa duplikasi',()=>{
  const {t,c,admin,secondSession,owner,second,request,call}=siap();
  assert.throws(()=>call(secondSession,'alihkanAdminUtamaPanitia',request),/Hanya Admin Utama/);
  const newAdmin={nama:'Admin baru',email:'admin3@test.invalid',peran:'admin_pelatihan',status:'aktif',id_permintaan:'t1_deny_create_admin'};
  assert.throws(()=>call(secondSession,'simpanPenggunaPanitia',newAdmin),/Hanya Admin Utama/);
  assert.equal(call(admin,'alihkanAdminUtamaPanitia',request).id,second.id);
  assert.equal(call(admin,'alihkanAdminUtamaPanitia',request).id,second.id);
  assert.throws(()=>call(admin,'simpanPenggunaPanitia',newAdmin),/Hanya Admin Utama/);
  const target=call(secondSession,'muatManajemenAksesPanitia').pengguna.find(u=>u.id===second.id);
  assert.throws(()=>call(secondSession,'simpanPenggunaPanitia',{...target,status:'nonaktif',id_permintaan:'t1_deny_disable_head'}),/Alihkan jabatan/);
  assert.equal(t.access.records('Audit_Aplikasi').length,1);
  assert.ok(t.access.records('Audit_Aplikasi')[0].signature);
  t.deny();
  assert.throws(()=>c.pulihkanAdminUtamaPanitia(request),/Hanya pemilik/);
  assert.throws(()=>call(secondSession,'pulihkanAdminUtamaPanitia',request),/Fungsi aplikasi tidak tersedia/);
  assert.throws(()=>c.alihkanAdminUtamaPanitia(request),/Gunakan sesi/);
  c.Session={getActiveUser:()=>({getEmail:()=> 'owner@test.invalid'})};
  c.pulihkanAdminUtamaPanitia({...request,target:owner.id,sebelumnya:second.id,id_permintaan:'t1_recover_admin_0001'});
  assert.equal(c.muatManajemenAksesPanitia().fondasi.utama,owner.id);
  const ordinary=call(admin,'muatManajemenAksesPanitia').pengguna.find(u=>u.id===second.id);
  call(admin,'simpanPenggunaPanitia',{...ordinary,peran:'pengajar',id_permintaan:'t1_change_admin_role'});
  assert.equal(t.access.records('Peran_Pengguna').find(r=>r.id_pengguna===second.id&&r.peran==='admin_pelatihan').status,'nonaktif');
  assert.equal(t.access.records('Audit_Aplikasi').length,2);
});

test('T1 membatalkan cache pada transaksi terputus dan memulihkan audit tepat sekali',()=>{
  const {t,c,admin,request,call,second}=siap();
  c.aktifkanCacheOtorisasiPanitia();
  call(admin,'muatBerandaIndex');
  assert.ok(c.bacaSesiPanitiaCepat_(admin.token,true));
  t.access.fault(({name,op})=>{if(name==='Audit_Aplikasi'&&op==='after')throw Error('gangguan setelah baris audit ditulis');});
  assert.throws(()=>call(admin,'alihkanAdminUtamaPanitia',request),/belum selesai/);
  assert.equal(c.bacaSesiPanitiaCepat_(admin.token,true),null);
  assert.throws(()=>call(admin,'muatBerandaIndex'),/AKSES_DITAHAN/);
  t.access.fault(()=>{});
  c.pulihkanTransaksiAksesPanitia();
  assert.equal(c.muatManajemenAksesPanitia().fondasi.utama,second.id);
  assert.equal(t.access.records('Audit_Aplikasi').length,1);
  assert.equal(t.access.records('Audit_Aplikasi')[0].pelaku,'owner@test.invalid');
});

test('T1 menampilkan transaksi parsial di panel pemilik saat peran utama belum sinkron',()=>{
  const {t,c,admin,owner,request,call,second}=siap();
  call(admin,'alihkanAdminUtamaPanitia',request);
  c.pulihkanAdminUtamaPanitia({...request,target:owner.id,sebelumnya:second.id,id_permintaan:'t1_recover_to_edit_01'});
  const ordinary=call(admin,'muatManajemenAksesPanitia').pengguna.find(u=>u.id===second.id);
  t.access.fault(({name,op})=>{if(name==='Peran_Pengguna'&&op==='before')throw Error('gangguan sebelum perubahan peran');});
  assert.throws(()=>call(admin,'simpanPenggunaPanitia',{...ordinary,peran:'pengajar',id_permintaan:'t1_partial_role_edit'}),/belum selesai/);
  const panel=c.muatManajemenAksesPanitia();
  assert.equal(panel.tertunda.length,1);
  assert.equal(panel.fondasi.bolehAlih,false);
  t.access.fault(()=>{});
  c.pulihkanTransaksiAksesPanitia();
  assert.equal(c.muatManajemenAksesPanitia().tertunda.length,0);
  assert.equal(t.access.records('Peran_Pengguna').find(r=>r.id_pengguna===second.id&&r.peran==='pengajar').status,'aktif');
});

test('Tindakan status akun melindungi Admin Utama, pemilik, dan Admin lain',()=>{
  const {admin,staff,second,secondSession,owner,call,request}=siap();
  const update=(actor,target,status='nonaktif')=>call(actor,'ubahStatusPenggunaPanitia',{
    id:target.id,versi:target.versi,status,id_permintaan:'uji_status_'+target.id
  });
  const users=call(admin,'muatManajemenAksesPanitia').pengguna;
  const kepala=users.find(a=>a.id===owner.id),biasa=users.find(a=>a.id===second.id);
  assert.equal(kepala.boleh_ubah_status,false);
  assert.equal(biasa.boleh_ubah_status,true);
  assert.throws(()=>update(admin,kepala),/Alihkan jabatan/);
  assert.throws(()=>update(secondSession,biasa),/Hanya Admin Utama/);
  assert.throws(()=>update(staff,biasa),/AKSES_DITOLAK/);
  call(admin,'alihkanAdminUtamaPanitia',request);
  assert.throws(()=>update(secondSession,kepala),/pemilik spreadsheet/);
});
