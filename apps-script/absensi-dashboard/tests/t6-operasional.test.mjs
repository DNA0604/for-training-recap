import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import fs from 'node:fs';
import {sessionHarness,plain} from './support/sesi-harness.mjs';
import {pengajarHarness} from './support/pengajar-harness.mjs';

function setup(x=sessionHarness()){
  const {t,asOwner}=x,{c}=t;
  asOwner();
  c.siapkanFondasiAksesPanitia({konfirmasi:true});
  c.console={log(){},error(){}};
  return {...x,c};
}
function appendAccess(t,name,data){
  const sheet=t.access.ss.getSheetByName(name);
  sheet.appendRow(t.access.store[name].values[0].map(key=>data[key]??''));
}

test('T6 exports scoped participant rows and audits only authorized exports',()=>{
  const {t,staff,admin,call,c}=setup();
  const exportArgs={program:'PRG001',jenjang:'JEN001',format:'xlsx'};
  const staffRows=call(staff,'eksporPesertaT6',exportArgs);
  assert.equal(staffRows.baris.length,1);
  assert.ok(staffRows.baris[0].every(v=>typeof v==='string'));
  assert.doesNotMatch(JSON.stringify(staffRows),/SECRET/);
  assert.throws(()=>call(staff,'eksporPesertaT6',{...exportArgs,jenjang:'JEN003'}),/AKSES_DITOLAK/);
  assert.throws(()=>call(staff,'eksporPesertaT6',{...exportArgs,jenjang:''}),/Pilih Program dan Jenjang/);
  assert.equal(call(admin,'eksporPesertaT6',{...exportArgs,jenjang:''}).baris.length,2);
  assert.throws(()=>call(staff,'catatEksporStatistikT6',{program:'PRG001',jenjang:['JEN003'],sesi:[]}),/Penugasan berubah/);
  call(staff,'catatEksporStatistikT6',{program:'PRG001',jenjang:['JEN001'],sesi:[]});
  const audit=t.access.records('Audit_Aplikasi');
  assert.deepEqual(audit.map(r=>r.jenis),['ekspor_peserta','ekspor_peserta','ekspor_statistik']);
  assert.ok(audit.every(r=>r.signature));
  assert.throws(()=>c.eksporPesertaT6(exportArgs),/AKSES_DITOLAK/);
});

test('T6 displays a paginated combined audit, restricts Subject ID, and logs no Subject ID values',()=>{
  const {t,staff,admin,u,call}=setup(pengajarHarness());
  const ordinary=t.addUser({email:'admin-t6@test.invalid',peran:'admin_pelatihan',id_permintaan:'t6_add_admin_request_01'});
  t.provider({profile:{email:'admin-t6@test.invalid',sub:'998877665544332211091',name:'Admin Biasa'}});
  const other=t.finishApp(t.startApp());
  assert.ok(ordinary.id);
  assert.throws(()=>call(other,'lihatGoogleSubjectIdT6',u.id),/Hanya Admin Utama/);
  assert.equal(call(admin,'lihatGoogleSubjectIdT6',u.id).subject,'998877665544332211001');
  const audit=call(admin,'lihatAuditLogT6',{}),signed=call(admin,'lihatAuditLogT6',{sumber:'Audit_Aplikasi'});
  assert.ok(audit.baris.some(r=>r.sumber==='Pengajar_Sesi'));
  assert.ok(audit.baris.some(r=>r.sumber==='Riwayat_Akses'));
  assert.equal(signed.total,1);
  assert.equal(signed.baris[0].target,u.id);
  assert.doesNotMatch(JSON.stringify(audit),/998877665544332211001/);
  assert.throws(()=>call(staff,'lihatAuditLogT6',{}),/AKSES_DITOLAK/);
});

test('T6 logs categorized failures in a bounded ring without sensitive raw text',()=>{
  const {t,c,staff,admin,call}=setup();
  c.logKesalahanOperasional_('muatAwalIndex',Error('AKSES_DITOLAK: gagal'));
  c.muatAwalIndex=()=>{throw TypeError('private token '+ 'a'.repeat(64));};
  assert.throws(()=>call(admin,'muatAwalIndex'),/private token/);
  assert.throws(()=>call(staff,'lihatLogKesalahanT6',{}),/AKSES_DITOLAK/);
  const errors=call(admin,'lihatLogKesalahanT6',{sumber:'aplikasi'});
  assert.equal(errors.total,1);
  assert.doesNotMatch(JSON.stringify(errors),/private token|a{64}/);
  const table=t.access.store.Log_Kesalahan;
  const header=table.values[0];
  for(let i=1;i<2000;i++){
    const row={id:'ERR-test-'+i,waktu:new Date(2000,0,1,0,0,i),modul:'aplikasi',proses:'uji',jenis:'layanan',pesan:'Uji',id_permintaan:'uji-'+i};
    table.values.push(header.map(k=>row[k]));
    table.formulas.push(header.map(()=>''));
  }
  c.logKesalahanOperasional_('muatAwalIndex',Error('Service unavailable'));
  assert.equal(t.access.records('Log_Kesalahan').length,2000);
  assert.ok(!t.access.records('Log_Kesalahan').some(r=>r.id==='ERR-test-1'));
});

test('T6 sends outside the script lock, retries from the owner queue, and audits the attempt',()=>{
  const {t,c,asOwner,admin,staff,call}=setup();
  const id='EML-test-001';
  appendAccess(t,'Antrian_Email',{id_email:id,jenis:'permohonan_disetujui',penerima:'test@example.org',subjek:'Jangan kirim isi mentah',
    status:'menunggu',percobaan:0,created_at:new Date(),updated_at:new Date()});
  const sent=[];
  c.MailApp={getRemainingDailyQuota:()=>2,sendEmail(...a){
    assert.equal(t.h.locks.held,false);
    sent.push(a);
    if(sent.length===1)throw Error('tentative mail outcome');
  }};
  asOwner();
  c.kirimNotifikasiPermohonanAksesPanitia();
  assert.equal(t.access.records('Antrian_Email')[0].status,'perlu_diperiksa');
  assert.equal(call(admin,'lihatAntrianEmailT6',{sumber:'perlu_diperiksa'}).baris[0].boleh_ulang,true);
  assert.throws(()=>call(staff,'kirimUlangEmailT6',{id,konfirmasi:true}),/AKSES_DITOLAK/);
  call(admin,'kirimUlangEmailT6',{id,konfirmasi:true});
  c.kirimNotifikasiPermohonanAksesPanitia();
  c.kirimNotifikasiPermohonanAksesPanitia();
  assert.equal(sent.length,2);
  assert.match(sent[0][2],/page=ajukan-akses/);
  assert.doesNotMatch(JSON.stringify(sent),/tentative|Jangan kirim/);
  assert.equal(t.access.records('Antrian_Email')[0].status,'terkirim');
  assert.deepEqual(t.access.records('Audit_Aplikasi').map(r=>r.jenis),['percobaan_email','antre_ulang_email','percobaan_email']);
});

test('T6 reconciles missing teaching notification rows without sending mail from an Admin action',()=>{
  const h=setup(pengajarHarness()),{t,c,admin,call,guru}=h;
  t.access.fault(({name,op})=>{if(name==='Antrian_Email'&&op==='before')throw Error('Gangguan antrean');});
  const result=call(admin,'tetapkanPengajarSesi',{id_sesi:'SES002',id_pengajar:guru.id,id_permintaan:'t6_teacher_notice_001',alasan:'Penugasan uji'});
  assert.equal(result.sukses,true);
  assert.equal(t.access.records('Antrian_Email').length,0);
  t.access.fault(()=>{});
  const sent=[];
  c.MailApp={getRemainingDailyQuota:()=>10,sendEmail:(...args)=>sent.push(args)};
  c.kirimNotifikasiPermohonanAksesPanitia();
  c.kirimNotifikasiPermohonanAksesPanitia();
  assert.equal(sent.length,1);
  assert.equal(sent[0][0],'guru.satu@test.invalid');
  assert.equal(t.access.records('Antrian_Email')[0].status,'terkirim');
});

test('T6 backs up the three books to a private folder once a month',()=>{
  const {t,c,bookId,evalBook}=setup(pengajarHarness());
  const files=[],folders=new Map();
  function folder(id,name){
    const obj={getId:()=>id,getOwner:()=>({getEmail:()=> 'owner@test.invalid'}),isTrashed:()=>false,
      getSharingAccess:()=> 'PRIVATE',getEditors:()=>[],getViewers:()=>[],getName:()=>name,setName(n){name=n;},
      createFolder:n=>folder(id+'-'+folders.size,n)};
    folders.set(id,obj);return obj;
  }
  c.DriveApp={Access:{PRIVATE:'PRIVATE'},getFolderById:id=>folders.get(id),
    createFolder:name=>folder('folder-'+folders.size,name),
    getFileById:id=>({makeCopy(name,target){files.push([id,name,target.getId()]);return {getId:()=> 'copy-'+files.length};}})};
  const first=plain(c.backupOperasionalT6_('owner@test.invalid'));
  assert.equal(first.sukses,true);
  assert.deepEqual(new Set(files.map(f=>f[0])),new Set([t.h.ss.getId(),t.bookId,evalBook.ss.getId()]));
  assert.equal(new Set(files.map(f=>f[2])).size,1);
  assert.equal(c.backupOperasionalT6_('owner@test.invalid').folder,first.folder);
  assert.equal(files.length,3);
  assert.equal(t.access.records('Audit_Aplikasi')[0].jenis,'cadangan_bulanan');
});

test('T6 dashboard and native operations scripts parse with unique HTML IDs',()=>{
  const {c}=setup();
  for(const file of ['Peserta','Index','native']){
    const html=file==='native'?c.halamanManajemenAkses_():fs.readFileSync(new URL('../'+file+'.html',import.meta.url),'utf8');
    const ids=[...html.matchAll(/<[^>]+\bid="([^"]+)"/g)].map(m=>m[1]);
    assert.equal(ids.length,new Set(ids).size);
    for(const [,script] of html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g))new vm.Script(script);
  }
});

test('T6 owner installs and removes only the two operations schedules',()=>{
  const {c,asOwner}=setup(pengajarHarness());
  const triggers=[{getHandlerFunction:()=> 'other_trigger'}],config=[];
  c.SpreadsheetApp.getUi=()=>({alert:()=> 'YES',ButtonSet:{YES_NO:'yes-no'},Button:{YES:'YES'}});
  c.ScriptApp.getProjectTriggers=()=>triggers.slice();
  c.ScriptApp.deleteTrigger=t=>triggers.splice(triggers.indexOf(t),1);
  c.ScriptApp.newTrigger=name=>{
    const schedule={name};
    const builder={
      timeBased:()=>builder,everyHours(v){schedule.hours=v;return builder;},onMonthDay(v){schedule.day=v;return builder;},
      atHour(v){schedule.hour=v;return builder;},inTimezone(v){schedule.zone=v;return builder;},
      create(){config.push(schedule);triggers.push({getHandlerFunction:()=>name});}
    };
    return builder;
  };
  c.Session={getActiveUser:()=>({getEmail:()=>''})};
  assert.throws(()=>c.siapkanJadwalOperasionalT6_(),/Hanya pemilik/);
  asOwner();
  c.siapkanJadwalOperasionalT6_();
  c.siapkanJadwalOperasionalT6_();
  assert.deepEqual(config,[
    {name:'jalankanEmailTerjadwalT6_',hours:1},
    {name:'jalankanBackupTerjadwalT6_',day:1,hour:2,zone:'Asia/Jakarta'}
  ]);
  c.hentikanJadwalOperasionalT6_();
  assert.deepEqual(triggers.map(t=>t.getHandlerFunction()),['other_trigger']);
});

test('T7 operational and access history lists page through older rows without overlap',()=>{
  const {t,admin,staff,call}=setup();
  for(let i=1;i<=61;i++)appendAccess(t,'Riwayat_Akses',{
    id_riwayat:'AKR-t7-'+i,jenis_data:'Pengguna',id_target:'USR-t7-'+i,aksi:'ubah_pengguna',
    oleh:'owner@test.invalid',waktu:new Date(2026,10,30,1,0,i),id_permintaan:'T7-'+i,status_transaksi:'SELESAI'
  });
  const directory=call(admin,'muatManajemenAksesPanitia');
  const initial=call(admin,'lihatRiwayatPerubahanAkses',0),second=call(admin,'lihatRiwayatPerubahanAkses',1);
  assert.deepEqual(directory.riwayat,initial.baris);
  assert.equal(directory.riwayatTotal,initial.total);
  assert.equal(initial.baris.length,10);
  assert.equal(second.baris.length,10);
  assert.equal(second.baris[0].target,'USR-t7-51');
  assert.equal(call(admin,'lihatRiwayatPerubahanAkses',5).baris[0].target,'USR-t7-11');
  assert.throws(()=>call(staff,'lihatRiwayatPerubahanAkses',0),/AKSES_DITOLAK/);
  const audit=call(admin,'lihatAuditLogT6',{sumber:'Riwayat_Akses',halaman:1});
  assert.equal(audit.baris.length,10);
  assert.equal(audit.halaman,1);
  const last=call(admin,'lihatAuditLogT6',{sumber:'Riwayat_Akses',halaman:9999});
  assert.equal(last.halaman,Math.ceil(last.total/10)-1);
  assert.ok(last.baris.length>0&&last.baris.length<=10);
});

test('T8 skips applicant tables on initial view and only reads the selected audit source',()=>{
  const {t,c,admin,staff,call}=setup(pengajarHarness());
  const table=c.tabelAkses_,read=[];
  c.tabelAkses_=(book,name)=>{read.push(name);return table(book,name);};
  appendAccess(t,'Permohonan',{id_permohonan:'PMH-T8',status:'menunggu_verifikasi',nama_pemohon:'Pemohon T8'});
  const baseline=call(admin,'muatManajemenAksesPanitia');
  const baselineCalls=read.length;
  assert.ok(baseline.permohonan.length);
  read.length=0;
  const brief=call(admin,'muatManajemenAksesPanitia',{tundaPermohonan:true});
  assert.equal(read.length,baselineCalls-2);
  assert.ok(!read.includes('Permohonan')&&!read.includes('Riwayat_Permohonan'));
  assert.deepEqual({...brief,permohonan:baseline.permohonan},baseline);
  assert.deepEqual(call(admin,'muatPermohonanAdmin').permohonan,baseline.permohonan);
  assert.throws(()=>call(staff,'muatPermohonanAdmin'),/AKSES_DITOLAK/);
  const all=call(admin,'lihatAuditLogT6',{}).baris;
  read.length=0;
  const evaluation=c.tabelEvaluasi_;
  c.tabelEvaluasi_=()=>{throw Error('Sumber evaluasi tidak perlu dibuka');};
  try{
    const chosen=call(admin,'lihatAuditLogT6',{sumber:'Riwayat_Akses'});
    assert.ok(chosen.baris.length);
    assert.ok(all.filter(r=>r.sumber==='Riwayat_Akses').every(r=>chosen.baris.some(v=>v.target===r.target&&v.aksi===r.aksi)));
    assert.ok(!read.includes('Audit_Aplikasi')&&!read.includes('Riwayat_Permohonan'));
  }finally{c.tabelEvaluasi_=evaluation;}
});
