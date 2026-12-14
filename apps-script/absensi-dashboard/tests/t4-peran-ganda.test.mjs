import assert from 'node:assert/strict';
import {createHmac} from 'node:crypto';
import test from 'node:test';
import vm from 'node:vm';
import {sessionHarness,plain} from './support/sesi-harness.mjs';
import {pengajarHarness} from './support/pengajar-harness.mjs';

function setup(x=sessionHarness()){

  const {t,admin,call,asOwner}=x,{c}=t;
  c.console={log(){}};
  c.Utilities.computeHmacSha256Signature=(value,key)=>[...createHmac('sha256',key).update(value).digest()];
  asOwner();
  c.siapkanFondasiAksesPanitia({konfirmasi:true});
  const owner=t.users().find(u=>u.email==='owner@test.invalid');
  function change(id,peran,status='aktif',suffix='001',who=admin){
    const user=call(who,'muatManajemenAksesPanitia').pengguna.find(u=>u.id===id);
    return call(who,'aturPeranTambahanPanitia',{id,peran,status,versi:user.versi_peran,id_permintaan:'t4_role_'+id+'_'+peran+'_'+suffix});
  }
  return {...x,c,change,owner};
}

for(const cache of [false,true]){
  test('T4 perpindahan membatasi hak dan mempertahankan tenggat sesi, cache '+cache,()=>{
    const {c,t,admin,owner,call,change}=setup();
    if(cache)c.aktifkanCacheOtorisasiPanitia();else c.matikanCacheOtorisasiPanitia();
    const initial=c.muatSesiAplikasiPanitia(admin.token);
    assert.equal(initial.peran_aktif,'admin_pelatihan');
    assert.deepEqual(plain(initial.peran_tersedia),['admin_pelatihan']);
    assert.throws(()=>c.gantiPeranAktif('petugas_kelas'),/SESI_DIPERLUKAN/);
    assert.throws(()=>call(admin,'gantiPeranAktif','petugas_kelas'),/Peran tidak tersedia/);
    change(owner.id,'petugas_kelas');
    call(admin,'simpanPenugasanPanitia',{pengguna:owner.id,program:'PRG001',jenjang:'JEN001',status:'aktif',id_permintaan:'t4_owner_assign_scope_01'});
    const staff=call(admin,'gantiPeranAktif','petugas_kelas');
    assert.equal(staff.peran,'petugas_kelas');
    assert.equal(staff.expires,initial.expires);
    assert.deepEqual(staff.jenjang.map(x=>x.id),['JEN001']);
    assert.equal(c.muatSesiAplikasiPanitia(admin.token).peran,'petugas_kelas');
    assert.throws(()=>call(admin,'muatManajemenAksesPanitia'),/AKSES_DITOLAK/);
    assert.throws(()=>call(admin,'muatKehadiranIndex','SES002'),/AKSES_DITOLAK/);
    assert.equal(call(admin,'muatKehadiranIndex','SES001').sukses,true);
    assert.throws(()=>c.panggilAplikasiPanitia({token:admin.token,nama:'muatBerandaIndex',args:[],peran:'admin_pelatihan'}),/PERAN_BERUBAH/);
    assert.throws(()=>c.panggilBacaanDashboardPanitia({token:admin.token,peran:'admin_pelatihan',permintaan:[{nama:'muatPengajuanKoreksiPanitia',args:[]}]}),/PERAN_BERUBAH/);
    c.konteksSesiPanitia_={token:admin.token,peran:'admin_pelatihan',method:'muatBerandaIndex',args:[]};
    try{assert.throws(()=>c.periksaUlangSesiPanitia_(),/PERAN_BERUBAH/);}finally{c.konteksSesiPanitia_=null;}
    assert.equal(call(admin,'gantiPeranAktif','admin_pelatihan').peran,'admin_pelatihan');
    assert.equal(t.access.records('Audit_Aplikasi').filter(r=>r.jenis==='ganti_peran_aktif'&&r.signature).length,2);
  });
}

test('T4 mencabut peran aktif dan mempertahankan sesi lain yang memakai peran utama',()=>{
  const {c,t,staff,admin,u,call,change}=setup();
  c.aktifkanCacheOtorisasiPanitia();
  change(u.id,'pengajar');
  t.provider({profile:{email:'petugas@gmail.com',sub:'998877665544332211001',name:'Petugas Uji'}});
  const second=t.finishApp(t.startApp());
  assert.equal(c.muatSesiAplikasiPanitia(second.token).peran,'petugas_kelas');
  const teacher=call(staff,'gantiPeranAktif','pengajar');
  assert.equal(teacher.peran,'pengajar');
  assert.deepEqual(teacher.sesi,[]);
  assert.deepEqual(teacher.jenjang,[]);
  assert.throws(()=>call(staff,'muatKehadiranIndex','SES001'),/AKSES_DITOLAK/);
  change(u.id,'pengajar','nonaktif','002',admin);
  assert.throws(()=>c.muatSesiAplikasiPanitia(staff.token),/SESI_BERAKHIR/);
  assert.equal(c.muatSesiAplikasiPanitia(second.token).peran,'petugas_kelas');
  assert.throws(()=>call(second,'gantiPeranAktif','pengajar'),/Peran tidak tersedia/);
});

test('T4 peran Pengajar tambahan muncul pada penugasan dan hanya membuka sesi yang ditugaskan',()=>{
  const {c,staff,u,admin,call,change}=setup(pengajarHarness());
  change(u.id,'pengajar');
  assert.ok(call(admin,'muatKelolaPengajar').pengajar.some(p=>p.id===u.id));
  call(admin,'tetapkanPengajarSesi',{id_sesi:'SES002',id_pengajar:u.id,id_permintaan:'t4_teacher_session_001'});
  const teacher=call(staff,'gantiPeranAktif','pengajar');
  assert.deepEqual(teacher.sesi.map(s=>s.id_sesi),['SES002']);
  assert.deepEqual(teacher.jenjang.map(j=>j.id),['JEN002']);
  assert.equal(call(staff,'muatKehadiranIndex','SES002').sukses,true);
  assert.throws(()=>call(staff,'muatKehadiranIndex','SES001'),/AKSES_DITOLAK/);
  const html=c.keluaranAplikasiPanitia_('Beranda','Uji T4').content;
  for(const [,script] of html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g))new vm.Script(script);
  assert.match(html,/panitiaRoleSwitch/);
});

test('T4 hanya mengizinkan Admin Utama memberi peran Admin dan memeriksa versi peran',()=>{
  const {c,t,admin,u,call,change}=setup();
  const extra=t.addUser({email:'admin-t4@test.invalid',peran:'admin_pelatihan',id_permintaan:'t4_add_other_admin_01'});
  t.provider({profile:{email:'admin-t4@test.invalid',sub:'998877665544332211012',name:'Admin T4'}});
  const adminB=t.finishApp(t.startApp());
  assert.throws(()=>change(u.id,'admin_pelatihan','aktif','001',adminB),/Hanya Admin Utama/);
  const old=call(admin,'muatManajemenAksesPanitia').pengguna.find(r=>r.id===u.id);
  change(u.id,'admin_pelatihan');
  assert.throws(()=>change(u.id,'pengajar','aktif','003',adminB),/Hanya Admin Utama/);
  assert.throws(()=>call(admin,'aturPeranTambahanPanitia',{id:u.id,peran:'pengajar',status:'aktif',
    versi:old.versi_peran,id_permintaan:'t4_stale_grant_0001'}),/Peran pengguna berubah/);
  assert.throws(()=>change(extra.id,'admin_pelatihan','nonaktif','002'),/peran utama/);
  const html=c.halamanManajemenAkses_();
  for(const [,script] of html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g))new vm.Script(script);
  assert.match(html,/id="extraRolesCard"/);
});

test('T4 sesi lama kembali ke peran utama dan audit gagal tidak mengubah peran',()=>{
  const {c,t,admin,owner,call,change}=setup();
  const props=c.PropertiesService.getScriptProperties(),key=c.kunciSesiTersimpan_(admin.token);
  const saved=JSON.parse(props.getProperty(key));
  delete saved.peran_aktif;
  props.setProperty(key,JSON.stringify(saved));
  assert.equal(c.muatSesiAplikasiPanitia(admin.token).peran,'admin_pelatihan');
  change(owner.id,'petugas_kelas');
  t.access.fault(({name,op})=>{if(name==='Audit_Aplikasi'&&op==='before')throw Error('Audit gagal');});
  assert.throws(()=>call(admin,'gantiPeranAktif','petugas_kelas'),/Audit gagal/);
  assert.equal(c.muatSesiAplikasiPanitia(admin.token).peran,'admin_pelatihan');
});
