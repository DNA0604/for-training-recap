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
  return {...x,c,oauth,login,call,submit};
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
