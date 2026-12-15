import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import fs from 'node:fs';
import {sessionHarness} from './support/sesi-harness.mjs';
import {pengajarHarness} from './support/pengajar-harness.mjs';

test('T5 supports legacy assignments and only saves an overlapping whole roster with a reason',()=>{
  const h=pengajarHarness(),{t,admin,guru,guru2,teacher2,call}=h;
  const row=h.evalBook.store.Pengajar_Sesi.values[1],event=JSON.parse(row[4]);
  row[4]=JSON.stringify({...event,schema:1,after:{...event.after,pengajar:undefined,
    id_pengajar:guru.id,nama_pengajar:'Pengajar Satu',status:'aktif'}});
  assert.equal(t.c.petaPengajarSesi_().get('SES001').id_pengajar,guru.id);
  const current=t.c.petaPengajarSesi_().get('SES001');
  const d={id_sesi:'SES001',versi:current.versi,id_permintaan:'t5_assignment_request_001',pengajar:[
    {id_pengajar:guru.id,peran:'utama'},{id_pengajar:guru2.id,peran:'pendamping'}]};
  assert.throws(()=>call(admin,'tetapkanPengajarSesi',{...d,pengajar:d.pengajar.slice(1)}),/satu Pengajar Utama/);
  const warning=call(admin,'tetapkanPengajarSesi',d);
  assert.equal(warning.sukses,false);
  assert.ok(warning.benturan.length);
  assert.equal(h.evalBook.records('Pengajar_Sesi').length,3);
  const approved={...d,alasan:'Jadwal dipantau oleh penyelenggara.'};
  const saved=call(admin,'tetapkanPengajarSesi',approved);
  assert.deepEqual(saved.penugasan,call(admin,'muatKelolaPengajar','PRG001').penugasan.find(a=>a.id_sesi==='SES001'));
  assert.deepEqual(call(admin,'tetapkanPengajarSesi',approved).penugasan,saved.penugasan);
  assert.equal(h.evalBook.records('Pengajar_Sesi').length,4);
  const view=call(teacher2,'muatEvaluasiPesertaSesi','SES001');
  assert.equal(view.id_pengajar,guru2.id);
  assert.equal(view.boleh_menilai,true);
  const payload=h.payload();
  const result=call(teacher2,'simpanEvaluasiPesertaSesi',{...payload,versi_sumber:view.versi_sumber});
  assert.equal(result.sukses,true);
  assert.equal(call(admin,'muatEvaluasiPesertaSesi','SES001').riwayat[0].id_pengajar,guru2.id);
});

test('Pengajar Sesi loads a program at a time and replays the current verified assignment',()=>{
  const h=pengajarHarness(),{admin,call,guru,guru2}=h;
  const full=call(admin,'muatKelolaPengajar'),scoped=call(admin,'muatKelolaPengajar','PRG001');
  assert.deepEqual(scoped.sesi,full.sesi.filter(s=>s.id_program==='PRG001'));
  assert.deepEqual(scoped.penugasan,full.penugasan.filter(a=>scoped.sesi.some(s=>s.id===a.id_sesi)));
  assert.deepEqual(scoped.pengajar,full.pengajar);
  const original=scoped.penugasan.find(a=>a.id_sesi==='SES001');
  const d={id_sesi:'SES001',versi:original.versi,id_permintaan:'pengajar_retry_roster_01',alasan:'Alasan jadwal',
    pengajar:[{id_pengajar:guru.id,peran:'utama'},{id_pengajar:guru2.id,peran:'pendamping'}]};
  const first=call(admin,'tetapkanPengajarSesi',d).penugasan;
  const cleared=call(admin,'tetapkanPengajarSesi',{...d,versi:first.versi,id_permintaan:'pengajar_retry_roster_02',pengajar:[]}).penugasan;
  assert.equal(cleared.status,'nonaktif');
  assert.deepEqual(cleared.pengajar,[]);
  assert.deepEqual(call(admin,'tetapkanPengajarSesi',d).penugasan,cleared);
});

test('T5 optional NIP, email matching and duplicate confirmation respect staff Jenjang scope',()=>{
  const {t,columns,staff,admin,call}=sessionHarness();
  columns('Peserta',['email','status']);
  const target='PRG001',level='JEN001';
  const draft={nama:'Peserta Tanpa Nip',unit:'Unit Uji',email:'uji-t5@example.org'};
  assert.throws(()=>call(staff,'pratinjauImporPesertaIndex',target,[draft],'JEN003'),/AKSES_DITOLAK/);
  assert.deepEqual(call(staff,'cariPesertaLamaIndex','SECRET',target,level).peserta,[]);
  function upload(row,id){
    return call(staff,'imporPesertaProgramIndex',{id_program:target,id_jenjang:level,id_permintaan:id,batch:0,baris:[row]});
  }
  const row=call(staff,'pratinjauImporPesertaIndex',target,[draft],level).baris[0];
  assert.equal(row.status,'baru');
  upload(row,'t5_import_optional_nip_01');
  const saved=t.h.records('Peserta').find(p=>p.email===draft.email);
  assert.equal(saved.nip,'');
  assert.equal(call(admin,'pratinjauImporPesertaIndex','PRG002',[draft],'JEN002').baris[0].id_peserta,saved.id_peserta);
  const dup=call(staff,'pratinjauImporPesertaIndex',target,[{nama:draft.nama,unit:draft.unit}],level).baris[0];
  assert.equal(dup.peringatan_duplikat,true);
  assert.throws(()=>upload(dup,'t5_import_dupe_warn_001'),/Konfirmasi/);
  upload({...dup,konfirmasi_duplikat:true},'t5_import_dupe_warn_001');
  assert.equal(t.h.records('Peserta').filter(p=>p.nama_pegawai===draft.nama).length,2);
});

test('T5 staff identity corrections require Admin approval and leave scoped audit history',()=>{
  const {t,staff,admin,call}=sessionHarness();
  assert.throws(()=>call(staff,'muatKoreksiPesertaT5','KST003'),/AKSES_DITOLAK/);
  const before=call(staff,'muatKoreksiPesertaT5','KST001');
  const d={id:before.id,versi:before.versi,values:{...before.values,nama_pegawai:'Nama Koreksi T5'},
    alasan:'Perbaikan dari data pelatihan.',id_permintaan:'t5_participant_correction_001'};
  const request=call(staff,'ajukanKoreksiPesertaT5',d);
  assert.equal(call(staff,'ajukanKoreksiPesertaT5',d).id,request.id);
  assert.equal(t.h.records('Peserta').find(p=>p.id_peserta==='PST001').nama_pegawai,before.values.nama_pegawai);
  assert.throws(()=>call(staff,'putuskanKoreksiPesertaT5',{id:request.id,keputusan:'setujui'}),/AKSES_DITOLAK/);
  call(admin,'putuskanKoreksiPesertaT5',{id:request.id,keputusan:'setujui',alasan:'Sudah divalidasi.'});
  const after=call(staff,'muatKoreksiPesertaT5','KST001');
  assert.equal(after.values.nama_pegawai,'Nama Koreksi T5');
  assert.equal(after.riwayat.length,1);
});

test('T5 archive and cancellation preserve membership and attendance while blocking new work',()=>{
  const {t,columns,staff,admin,call}=sessionHarness();
  columns('Peserta',['email','status']);
  columns('Sesi',['status_sesi']);
  const before=t.h.records('Kehadiran').length;
  call(admin,'ubahStatusOperasionalT5',{jenis:'Peserta',id:'PST001',status:'arsip',alasan:'Arsip uji',id_permintaan:'t5_archive_participant_01'});
  assert.ok(!call(staff,'muatPesertaProgramIndex','PRG001','',0,'JEN001').peserta.some(p=>p.id_peserta==='PST001'));
  assert.ok(!call(staff,'muatKehadiranIndex','SES001').peserta.some(p=>p.id_keikutsertaan==='KST001'));
  assert.throws(()=>call(staff,'simpanPresensiManualIndex',{id_sesi:'SES001',id_keikutsertaan:'KST001',status:'hadir',id_permintaan:'t5_archive_presensi_01'}),/diarsipkan/);
  assert.throws(()=>call(admin,'pratinjauHapusDataIndex','Peserta','PST001'),/program/);
  call(admin,'ubahStatusOperasionalT5',{jenis:'Sesi',id:'SES001',status:'dibatalkan',alasan:'Batal uji',id_permintaan:'t5_cancel_session_001'});
  assert.throws(()=>call(staff,'terbitkanQRAbsensiDariGenerator','SES001','datang',5),/dibatalkan/);
  assert.throws(()=>call(admin,'pratinjauHapusDataIndex','Sesi','SES001'),/Batalkan sesi/);
  assert.equal(t.h.records('Kehadiran').length,before);
  assert.ok(t.h.records('Keikutsertaan').some(k=>k.id_keikutsertaan==='KST001'));
});

test('T5 inline application scripts parse with unique HTML IDs',()=>{
  for(const name of ['Peserta','Pengelolaan']){
    const html=fs.readFileSync(new URL('../'+name+'.html',import.meta.url),'utf8');
    for(const [,script] of html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g))new vm.Script(script);
    const ids=[...html.matchAll(/<[^>]+\bid="([^"]+)"/g)].map(m=>m[1]);
    assert.equal(ids.length,new Set(ids).size);
  }
});
