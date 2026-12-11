import assert from 'node:assert/strict';
import {createHmac} from 'node:crypto';
import test from 'node:test';
import vm from 'node:vm';
import {sessionHarness,plain} from './support/sesi-harness.mjs';

function setup(){
  const x=sessionHarness(),{t}=x,{c}=t;
  c.console={log(){}};
  c.Utilities.computeHmacSha256Signature=(value,key)=>[...createHmac('sha256',key).update(value).digest()];
  x.asOwner();
  c.siapkanFondasiAksesPanitia({konfirmasi:true});
  function oauth(email,sub,patch={}){
    const start=c.mulaiPermohonanAksesPanitia();
    const proof=JSON.parse(t.cache.get('GOOGLE-AKSES|'+start.state));
    t.provider({profile:{email,sub,name:'Pemohon Uji',email_verified:true,...patch},claims:{nonce:proof.nonce}});
    const args={state:start.state,code:'test_code',browser_key:start.browser_key};
    return {start,args,finish:()=>({...plain(c.selesaikanCallbackLoginPanitia(args)),key:start.browser_key})};
  }
  const login=(email='pemohon@test.invalid',sub='998877665544332211101')=>oauth(email,sub).finish();
  const call=(user,nama,data={})=>plain(c.panggilPemohon({nama,data,token:user.token_pemohon,browser_key:user.key}));
  const submit=(user,suffix='01',data={})=>call(user,'kirimPermohonan',{peran:'petugas_kelas',cakupan:'Program Uji / Jenjang Dasar',id_permintaan:'t2_new_request_'+suffix,...data});
  return {...x,c,oauth,login,call,submit,app:x.call};
}

test('T2 memisahkan callback OAuth, browser, dan sesi panitia',()=>{
  const x=setup(),{c,oauth,call}=x;
  const flow=oauth('pemohon@test.invalid','998877665544332211101');
  assert.throws(()=>c.verifikasiUjiLoginGoogle(flow.args),/Tujuan login tidak sesuai/);
  assert.throws(()=>c.selesaikanCallbackLoginPanitia({...flow.args,browser_key:'a'.repeat(64)}),/browser/);
  const user=flow.finish();
  assert.throws(()=>flow.finish(),/kedaluwarsa/);
  assert.equal(user.jenis,'pendaftaran');
  assert.equal(user.token,undefined);
  for(const nama of Object.keys(c.fungsiAplikasiPanitia_())){
    assert.throws(()=>c.panggilAplikasiPanitia({nama,args:[],token:user.token_pemohon}),/SESI_BERAKHIR/);
  }
  assert.throws(()=>call({...user,key:'b'.repeat(64)},'muatPermohonanSaya'),/Sesi permohonan/);
  assert.throws(()=>call({...user,token_pemohon:user.token_pemohon.replace(/^./,'!')},'muatPermohonanSaya'),/Sesi permohonan/);
  assert.throws(()=>call({...user,token_pemohon:x.admin.token},'muatPermohonanSaya'),/Sesi permohonan/);
  assert.throws(()=>call(user,'muatBerandaIndex'),/Tindakan permohonan/);
  const [body]=user.token_pemohon.split('.');
  const claims=JSON.parse(Buffer.from(body,'base64url'));
  const expired=Buffer.from(JSON.stringify({...claims,exp:Date.now()-1})).toString('base64url');
  assert.throws(()=>call({...user,token_pemohon:expired+'.'+c.tandaTokenPemohon_(expired,c.konfigurasiPemohon_().secret)},'muatPermohonanSaya'),/Sesi permohonan/);
  const unverified=oauth('pemohon@test.invalid','998877665544332211101',{email_verified:false});
  assert.throws(()=>unverified.finish(),/belum terverifikasi/);
});

test('T2 membatasi permohonan sendiri, input, pembatalan, dan tiga permohonan per hari',()=>{
  const {t,login,call,submit}=setup(),a=login(),b=login('lain@test.invalid','998877665544332211102');
  const history=t.access.records('Riwayat_Akses').length;
  assert.throws(()=>submit(a,'invalid_01',{peran:'admin_pelatihan'}),/Pilih Petugas/);
  assert.throws(()=>submit(a,'invalid_02',{keterangan:'=FORMULA()'}),/Keterangan/);
  const first=submit(a,'01',{cakupan:undefined}).permohonan;
  assert.equal(first.cakupan,'');
  assert.equal(first.keterangan,'');
  assert.equal(submit(a,'01',{cakupan:undefined}).permohonan.id,first.id);
  assert.throws(()=>submit(a,'01',{cakupan:'Berbeda'}),/ID permintaan/);
  assert.throws(()=>submit(a,'02'),/satu permohonan aktif/);
  assert.deepEqual(call(b,'muatPermohonanSaya').permohonan,[]);
  assert.throws(()=>call(b,'batalkanPermohonan',{id:first.id,versi:1,id_permintaan:'t2_cross_user_cancel'}),/tidak ditemukan/);
  const cancel=(row,request)=>call(a,'batalkanPermohonan',{id:row.id,versi:row.versi,id_permintaan:'t2_cancel_request_'+request});
  cancel(first,'01');
  cancel(submit(a,'02').permohonan,'02');
  cancel(submit(a,'03').permohonan,'03');
  assert.throws(()=>submit(a,'04'),/tiga permohonan/);
  assert.equal(t.access.records('Riwayat_Akses').length,history);
  const report=call(a,'muatPermohonanSaya').permohonan;
  assert.equal(report.length,3);
  assert.ok(report.every(row=>row.status==='dibatalkan'&&!('sub_pemohon' in row)&&!('catatan_internal' in row)));
});

test('T2 mengarahkan akun terdaftar dan hanya mengizinkan reaktivasi identitas yang cocok',()=>{
  const {t,login,call,submit,u}=setup();
  assert.equal(login('petugas@gmail.com','998877665544332211001').lanjut,'masuk');
  t.addUser({email:'belum-terikat@test.invalid',id_permintaan:'t2_create_unbound_user'});
  assert.equal(login('belum-terikat@test.invalid','998877665544332211188').lanjut,'verifikasi');
  assert.throws(()=>login('petugas@gmail.com','998877665544332211188'),/Identitas Google berbeda/);
  t.access.patch('Pengguna',u.id,'id_pengguna',{status:'nonaktif'});
  const user=login('petugas@gmail.com','998877665544332211001');
  assert.equal(user.jenis,'reaktivasi');
  assert.throws(()=>submit(user),/Jenis permohonan/);
  const result=call(user,'ajukanReaktivasi',{peran:'admin_pelatihan',id_permintaan:'t2_reactivate_request'}).permohonan;
  assert.equal(result.peran,'petugas_kelas');
  assert.equal(result.status,'menunggu_verifikasi');
  assert.equal(t.access.records('Pengguna').find(p=>p.id_pengguna===u.id).status,'nonaktif');
});

test('T2 melanjutkan penulisan terputus dan menolak perbaikan atau pembatalan di luar status',()=>{
  const {t,login,call,submit}=setup(),user=login();
  t.access.fault(({name,op})=>{if(name==='Riwayat_Permohonan'&&op==='after')throw Error('gangguan penyimpanan');});
  assert.throws(()=>submit(user),/gangguan/);
  t.access.fault(()=>{});
  const [row]=call(user,'muatPermohonanSaya').permohonan;
  assert.equal(submit(user).permohonan.id,row.id);
  assert.equal(t.access.records('Permohonan').length,1);
  assert.equal(t.access.records('Riwayat_Permohonan').length,1);
  const edit={id:row.id,versi:1,peran:'pengajar',cakupan:'Program uji',id_permintaan:'t2_correct_request_01'};
  assert.throws(()=>call(user,'perbaikiPermohonan',edit),/menunggu perbaikan/);
  t.access.patch('Permohonan',row.id,'id_permohonan',{status:'perlu_perbaikan',penangan:'USR-admin'});
  assert.throws(()=>call(user,'batalkanPermohonan',{id:row.id,versi:1,id_permintaan:'t2_cancel_assigned_01'}),/tidak dapat dibatalkan/);
  assert.equal(call(user,'perbaikiPermohonan',edit).permohonan.versi,2);
});

test('T2 menyajikan halaman mandiri dan callback tanpa bridge sesi panitia',()=>{
  const {c,oauth}=setup();
  const flow=oauth('pemohon@test.invalid','998877665544332211101');
  for(const query of [{page:'ajukan-akses'},{state:flow.start.state,code:'test_code'}]){
    const html=c.doGet({parameter:query}).content;
    assert.match(html,/Permohonan Akses Pelatihan/);
    assert.doesNotMatch(html,/id="panitia-access-bridge"/);
    const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
    assert.equal(new Set(ids).size,ids.length);
    for(const [,script] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(script);
  }
});

test('Pendaftaran langsung mengaktifkan ketiga peran dan menerbitkan sesi tanpa persetujuan',()=>{
  const {c,t,app,login,call}=setup();
  const owner=c.direktoriAkses_(c.bukuAkses_()).fondasi.utama.id_pengguna;
  const assignments=t.access.records('Penugasan_Jenjang').length;
  for(const [i,peran] of ['admin_pelatihan','petugas_kelas','pengajar'].entries()){
    const email='daftar-'+i+'@test.invalid',sub='99887766554433221110'+i;
    const user=login(email,sub);
    assert.throws(()=>call({...user,key:'b'.repeat(64)},'daftarAksesMandiri',{peran}),/Sesi permohonan/);
    assert.throws(()=>call(user,'daftarAksesMandiri',{peran:'admin_utama'}),/Pilih Admin Pelatihan/);
    const active=call(user,'daftarAksesMandiri',{peran});
    assert.equal(active.tujuan,'aplikasi');
    assert.equal(active.peran,peran);
    assert.equal(c.muatSesiAplikasiPanitia(active.token).peran,peran);
    assert.equal(app(active,'muatBerandaIndex').sukses,true);
    if(peran!=='admin_pelatihan'){
      assert.deepEqual(active.jenjang,[]);
      assert.throws(()=>app(active,'muatManajemenAksesPanitia'),/AKSES_DITOLAK/);
    }
    assert.throws(()=>call(user,'daftarAksesMandiri',{peran}),/Akun sudah aktif/);
    assert.equal(t.access.records('Pengguna').filter(r=>r.email_google===email&&r.google_sub===sub).length,1);
    assert.equal(login(email,sub).lanjut,'masuk');
  }
  assert.equal(t.access.records('Permohonan').length,0);
  assert.equal(t.access.records('Penugasan_Jenjang').length,assignments);
  assert.equal(c.direktoriAkses_(c.bukuAkses_()).fondasi.utama.id_pengguna,owner);
  assert.equal(t.access.records('Riwayat_Akses').filter(r=>r.aksi==='daftar_akses_mandiri'&&r.status_transaksi==='SELESAI').length,3);
});

test('Pendaftaran memakai riwayat awal bersama lalu membaca hasil audit sebelum menerbitkan sesi',()=>{
  const {c,login,call}=setup(),user=login();
  const read=c.tabelAkses_,seen=[];
  c.tabelAkses_=(book,name)=>{
    const result=read(book,name);
    if(name==='Riwayat_Akses'){
      seen.push(plain(result.records.filter(r=>r.data.aksi==='daftar_akses_mandiri')
        .map(r=>r.data.status_transaksi)));
    }
    return result;
  };
  assert.equal(call(user,'daftarAksesMandiri',{peran:'petugas_kelas'}).tujuan,'aplikasi');
  assert.deepEqual(seen,[[],[],['PENDING'],['PENDING','SELESAI']]);
});

test('Pendaftaran langsung memulihkan transaksi dan menutup permohonan lama',()=>{
  const {t,login,call,submit}=setup(),user=login();
  submit(user);
  t.access.fault(({name,op})=>{if(name==='Permohonan'&&op==='after')throw Error('gangguan penulisan');});
  assert.throws(()=>call(user,'daftarAksesMandiri',{peran:'pengajar'}),/belum selesai/);
  t.access.fault(()=>{});
  assert.throws(()=>call(user,'daftarAksesMandiri',{peran:'admin_pelatihan'}),/perubahan akses berbeda/);
  const active=call(user,'daftarAksesMandiri',{peran:'pengajar'});
  assert.equal(active.peran,'pengajar');
  assert.equal(t.access.records('Pengguna').filter(r=>r.email_google===user.email).length,1);
  assert.equal(t.access.records('Permohonan')[0].status,'dibatalkan');
  assert.equal(t.access.records('Riwayat_Permohonan').filter(r=>r.aksi==='diganti_pendaftaran_mandiri').length,1);
});

test('Akun nonaktif dan sesi pemohon lama tidak dapat memilih peran baru',()=>{
  const {t,u,login,call}=setup();
  const old=login();
  call(old,'daftarAksesMandiri',{peran:'pengajar'});
  assert.throws(()=>call(old,'daftarAksesMandiri',{peran:'admin_pelatihan'}),/Akun sudah aktif/);
  t.access.patch('Pengguna',u.id,'id_pengguna',{status:'nonaktif'});
  const inactive=login('petugas@gmail.com','998877665544332211001');
  assert.equal(inactive.jenis,'reaktivasi');
  assert.throws(()=>call(inactive,'daftarAksesMandiri',{peran:'admin_pelatihan'}),/akun baru/);
});

test('T3 meninjau, meminta perbaikan, lalu menyetujui identitas Google tanpa menambah penugasan',()=>{
  const {c,t,admin,staff,app,login,submit}=setup();
  const user=login();
  let row=submit(user).permohonan;
  const decide=(aksi,catatan='',versi=row.versi)=>({id:row.id,versi,aksi,catatan,id_permintaan:'t3_decision_'+aksi+'_001'});
  const act=d=>app(admin,'tanganiPermohonanAksesPanitia',d);
  const own=(nama,data={})=>plain(c.panggilPemohon({nama,data,token:user.token_pemohon,browser_key:user.key}));
  assert.throws(()=>app(staff,'tanganiPermohonanAksesPanitia',decide('ambil')),/AKSES_DITOLAK/);
  assert.throws(()=>act(decide('setujui')),/Ambil permohonan/);
  act(decide('ambil'));
  assert.throws(()=>act(decide('tolak','Alasan')),/Permohonan berubah/);
  row=own('muatPermohonanSaya').permohonan[0];
  assert.equal(row.boleh_batal,false);
  assert.throws(()=>act(decide('perbaikan')),/Isi catatan/);
  act(decide('perbaikan','Mohon lengkapi data.'));
  row=own('muatPermohonanSaya').permohonan[0];
  assert.equal(row.status,'perlu_perbaikan');
  assert.equal(row.catatan,'Mohon lengkapi data.');
  assert.throws(()=>act(decide('setujui')),/Tunggu perbaikan/);
  row=own('perbaikiPermohonan',{id:row.id,versi:row.versi,peran:'pengajar',id_permintaan:'t3_applicant_edit_001'}).permohonan;
  const approve=decide('setujui'),assignments=t.access.records('Penugasan_Jenjang').length;
  act(approve);
  act(approve);
  assert.equal(t.access.records('Penugasan_Jenjang').length,assignments);
  const account=t.access.records('Pengguna').filter(r=>r.email_google==='pemohon@test.invalid');
  assert.equal(account.length,1);
  assert.equal(account[0].google_sub,'998877665544332211101');
  assert.equal(account[0].peran,'pengajar');
  assert.equal(account[0].status,'aktif');
  assert.equal(own('muatPermohonanSaya').aktif,true);
  const again=login();
  assert.equal(again.jenis,'riwayat');
  const report=plain(c.panggilPemohon({nama:'muatPermohonanSaya',token:again.token_pemohon,browser_key:again.key}));
  assert.equal(report.permohonan[0].status,'disetujui');
  assert.equal(report.permohonan[0].catatan,'');
  assert.deepEqual(t.access.records('Antrian_Email').map(r=>r.status),['menunggu','menunggu']);
  const html=c.halamanManajemenAkses_();
  for(const [,script] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(script);
  assert.match(html,/id="applicationsCard"/);
});

test('T3 memulihkan penulisan T2 sebelum klaim dan melanjutkan keputusan dari panel pemilik',()=>{
  const {c,t,admin,staff,asOwner,app,login,submit}=setup();
  const user=login();
  t.access.fault(({name,op})=>{if(name==='Permohonan'&&op==='after')throw Error('terputus');});
  assert.throws(()=>submit(user),/terputus/);
  t.access.fault(()=>{});
  const [row]=t.access.records('Permohonan');
  const act=(aksi,versi)=>app(admin,'tanganiPermohonanAksesPanitia',
    {id:row.id_permohonan,versi,aksi,id_permintaan:'t3_recover_'+aksi+'_001'});
  act('ambil',1);
  assert.equal(t.access.records('Riwayat_Permohonan').length,2);
  t.access.fault(({name,op})=>{if(name==='Antrian_Email'&&op==='after')throw Error('terputus');});
  assert.throws(()=>act('setujui',2),/belum selesai/);
  assert.throws(()=>c.panggilPemohon({nama:'muatPermohonanSaya',token:user.token_pemohon,browser_key:user.key}),/sedang dipulihkan/);
  assert.throws(()=>app(staff,'muatBerandaIndex'),/AKSES_DITAHAN/);
  t.access.fault(()=>{});
  asOwner();
  c.pulihkanTransaksiAksesPanitia();
  act('setujui',2);
  assert.equal(t.access.records('Pengguna').filter(r=>r.email_google==='pemohon@test.invalid').length,1);
  assert.equal(t.access.records('Antrian_Email').length,1);
  assert.ok(t.access.records('Riwayat_Akses').some(r=>r.status_transaksi==='SELESAI'&&r.aksi==='setujui'));
});

test('T3 mengaktifkan kembali akun yang sama serta mencatat ketidakpastian hasil pengiriman',()=>{
  const {t,c,admin,u,app,login}=setup();
  t.access.patch('Pengguna',u.id,'id_pengguna',{status:'nonaktif'});
  const user=login('petugas@gmail.com','998877665544332211001');
  const row=c.panggilPemohon({nama:'ajukanReaktivasi',data:{id_permintaan:'t3_reactivate_apply_01'},token:user.token_pemohon,browser_key:user.key}).permohonan;
  const act=(aksi,versi)=>app(admin,'tanganiPermohonanAksesPanitia',
    {id:row.id,versi,aksi,id_permintaan:'t3_reactivation_'+aksi+'_001'});
  act('ambil',1);
  act('setujui',2);
  assert.equal(t.access.records('Pengguna').find(r=>r.id_pengguna===u.id).status,'aktif');
  assert.equal(t.access.records('Permohonan')[0].id_pengguna,u.id);
  assert.equal(t.access.records('Pengguna').filter(r=>r.email_google==='petugas@gmail.com').length,1);
  assert.equal(t.access.records('Penugasan_Jenjang').find(r=>r.id_pengguna===u.id).status,'aktif');
  const calls=[];
  c.MailApp={getRemainingDailyQuota:()=>10,sendEmail:(...args)=>{calls.push(args);throw Error('hasil tidak diketahui');}};
  c.kirimNotifikasiPermohonanAksesPanitia();
  c.kirimNotifikasiPermohonanAksesPanitia();
  assert.equal(calls.length,1);
  assert.equal(calls[0][0],'petugas@gmail.com');
  assert.match(calls[0][2],/page=ajukan-akses/);
  assert.equal(t.access.records('Antrian_Email')[0].status,'perlu_diperiksa');
});

test('T3 menolak permohonan tanpa membuat akun dan hanya pemilik dapat mengirim email',()=>{
  const {t,c,admin,app,asOwner,login,submit}=setup();
  const user=login(),row=submit(user).permohonan;
  const act=(aksi,versi,catatan='')=>app(admin,'tanganiPermohonanAksesPanitia',
    {id:row.id,versi,aksi,catatan,id_permintaan:'t3_rejection_'+aksi+'_001'});
  act('ambil',1);
  act('tolak',2,'Peran yang diminta tidak sesuai kebutuhan program.');
  const report=c.panggilPemohon({nama:'muatPermohonanSaya',token:user.token_pemohon,browser_key:user.key});
  assert.equal(report.permohonan[0].status,'ditolak');
  assert.match(report.permohonan[0].catatan,/kebutuhan program/);
  assert.ok(!t.access.records('Pengguna').some(r=>r.email_google==='pemohon@test.invalid'));
  assert.throws(()=>app(admin,'kirimNotifikasiPermohonanAksesPanitia'),/Fungsi aplikasi tidak tersedia/);
  const sent=[];
  c.MailApp={getRemainingDailyQuota:()=>1,sendEmail:(...args)=>sent.push(args)};
  c.Session={getActiveUser:()=>({getEmail:()=>''})};
  assert.throws(()=>c.kirimNotifikasiPermohonanAksesPanitia(),/Hanya pemilik/);
  asOwner();
  c.kirimNotifikasiPermohonanAksesPanitia();
  c.kirimNotifikasiPermohonanAksesPanitia();
  assert.equal(t.access.records('Antrian_Email')[0].status,'terkirim');
  assert.equal(sent.length,1);
  assert.match(sent[0][2],/ditolak/);
  assert.doesNotMatch(sent[0][2],/kebutuhan program/);
  assert.equal(submit(user,'02',{sebelumnya:row.id}).permohonan.sebelumnya,row.id);
});

test('Nonaktifkan lalu hapus akun dari direktori tanpa menghilangkan audit atau penugasan',()=>{
  const {c,t,admin,staff,app,u,login,call}=setup();
  const request=(account,status)=>({id:account.id,versi:account.versi,status,id_permintaan:'uji_status_akun_'+status});
  const load=()=>app(admin,'muatManajemenAksesPanitia');
  const change=d=>app(admin,'ubahStatusPenggunaPanitia',d);
  const found=()=>load().pengguna.find(a=>a.id===u.id);
  c.aktifkanCacheOtorisasiPanitia();
  assert.equal(c.muatSesiAplikasiPanitia(staff.token).sukses,true);
  const first=found();
  assert.equal(first.boleh_ubah_status,true);
  app(admin,'aturPeranTambahanPanitia',{id:u.id,peran:'admin_pelatihan',status:'aktif',versi:first.versi_peran,
    id_permintaan:'uji_peran_tambahan_sebelum_ulang'});
  assert.throws(()=>change(request(first,'dihapus')),/Nonaktifkan akun/);
  const nonaktif=request(first,'nonaktif');
  change(nonaktif);
  change(nonaktif);
  assert.equal(found().status,'nonaktif');
  assert.throws(()=>c.muatSesiAplikasiPanitia(staff.token),/SESI_BERAKHIR/);
  const reactivation=login('petugas@gmail.com','998877665544332211001');
  assert.equal(reactivation.jenis,'reaktivasi');
  assert.throws(()=>change(request(first,'dihapus')),/Akun berubah/);
  const current=found(),hapus=request(current,'dihapus');
  change(hapus);
  change(hapus);
  assert.equal(found(),undefined);
  assert.ok(load().penugasan.some(p=>p.pengguna===u.id&&p.akun_dihapus));
  const removed=t.access.records('Pengguna').find(a=>a.id_pengguna===u.id);
  assert.equal(removed.status,'dihapus');
  assert.equal(removed.google_sub,'998877665544332211001');
  assert.throws(()=>login('petugas@gmail.com','998877665544332211099'),/Identitas Google berbeda/);
  const ulang=login('petugas@gmail.com','998877665544332211001');
  assert.equal(ulang.jenis,'daftar_ulang');
  assert.equal(ulang.peran,'petugas_kelas');
  assert.throws(()=>call(reactivation,'ajukanReaktivasi',{id_permintaan:'uji_reaktivasi_dihapus'}),/Status akun berubah/);
  assert.throws(()=>app(admin,'simpanPenggunaPanitia',{
    id:u.id,versi:c.hashAkses_(JSON.stringify(removed)),nama:removed.nama,email:removed.email_google,
    peran:removed.peran,status:'aktif',id_permintaan:'uji_edit_akun_dihapus'
  }),/sudah dihapus/);
  assert.deepEqual(t.access.records('Riwayat_Akses').filter(r=>r.id_target===u.id&&r.status_transaksi==='SELESAI')
    .slice(-2).map(r=>r.aksi),['nonaktifkan_pengguna','hapus_pengguna']);
  assert.throws(()=>call(ulang,'daftarAksesMandiri',{peran:'admin_pelatihan'}),/peran utama terakhir/);
  const restored=call(ulang,'daftarAksesMandiri');
  const session=plain(c.muatSesiAplikasiPanitia(restored.token));
  assert.equal(session.id,u.id);
  assert.equal(session.peran,'petugas_kelas');
  assert.deepEqual(session.peran_tersedia,['petugas_kelas']);
  assert.deepEqual(session.jenjang,[]);
  assert.deepEqual(plain(c.muatSesiAplikasiPanitia(restored.token)).jenjang,[]);
  assert.throws(()=>c.muatSesiAplikasiPanitia(staff.token),/SESI_BERAKHIR/);
  assert.throws(()=>app(restored,'muatKehadiranIndex','SES001'),/AKSES_DITOLAK/);
  const oldAssignment=load().penugasan.find(p=>p.pengguna===u.id);
  assert.equal(oldAssignment.status,'nonaktif');
  app(admin,'simpanPenugasanPanitia',{...oldAssignment,status:'aktif',id_permintaan:'uji_ulang_tetapkan_jenjang'});
  assert.equal(app(restored,'muatKehadiranIndex','SES001').sukses,true);
});
