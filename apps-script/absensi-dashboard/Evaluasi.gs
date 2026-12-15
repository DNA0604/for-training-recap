/** Evaluasi per sesi: Pengajar/Panitia terhadap Peserta dan Admin terhadap Pengajar. */
function skemaEvaluasi_(){return ['id_event','id_permintaan','signature','id_sesi','payload','oleh','waktu'];}
function aspekEvaluasi_(){return [{id:'keaktifan',nama:'Keaktifan'},{id:'kedisiplinan',nama:'Kedisiplinan'},{id:'kerapian',nama:'Kerapian'},{id:'kesopanan',nama:'Kesopanan'},{id:'kreativitas',nama:'Kreativitas'},{id:'kerja_sama',nama:'Kerja sama'}];}
function kunciEvaluasi_(){return 'EVALUASI_DATABASE|'+databaseAkses_().getId();}
function konfigurasiEvaluasi_(){const raw=PropertiesService.getScriptProperties().getProperty(kunciEvaluasi_());return raw?JSON.parse(raw):null;}
function bukuEvaluasi_(pending){
 const cfg=konfigurasiEvaluasi_();if(!cfg||cfg.schema!==1||!pending&&cfg.status!=='SIAP')throw Error('Spreadsheet penilaian belum siap. Pemilik perlu membuka menu Penyiapan Evaluasi.');
 const akses=konfigurasiAkses_();if(cfg.id===databaseAkses_().getId()||akses&&cfg.id===akses.id)throw Error('File penilaian harus terpisah dari file utama dan akses.');
 const book=SpreadsheetApp.openById(cfg.id),owner=book.getOwner(),main=databaseAkses_().getOwner();if(!owner||!main||emailAkses_(owner.getEmail())!==emailAkses_(main.getEmail()))throw Error('Kepemilikan file penilaian tidak sesuai.');return book;
}
function tabelEvaluasi_(name,book){
 if(!['Pengajar_Sesi','Evaluasi_Peserta','Evaluasi_Pengajar','Evaluasi_Peserta_Panitia'].includes(name))throw Error('Tabel evaluasi tidak tersedia.');book=book||bukuEvaluasi_();const sheet=typeof sheetBacaanPermintaan_==='function'?sheetBacaanPermintaan_(book,name):book.getSheetByName(name);if(!sheet)throw Error('Tab '+name+' tidak tersedia.');
 const schema=skemaEvaluasi_(),v=typeof nilaiSheetPermintaan_==='function'?nilaiSheetPermintaan_(sheet,book.getId()):sheet.getDataRange().getValues(),f=typeof nilaiSheetPermintaan_==='function'?nilaiSheetPermintaan_(sheet,book.getId(),true):sheet.getDataRange().getFormulas(),header=(v[0]||[]).map(teksAkses_);if(v.length>10001||header.length!==schema.length||schema.some((k,i)=>header[i]!==k)||f.some(r=>r.some(Boolean)))throw Error('Struktur/formula/ukuran '+name+' tidak sesuai.');
 const requests=new Set(),events=new Set();return {sheet,records:v.slice(1).filter(r=>r.some(x=>x!==''&&x!=null)).map(r=>{const d=Object.fromEntries(header.map((k,i)=>[k,r[i]]));if(!d.id_event||events.has(d.id_event)||!d.id_permintaan||requests.has(d.id_permintaan))throw Error('ID jurnal evaluasi kosong/duplikat.');events.add(d.id_event);requests.add(d.id_permintaan);let p;try{p=JSON.parse(d.payload);}catch(e){throw Error('Isi jurnal evaluasi tidak dapat dibaca.');}if((p.schema!==1&&!(name==='Pengajar_Sesi'&&p.schema===2))||p.id_sesi!==d.id_sesi)throw Error('Relasi jurnal evaluasi tidak sesuai.');return Object.assign(d,{data:p});})};
}
function tulisEvaluasi_(name,request,signature,payload,bacaan){
 const t=bacaan?.table||tabelEvaluasi_(name);if(t.records.length>=9999)throw Error('Jurnal evaluasi hampir penuh. Hubungi pemilik.');const event={id_event:'EV-'+Utilities.getUuid(),id_permintaan:request,signature,id_sesi:payload.id_sesi,payload:JSON.stringify(payload),oleh:konteksSesiPanitia_.email,waktu:new Date()};
 if(event.payload.length>38000)throw Error('Paket terlalu besar. Simpan lebih sedikit peserta sekaligus.');
 t.sheet.appendRow(skemaEvaluasi_().map(k=>event[k]));SpreadsheetApp.flush();const found=tabelEvaluasi_(name,bacaan?.book).records.filter(r=>r.id_event===event.id_event);if(found.length!==1||found[0].signature!==signature||found[0].payload!==event.payload||found[0].oleh!==event.oleh)throw Error('Tanda terima belum terkonfirmasi. Muat ulang untuk memeriksa hasil.');return found[0];
}
function adminEvaluasi_(){if(konteksSesiPanitia_){if(konteksSesiPanitia_.peran!=='admin_pelatihan')throw Error('AKSES_DITOLAK: Hanya Admin Pelatihan.');return konteksSesiPanitia_.email;}return wajibPemilikAsliAkses_();}
function permintaanEvaluasi_(id){id=teksAkses_(id);if(!/^[a-zA-Z0-9_-]{16,100}$/.test(id))throw Error('ID permintaan evaluasi tidak valid.');return id;}
function bukaPenyiapanEvaluasi(){wajibPemilikAsliAkses_();SpreadsheetApp.getUi().showModalDialog(HtmlService.createHtmlOutput(halamanPenyiapanEvaluasi_()).setWidth(760).setHeight(600),'Penyiapan Evaluasi Peserta');}
function muatPenyiapanEvaluasi(){wajibPemilikAsliAkses_();const cfg=konfigurasiEvaluasi_();return {sukses:true,konfigurasi:cfg?{id:cfg.id,status:cfg.status,url:'https://docs.google.com/spreadsheets/d/'+cfg.id+'/edit'}:null};}
function siapkanSpreadsheetEvaluasi(d){
 wajibPemilikAsliAkses_();d=d||{};if(d.konfirmasi!==true)throw Error('Konfirmasi file penilaian diperlukan.');const lock=LockService.getScriptLock();lock.waitLock(30000);
 try{
  const old=konfigurasiEvaluasi_(),raw=teksAkses_(d.spreadsheet),id=raw?idSpreadsheetAkses_(raw):old&&old.id;let book;
  if(old&&id!==old.id)throw Error('File penilaian sudah terhubung. Penggantian file memerlukan migrasi tersendiri.');
  if(id){const access=konfigurasiAkses_();if(access&&id===access.id)throw Error('File penilaian harus terpisah dari file akses.');book=SpreadsheetApp.openById(id);}else book=SpreadsheetApp.create('Penilaian Peserta Pelatihan');
  const owner=book.getOwner();if(!owner||emailAkses_(owner.getEmail())!==emailAkses_(databaseAkses_().getOwner().getEmail()))throw Error('Gunakan file milik pemilik database utama.');
  const names=['Pengajar_Sesi','Evaluasi_Peserta','Evaluasi_Pengajar','Evaluasi_Peserta_Panitia'];book.getSheets().forEach(sheet=>{const range=sheet.getDataRange(),values=range.getValues(),formulas=range.getFormulas();if(values.some(r=>r.some(v=>v!==''&&v!=null))||formulas.some(r=>r.some(Boolean))){if(milikRekapEvaluasi_(sheet,konfigurasiRekapEvaluasi_()))return;if(!names.includes(sheet.getName()))throw Error('File memiliki data lain. Pilih file penilaian kosong/yang sudah terhubung.');tabelEvaluasi_(sheet.getName(),book);}});
  PropertiesService.getScriptProperties().setProperty(kunciEvaluasi_(),JSON.stringify({schema:1,id:book.getId(),status:'MENYIAPKAN'}));
  names.forEach(n=>{const sheet=book.getSheetByName(n)||book.insertSheet(n);if(!sheet.getDataRange().getValues().some(r=>r.some(v=>v!==''&&v!=null)))sheet.getRange(1,1,1,skemaEvaluasi_().length).setValues([skemaEvaluasi_()]);tabelEvaluasi_(n,book);});SpreadsheetApp.flush();
  const cfg={schema:1,id:book.getId(),status:'SIAP'};PropertiesService.getScriptProperties().setProperty(kunciEvaluasi_(),JSON.stringify(cfg));return {sukses:true,pesan:'File penilaian siap. Nilai perilaku/JP lama tetap pada sumber sebelumnya.',url:'https://docs.google.com/spreadsheets/d/'+cfg.id+'/edit'};
 }finally{lock.releaseLock();}
}
function petaPengajarSesi_(records){
 if(!konfigurasiEvaluasi_())return new Map();
 const map=new Map();
 for(const e of records||tabelEvaluasi_('Pengajar_Sesi').records)map.set(e.id_sesi,penugasanDariEventPengajar_(e));
 return map;
}
function penugasanDariEventPengajar_(e){
 const p=e.data,a=p.after;
 if(!a||a.id_sesi!==e.id_sesi)throw Error('Penugasan pengajar tidak valid.');
 if(p.schema===2){
  const list=a.pengajar;
  if(!Array.isArray(list)||list.length>6||new Set(list.map(t=>t?.id_pengajar)).size!==list.length||
     list.some(t=>!t?.id_pengajar||!['utama','pendamping'].includes(t.peran))||
     list.filter(t=>t.peran==='utama').length!==(list.length?1:0))throw Error('Daftar pengajar tidak valid.');
  const primary=list.find(t=>t.peran==='utama');
  return {...a,id_pengajar:primary?.id_pengajar||'',nama_pengajar:primary?.nama_pengajar||'',
    status:primary?'aktif':'nonaktif',versi:e.id_event};
 }
 // Keep the legacy shape because it contributes to existing source-version hashes.
 return {...a,versi:e.id_event};
}
function daftarPengajarSesi_(a){
 if(!a||a.status!=='aktif')return [];
 return a.pengajar||[{id_pengajar:a.id_pengajar,nama_pengajar:a.nama_pengajar,peran:'utama'}];
}
function sesiSumberEvaluasi_(s){
 const {status_sesi,...source}=s;
 return source;
}
function sesiDibatalkan_(s){return teksAkses_(s?.status_sesi).toLowerCase()==='dibatalkan';}
function namaPengajarRingkasan_(sesi){
 const a=petaPengajarSesi_().get(teksAkses_(sesi.id_sesi));
 return a&&a.status==='aktif'&&a.id_program===teksAkses_(sesi.id_program)&&a.id_jenjang===teksAkses_(sesi.id_jenjang)?daftarPengajarSesi_(a).map(t=>teksAkses_(t.nama_pengajar)).filter(Boolean).join(', ')||'Belum ditetapkan':'Belum ditetapkan';
}
function sesiPengajarAktif_(uid,sejakDaftarUlang){
 const baru=sejakDaftarUlang?(konfigurasiEvaluasi_()?tabelEvaluasi_('Pengajar_Sesi').records
   .filter(r=>new Date(r.waktu).getTime()>sejakDaftarUlang):[]):undefined;
 const map=petaPengajarSesi_(baru),ss=databaseAkses_().getSheetByName('Sesi');if(!ss)return [];const values=ss.getDataRange().getValues(),h=values[0].map(teksAkses_);if(!['id_sesi','id_program','id_jenjang','nama_sesi'].every(k=>h.includes(k)))throw Error('Struktur sesi/Jenjang belum siap.');const seen=new Set();
 return values.slice(1).filter(r=>r.some(v=>v!==''&&v!=null)).map(r=>Object.fromEntries(h.map((k,i)=>[k,r[i]]))).filter(s=>{const id=teksAkses_(s.id_sesi);if(seen.has(id))throw Error('ID sesi duplikat.');seen.add(id);const a=map.get(id);return !sesiDibatalkan_(s)&&daftarPengajarSesi_(a).some(t=>t.id_pengajar===uid)&&a.id_program===teksAkses_(s.id_program)&&a.id_jenjang===teksAkses_(s.id_jenjang);}).map(s=>({id_sesi:teksAkses_(s.id_sesi),id_program:teksAkses_(s.id_program),id_jenjang:teksAkses_(s.id_jenjang),nama:teksAkses_(s.nama_sesi)}));
}
function pengajarTerdaftar_(uid,dir=direktoriAkses_(bukuAkses_())){const u=dir.pengguna.records.find(r=>r.data.id_pengguna===uid);if(!u||!peranEfektifAkses_(dir,u.data).includes('pengajar')||u.data.status!=='aktif')throw Error('Pilih akun Pengajar aktif yang telah didaftarkan.');return u.data;}
function muatKelolaPengajar_(idProgram){
 adminEvaluasi_();const cfg=konfigurasiEvaluasi_(),siap=!!cfg&&cfg.status==='SIAP';
 const program=teksAkses_(idProgram);
 const dir=ukurTahap_('kelola_pengajar_direktori',()=>direktoriAkses_(bukuAkses_()));
 const sesi=ukurTahap_('kelola_pengajar_sesi',()=>tabelIndex_('Sesi',['id_sesi','id_program','nama_sesi']).records.filter(s=>!sesiDibatalkan_(s)&&(!program||teksAkses_(s.id_program)===program)).map(s=>({id:teksAkses_(s.id_sesi),label:teksAkses_(s.nama_sesi)+' · '+teksAkses_(s.id_program)+' · '+teksAkses_(s.id_jenjang),id_program:teksAkses_(s.id_program),id_jenjang:teksAkses_(s.id_jenjang)})));
 const pengajar=dir.pengguna.records.filter(r=>peranEfektifAkses_(dir,r.data).includes('pengajar')&&r.data.status==='aktif').map(r=>({id:r.data.id_pengguna,nama:r.data.nama,email:r.data.email_google}));
 const ids=new Set(sesi.map(s=>s.id));
 const penugasan=siap?ukurTahap_('kelola_pengajar_penugasan',()=>[...petaPengajarSesi_().values()].filter(a=>!program||ids.has(a.id_sesi))):[];
 return {sukses:true,siap,sesi,pengajar,penugasan};
}
function tetapkanPengajarSesi_(d){
 adminEvaluasi_();d=d||{};const request=permintaanEvaluasi_(d.id_permintaan),lock=LockService.getScriptLock();lock.waitLock(30000);
 try{
  pastikanTidakAdaHapusTertunda_();const book=bukuEvaluasi_();
  const sessions=tabelIndex_('Sesi',['id_sesi','id_program','id_jenjang']).records;
  const targets=sessions.filter(r=>teksAkses_(r.id_sesi)===teksAkses_(d.id_sesi)),s=targets[0];
  if(targets.length!==1||sesiDibatalkan_(s))throw Error('Sesi tidak tersedia untuk penugasan.');
  const legacy=d.pengajar===undefined,uid=teksAkses_(d.id_pengajar),raw=legacy?(uid?[{id_pengajar:uid,peran:'utama'}]:[]):d.pengajar;
  if(!Array.isArray(raw)||raw.length>6)throw Error('Maksimal satu Pengajar Utama dan lima Pendamping.');
  const roles=raw.map(t=>({id_pengajar:teksAkses_(t?.id_pengajar),peran:teksAkses_(t?.peran)}));
  if(new Set(roles.map(t=>t.id_pengajar)).size!==roles.length||roles.some(t=>!t.id_pengajar||!['utama','pendamping'].includes(t.peran))||
     roles.filter(t=>t.peran==='utama').length!==(roles.length?1:0))throw Error('Pilih satu Pengajar Utama dan Pendamping yang berbeda.');
  const alasan=teksAkses_(d.alasan);
  if(alasan.length>1000)throw Error('Catatan penugasan maksimal 1.000 karakter.');
  const legacyReason=alasan||'Penetapan pengajar sesi melalui Pengelolaan.';
  const id_sesi=teksAkses_(s.id_sesi),versi=teksAkses_(d.versi);
  const input=legacy?{id_sesi,id_pengajar:uid,versi,alasan:legacyReason}:{id_sesi,pengajar:roles,versi,alasan};
  const signature=hashAkses_(serialAkses_([konteksSesiPanitia_.id,input])),table=ukurTahap_('pengajar_baca_jurnal',()=>tabelEvaluasi_('Pengajar_Sesi',book));
  const retry=table.records.find(r=>r.id_permintaan===request);
  if(retry&&retry.signature!==signature)throw Error('ID permintaan telah dipakai untuk penugasan berbeda.');
  const assignments=petaPengajarSesi_(table.records),old=assignments.get(id_sesi);
  if(retry){notifikasiPenugasanT6_(retry);return {sukses:true,pesan:'Penugasan sebelumnya sudah tersimpan.',penugasan:old};}
  if((old?.versi||'')!==versi)throw Error('Penugasan berubah. Muat ulang sebelum menyimpan.');
  const pengajar=ukurTahap_('pengajar_periksa_akun',()=>{
   if(!roles.length)return [];
   const dir=direktoriAkses_(bukuAkses_());
   return roles.map(t=>({...t,nama_pengajar:teksAkses_(pengajarTerdaftar_(t.id_pengajar,dir).nama)}));
  });
  const zona=databaseAkses_().getSpreadsheetTimeZone();
  const overlaps=sessions.filter(other=>{
   if(other===s||sesiDibatalkan_(other))return false;
   const a=assignments.get(teksAkses_(other.id_sesi));
   return daftarPengajarSesi_(a).some(t=>roles.some(r=>r.id_pengajar===t.id_pengajar))&&
     tanggalPengajar_(other.tanggal_sesi,zona)===tanggalPengajar_(s.tanggal_sesi,zona)&&
     jamBentrokPengajar_(s,other,zona);
  }).map(x=>teksAkses_(x.nama_sesi)||teksAkses_(x.id_sesi));
  if(overlaps.length&&!alasan)return {sukses:false,benturan:overlaps,pesan:'Jadwal bertabrakan dengan '+overlaps.join(', ')+'. Isi alasan untuk menyimpan.'};
  const after={id_sesi,id_program:teksAkses_(s.id_program),id_jenjang:teksAkses_(s.id_jenjang),pengajar};
  const notifikasi=typeof antrekanNotifikasiPengajarT6_==='function'&&
    PropertiesService.getScriptProperties().getProperty(kunciFondasiAkses_(bukuAkses_()))==='aktif';
  const payload={schema:2,id_sesi,before:old||null,after,alasan:legacyReason,benturan:overlaps,notifikasi};
  const event=ukurTahap_('pengajar_tulis_jurnal',()=>tulisEvaluasi_('Pengajar_Sesi',request,signature,payload,{book,table}));
  notifikasiPenugasanT6_(event);
  return {sukses:true,pesan:'Pengajar sesi tersimpan.',penugasan:penugasanDariEventPengajar_(event)};
 }finally{lock.releaseLock();}
}
function notifikasiPenugasanT6_(event){
 if(typeof antrekanNotifikasiPengajarT6_!=='function')return;
 const payload=event.data||JSON.parse(event.payload);
 if(!payload.notifikasi)return;
 try{antrekanNotifikasiPengajarT6_(event);}catch(e){
  // The stored assignment remains authoritative. The email worker reconciles missing queue entries.
  console.error('Antrean notifikasi pengajar perlu diperiksa.');
 }
}
function tanggalPengajar_(value,zona){return value instanceof Date?formatTanggalBacaan_(value,zona,'yyyy-MM-dd'):teksAkses_(value);}
function jamBentrokPengajar_(a,b,zona){
 function minutes(v){
  const t=v instanceof Date?Utilities.formatDate(v,zona,'HH:mm'):teksAkses_(v).replace('.',':');
  const m=/^(\d{1,2}):(\d{2})(?::\d{2})?$/.exec(t);
  return m&&+m[1]<24&&+m[2]<60?+m[1]*60+ +m[2]:NaN;
 }
 const startA=minutes(a.jam_mulai),endA=minutes(a.jam_selesai),startB=minutes(b.jam_mulai),endB=minutes(b.jam_selesai);
 return startA<endA&&startB<endB&&startA<endB&&startB<endA;
}
function tambahSesiPengajar_(d){
 if(!d||!teksAkses_(d.id_pengajar))return tambahSesiIndex(d);adminEvaluasi_();bukuEvaluasi_();pengajarTerdaftar_(teksAkses_(d.id_pengajar));const result=tambahSesiIndex(d);
 try{const old=petaPengajarSesi_().get(result.id_sesi);if(old&&old.status==='aktif'&&old.id_pengajar===d.id_pengajar)return result;const saved=tetapkanPengajarSesi_({id_sesi:result.id_sesi,id_pengajar:d.id_pengajar,versi:old&&old.versi||'',alasan:teksAkses_(d.alasan_pengajar),id_permintaan:'sesi_pengajar_'+hashAkses_(d.id_permintaan).slice(0,40)});if(!saved.sukses)throw Error(saved.pesan);return result;}
 catch(e){return Object.assign({},result,{pengajar_tertunda:true,pesan:result.pesan+' Sesi sudah dibuat, tetapi pengajar belum terpasang: '+e.message+' Gunakan Kelola Pengajar Sesi; jangan membuat sesi yang sama lagi.'});}
}
function kunciNilaiEvaluasi_(uid,sid,kid){return JSON.stringify([uid,sid,kid]);}
function petaNilaiEvaluasi_(records){
 const map=new Map();(records||tabelEvaluasi_('Evaluasi_Peserta').records).forEach(e=>{if(!Array.isArray(e.data.items))throw Error('Jurnal nilai tidak valid.');e.data.items.forEach(item=>{const a=item.after;if(!a||a.id_sesi!==e.id_sesi||a.rubrik!=='peserta-sesi-v1'||!a.id_pengajar||!a.id_keikutsertaan||aspekEvaluasi_().some(k=>!Number.isInteger(a.skor&&a.skor[k.id])||a.skor[k.id]<1||a.skor[k.id]>5))throw Error('Relasi/rubrik/skor nilai tidak valid.');map.set(kunciNilaiEvaluasi_(a.id_pengajar,a.id_sesi,a.id_keikutsertaan),Object.assign({},a,{versi:e.id_event,waktu:e.waktu instanceof Date?e.waktu.toISOString():teksAkses_(e.waktu)}));});});return map;
}
function konteksEvaluasiSesi_(id,menulis){
 const s=wajibSesiTargetAkses_(id);
 if(sesiDibatalkan_(s)&&menulis)throw Error('Sesi dibatalkan.');
 const assignment=petaPengajarSesi_().get(teksAkses_(s.id_sesi))||{id_sesi:teksAkses_(s.id_sesi),id_program:teksAkses_(s.id_program),id_jenjang:teksAkses_(s.id_jenjang),id_pengajar:'',nama_pengajar:'Belum ditetapkan',status:'nonaktif',versi:''};
 if((menulis||pengajarDalamKonteksAkses_())&&assignment.status!=='aktif')throw Error('Sesi belum memiliki Pengajar aktif.');
 const assigned=daftarPengajarSesi_(assignment);
 const participant=pengajarDalamKonteksAkses_()?assigned.find(t=>t.id_pengajar===konteksSesiPanitia_.id):assigned[0];
 if(pengajarDalamKonteksAkses_()&&!participant)throw Error('AKSES_DITOLAK: Sesi bukan penugasan mengajar Anda.');
 const uid=participant?.id_pengajar||'';
 const registered=direktoriAkses_(bukuAkses_()).pengguna.records.find(r=>r.data.id_pengguna===uid);
 const teacher=menulis?pengajarTerdaftar_(uid):{id_pengguna:uid,nama:registered?.data.nama||participant?.nama_pengajar||'Belum ditetapkan'};
 const memberships=tabelIndex_('Keikutsertaan',['id_keikutsertaan','id_program','id_jenjang','id_peserta','status_keikutsertaan']).records.filter(k=>sesuaiJenjang_(s,k)&&teksAkses_(k.status_keikutsertaan).toLowerCase()==='terdaftar'),people=tabelIndex_('Peserta',['id_peserta','nama_pegawai']).records,seen=new Set();
 const peopleById=new Map(),archived=new Set();
 for(const p of people){
  const pid=teksAkses_(p.id_peserta);
  if(peopleById.has(pid))peopleById.set(pid,null);else peopleById.set(pid,p);
  if(pesertaDiarsipkan_(p))archived.add(pid);
 }
 const roster=memberships.map(k=>{
  const id=teksAkses_(k.id_keikutsertaan),pid=teksAkses_(k.id_peserta),p=peopleById.get(pid);
  if(seen.has(id))throw Error('Keikutsertaan duplikat.');seen.add(id);
  if(!p)throw Error('Identitas peserta hilang/duplikat.');
  return {id_keikutsertaan:id,id_peserta:pid,nama:teksAkses_(p.nama_pegawai),unit:teksAkses_(k.unit_kerja_saat_pelatihan)};
 });
 if(roster.length>1000)throw Error('Maksimal 1.000 peserta per sesi.');
 const version=hashAkses_(serialAkses_([sesiSumberEvaluasi_(s),assignment,memberships,roster]));
 const peserta=menulis||pengajarDalamKonteksAkses_()?roster.filter(p=>!archived.has(p.id_peserta)):roster;
 return {s,assignment,teacher,peserta,version};
}
function muatEvaluasiPesertaSesi_(id){
 if(!konteksSesiPanitia_||!['admin_pelatihan','pengajar'].includes(konteksSesiPanitia_.peran))throw Error('AKSES_DITOLAK: Evaluasi hanya untuk Pengajar dan Admin.');
 const lock=LockService.getScriptLock();lock.waitLock(30000);try{periksaUlangSesiPanitia_();const c=konteksEvaluasiSesi_(id),map=petaNilaiEvaluasi_();return {sukses:true,id_sesi:teksAkses_(c.s.id_sesi),nama_sesi:teksAkses_(c.s.nama_sesi),nama_pengajar:teksAkses_(c.teacher.nama),id_pengajar:c.teacher.id_pengguna,versi_sumber:c.version,rubrik:'peserta-sesi-v1',aspek:aspekEvaluasi_(),riwayat:konteksSesiPanitia_.peran==='admin_pelatihan'?[...map.values()].filter(r=>r.id_sesi===id&&(r.id_pengajar!==c.teacher.id_pengguna||!c.peserta.some(p=>p.id_keikutsertaan===r.id_keikutsertaan))):[],peserta:c.peserta.map(p=>Object.assign({},p,{penilaian:map.get(kunciNilaiEvaluasi_(c.teacher.id_pengguna,id,p.id_keikutsertaan))||null})),boleh_menilai:pengajarDalamKonteksAkses_()};}finally{lock.releaseLock();}
}
function simpanEvaluasiPesertaSesi_(d){
 if(!pengajarDalamKonteksAkses_())throw Error('AKSES_DITOLAK: Nilai diisi Pengajar yang ditugaskan.');d=d||{};const request=permintaanEvaluasi_(d.id_permintaan),lock=LockService.getScriptLock();lock.waitLock(30000);
 try{
  pastikanTidakAdaHapusTertunda_();const c=konteksEvaluasiSesi_(d.id_sesi,true);if(!Array.isArray(d.nilai)||!d.nilai.length||d.nilai.length>20)throw Error('Simpan 1–20 peserta per permintaan.');
  const keys=new Set(),aspek=aspekEvaluasi_().map(a=>a.id),input=d.nilai.map(row=>{const id=teksAkses_(row.id_keikutsertaan);if(keys.has(id)||!c.peserta.some(p=>p.id_keikutsertaan===id))throw Error('Peserta tidak sesuai sesi atau duplikat.');keys.add(id);if(!row.skor||Object.keys(row.skor).length!==6||aspek.some(k=>!Object.prototype.hasOwnProperty.call(row.skor,k)||!Number.isInteger(row.skor[k])||row.skor[k]<1||row.skor[k]>5))throw Error('Isi seluruh enam aspek dengan angka bulat 1–5.');const catatan=teksAkses_(row.catatan);if(catatan.length>300)throw Error('Catatan maksimal 300 karakter per peserta.');return {id_keikutsertaan:id,skor:Object.fromEntries(aspek.map(k=>[k,row.skor[k]])),catatan,versi:teksAkses_(row.versi)};});
  const signature=hashAkses_(serialAkses_([konteksSesiPanitia_.id,d.id_sesi,d.versi_sumber,input])),table=tabelEvaluasi_('Evaluasi_Peserta'),retry=table.records.find(r=>r.id_permintaan===request);if(retry){if(retry.signature!==signature)throw Error('ID permintaan dipakai untuk nilai berbeda.');return {sukses:true,pesan:'Penilaian sebelumnya sudah tersimpan.'};}
  if(c.version!==d.versi_sumber)throw Error('Sumber sesi/penugasan/peserta berubah. Muat ulang sebelum menilai.');const map=petaNilaiEvaluasi_(),items=input.map(row=>{const key=kunciNilaiEvaluasi_(konteksSesiPanitia_.id,d.id_sesi,row.id_keikutsertaan),old=map.get(key),p=c.peserta.find(p=>p.id_keikutsertaan===row.id_keikutsertaan);if((old&&old.versi||'')!==row.versi)throw Error('Nilai peserta telah berubah. Muat ulang untuk menghindari penimpaan.');return {before:old||null,after:{id_sesi:teksAkses_(c.s.id_sesi),id_program:teksAkses_(c.s.id_program),id_jenjang:teksAkses_(c.s.id_jenjang),id_pengajar:konteksSesiPanitia_.id,nama_pengajar:konteksSesiPanitia_.nama,id_keikutsertaan:p.id_keikutsertaan,id_peserta:p.id_peserta,nama_peserta:p.nama,nama_sesi:teksAkses_(c.s.nama_sesi),rubrik:'peserta-sesi-v1',skor:row.skor,catatan:row.catatan,versi_sumber:c.version}};});
  tulisEvaluasi_('Evaluasi_Peserta',request,signature,{schema:1,id_sesi:teksAkses_(c.s.id_sesi),items});return {sukses:true,pesan:items.length+' penilaian peserta tersimpan.'};
 }finally{lock.releaseLock();}
}
function halamanPenyiapanEvaluasi_(){return '<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+gayaHalamanAkses_()+String.raw`</head><body><main class="proof"><h1>Spreadsheet Penilaian Pelatihan</h1><p>File terpisah untuk penugasan Pengajar, enam aspek evaluasi peserta oleh Pengajar, tiga aspek evaluasi peserta oleh Panitia, serta lima aspek evaluasi Pengajar oleh Admin. Rekap menyajikan penilaian dan catatan dengan sumber yang tetap dibedakan.</p><p id="status" role="status">Memuat…</p><form id="setup"><label for="book">ID/tautan file penilaian (kosongkan untuk membuat file baru)</label><input id="book"><p><label><input id="confirm" type="checkbox" required style="width:auto;min-height:0"> Saya memilih file khusus penilaian, terpisah dari file utama dan akses.</label></p><button id="save" class="primary">Siapkan File Penilaian</button></form><hr><section><h2>Rekap Penilaian Terpadu</h2><p>Pembaruan mencakup seluruh program dan membuat tab rekap pada file yang sama. Nilai/jurnal dan catatan asli tetap pada sumbernya. Ini snapshot yang perlu diperbarui setelah perubahan data.</p><p id="recapStatus" role="status">Siapkan file penilaian terlebih dahulu.</p><button id="refreshRecap" type="button" class="primary" disabled>Perbarui Rekap Spreadsheet</button><p><a id="link" target="_blank" rel="noopener noreferrer" hidden>Buka Spreadsheet Penilaian</a></p></section></main><script>
const $=id=>document.getElementById(id);let busy=false,ready=false;function rpc(n,d){return new Promise((a,b)=>google.script.run.withSuccessHandler(a).withFailureHandler(b)[n](d));}function controls(){$('save').disabled=busy;$('refreshRecap').disabled=busy||!ready;}async function recap(){try{const r=await rpc('muatStatusRekapPenilaianSpreadsheet');$('recapStatus').textContent=r.status+' · '+(r.waktu?new Date(r.waktu).toLocaleString('id-ID',{timeZone:'Asia/Jakarta'})+' WIB · ':'')+r.pesan;}catch(e){$('recapStatus').textContent=e.message;}}async function load(){try{const r=await rpc('muatPenyiapanEvaluasi');if(r.konfigurasi){$('book').value=r.konfigurasi.id;$('book').readOnly=true;$('status').textContent='Status: '+r.konfigurasi.status;$('link').href=r.konfigurasi.url;$('link').hidden=false;ready=r.konfigurasi.status==='SIAP';if(ready)await recap();}else $('status').textContent='Belum ada file penilaian yang dihubungkan.';}catch(e){$('status').textContent=e.message;}finally{controls();}}$('setup').addEventListener('submit',async e=>{e.preventDefault();if(busy)return;busy=true;controls();try{const r=await rpc('siapkanSpreadsheetEvaluasi',{spreadsheet:$('book').value,konfirmasi:$('confirm').checked});$('status').textContent=r.pesan;await load();}catch(e){$('status').textContent=e.message;}finally{busy=false;controls();}});$('refreshRecap').addEventListener('click',async()=>{if(busy||!ready)return;busy=true;controls();$('recapStatus').textContent='Memperbarui rekap seluruh program… Tunggu hasil terkonfirmasi.';try{const r=await rpc('perbaruiRekapPenilaianSpreadsheet');$('recapStatus').textContent=r.pesan+' '+new Date(r.waktu).toLocaleString('id-ID',{timeZone:'Asia/Jakarta'})+' WIB';}catch(e){$('recapStatus').textContent=e.message+' Jika pembaruan terputus, jalankan kembali; jangan gunakan hasil parsial.';}finally{busy=false;controls();}});load();
</script></body></html>`;}
function skripEvaluasiPengajar_(){return String.raw`
async function evaluasiPengajar(){
 const admin=identity.peran==='admin_pelatihan',teacher=identity.peran==='pengajar',staff=identity.peran==='petugas_kelas';if(!admin&&!teacher&&!staff)return;
 const style=el('style');style.textContent="\n.evaluasi-ui{color:#192e50}\n.evaluasi-head{display:flex;justify-content:space-between;align-items:center;gap:12px}\n.evaluasi-dialog{box-sizing:border-box;width:95vw;max-width:1200px;height:min(850px,90vh);height:min(850px,90dvh);max-height:90dvh;overflow:hidden;padding:24px;border:1px solid #d6dfec;border-radius:24px;color:#192e50;background:white}\n.evaluasi-dialog[open]{display:flex;flex-direction:column;gap:12px}\n.evaluasi-dialog::backdrop{background:#192e5080}\n.evaluasi-dialog h2{font-size:20px;margin:0;overflow-wrap:anywhere}\n.evaluasi-dialog p{line-height:1.6;margin:0}\n.evaluasi-dialog .evaluasi-head,.evaluasi-dialog .evaluasi-actions{flex-shrink:0}\n.evaluasi-dialog button{min-height:44px;padding:10px 16px;border:1px solid #d6dfec;border-radius:11px;background:white;color:#203960;font:inherit;cursor:pointer}\n.evaluasi-dialog button.primary{background:#203960;color:white}\n.evaluasi-dialog button:disabled{opacity:.5;cursor:wait}\n.evaluasi-dialog .evaluasi-close{flex:0 0 44px;width:44px;padding:0;align-self:flex-start;display:grid;place-items:center}\n.evaluasi-dialog input,.evaluasi-dialog select,.evaluasi-dialog textarea{box-sizing:border-box;font:inherit;min-height:44px;padding:10px;border:1px solid #d6dfec;border-radius:10px;background:white;color:#192e50}\n.evaluasi-dialog select{width:100%}\n.evaluasi-dialog label{display:block;margin:12px 0 6px}\n.evaluasi-ui [hidden]{display:none!important}\n.evaluasi-scroll{flex:1;min-height:0;max-width:100%;overflow:auto;overscroll-behavior:contain;border:1px solid #d6dfec;border-radius:12px}\n.evaluasi-scroll table{border-collapse:separate;border-spacing:0;min-width:1060px;width:100%;font-size:13px;text-align:left}\n.evaluasi-scroll th,.evaluasi-scroll td{padding:10px;border-bottom:1px solid #dce3ef;vertical-align:top}\n.evaluasi-scroll th{position:sticky;top:0;background:#f0f3f8;z-index:2}\n.evaluasi-scroll th:first-child,.evaluasi-scroll td:first-child{position:sticky;left:0;min-width:130px;max-width:180px;background:white;overflow-wrap:anywhere}\n.evaluasi-scroll td:first-child{z-index:1}\n.evaluasi-scroll th:first-child{top:0;background:#f0f3f8;z-index:3}\n.evaluasi-scroll select{min-width:88px}\n.evaluasi-scroll textarea{width:150px;min-height:70px}\n.evaluasi-actions{display:flex;gap:12px;flex-wrap:wrap;justify-content:flex-end;margin-top:4px}\n.evaluasi-dialog :is(button,input,select,textarea,.evaluasi-scroll):focus-visible{outline:3px solid #d99616;outline-offset:2px}\n.pengajar-dialog{max-width:680px;height:fit-content}\n.pengajar-form{min-height:0;overflow:auto;overscroll-behavior:contain;padding:0 3px 3px}\n@media(max-width:600px){.evaluasi-dialog{padding:16px;gap:10px}.evaluasi-dialog h2{font-size:18px}.evaluasi-dialog p{font-size:12px}.evaluasi-actions button{flex:1}}\n";document.head.append(style);
 function closeIcon(label){const button=el('button');button.type='button';button.className='evaluasi-close modal-close';button.setAttribute('aria-label',label);button.title=label;button.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>';return button;}
 if(admin&&cfg.page==='Pengelolaan'){await kelolaPengajar();return;}
 if(cfg.page!=='Index')return;const app=document.getElementById('app'),session=document.getElementById('sesi'),anchor=document.getElementById('quickBehavior');if(!app||!session||!anchor)return;
 const card=el('div');card.className='evaluasi-ui';app.append(card);
 const chooserButton=el('button','Evaluasi');chooserButton.id='openEvaluasi';chooserButton.type='button';chooserButton.className='btn full';chooserButton.disabled=true;chooserButton.setAttribute('aria-haspopup','dialog');chooserButton.setAttribute('aria-controls','evaluasiChoiceDialog');anchor.after(chooserButton);
 const chooser=el('dialog');chooser.id='evaluasiChoiceDialog';chooser.className='evaluasi-chooser';chooser.setAttribute('aria-labelledby','evaluasiChoiceTitle');
 const chooserHead=el('div');chooserHead.className='evaluasi-head';const chooserTitle=el('h2','Evaluasi'),chooserClose=closeIcon('Tutup pilihan evaluasi');chooserTitle.id='evaluasiChoiceTitle';chooserClose.id='closeEvaluasiChoices';chooserHead.append(chooserTitle,chooserClose);
 const choices=el('div');choices.id='evaluasiChoices';choices.className='evaluasi-options';chooser.append(chooserHead,el('p','Pilih evaluasi untuk sesi yang sedang dibuka.'),choices);card.append(chooser);
 const chooserStyle=el('style');chooserStyle.textContent='.evaluasi-chooser{box-sizing:border-box;width:min(520px,94vw);max-height:90vh;max-height:90dvh;overflow:auto;border:1px solid #d6dfec;border-radius:24px;padding:32px;color:#192e50;background:white}.evaluasi-chooser::backdrop{background:#192e5080}.evaluasi-chooser h2{margin:0;font-size:20px;color:#192e50}.evaluasi-chooser p{color:#61718b;line-height:1.6}.evaluasi-chooser .evaluasi-close{flex:none;width:44px;min-height:44px;display:grid;place-items:center;padding:0;border:1px solid #d6dfec;border-radius:12px;background:white;color:#203960;cursor:pointer}.evaluasi-options{display:grid;gap:12px;margin-top:22px}.evaluasi-options>.btn{text-align:left;white-space:normal;padding:16px;margin:0}.evaluasi-options span{display:block;font-size:12px;font-weight:400;color:#61718b;margin-top:6px;line-height:1.5}.evaluasi-chooser :is(button):focus-visible{outline:3px solid #d99616;outline-offset:2px}@media(max-width:600px){.evaluasi-chooser{padding:22px}}';document.head.append(chooserStyle);
 function chooserControls(){chooserButton.disabled=!session.value||!Array.from(choices.children).some(b=>!b.disabled);}
 function addEvaluationChoice(button,label,description,order){button.className='btn full';button.textContent=label;button.append(el('span',description));button.dataset.evaluationOrder=String(order);choices.append(button);Array.from(choices.children).sort((a,b)=>Number(a.dataset.evaluationOrder)-Number(b.dataset.evaluationOrder)).forEach(b=>choices.append(b));button.addEventListener('click',()=>chooser.close(),true);chooserControls();}
 chooserButton.addEventListener('click',()=>{if(!chooserButton.disabled)chooser.showModal();});chooserClose.addEventListener('click',()=>chooser.close());
 new MutationObserver(chooserControls).observe(choices,{childList:true,subtree:true,attributes:true,attributeFilter:['disabled']});session.addEventListener('change',chooserControls);new MutationObserver(chooserControls).observe(session,{childList:true});
 if(staff){evaluasiPanitia();return;}
 const openButton=el('button',teacher?'Isi Evaluasi Peserta':'Lihat Evaluasi Peserta');openButton.type='button';openButton.className='btn full'+(teacher?' primary':'');openButton.id='openEvaluasiPeserta';openButton.setAttribute('aria-haspopup','dialog');openButton.setAttribute('aria-controls','evaluasiPesertaDialog');addEvaluationChoice(openButton,teacher?'Isi Evaluasi Peserta':'Lihat Evaluasi Peserta (Pengajar)',teacher?'Isi enam aspek evaluasi peserta pada sesi yang Anda ajar.':'Tinjau hasil enam aspek evaluasi peserta yang diisi oleh Pengajar.',3);
 const dialog=el('dialog');dialog.id='evaluasiPesertaDialog';dialog.className='evaluasi-dialog';dialog.setAttribute('aria-labelledby','evaluasiPesertaTitle');const title=el('h2'),info=el('p'),status=el('p');title.id='evaluasiPesertaTitle';status.id='evaluasiPesertaStatus';status.setAttribute('role','status');const view=el('div');view.className='evaluasi-scroll';view.tabIndex=0;view.setAttribute('role','region');view.setAttribute('aria-label','Tabel evaluasi peserta, geser untuk melihat peserta dan aspek lainnya');const actions=el('div');actions.className='evaluasi-actions';const reload=el('button','Muat Ulang'),prev=el('button','Sebelumnya'),next=el('button','Berikutnya'),save=el('button','Simpan Halaman'),close=closeIcon('Tutup evaluasi peserta');close.id='closeEvaluasiPeserta';save.id='saveEvaluasiPeserta';save.className='primary';[reload,prev,next,save].forEach(b=>b.type='button');save.hidden=!teacher;actions.append(reload,prev,next,save);const heading=el('div');heading.className='evaluasi-head';heading.append(title,close);dialog.append(heading,info,el('p','1 Sangat kurang · 2 Kurang · 3 Cukup · 4 Baik · 5 Sangat baik. Geser tabel untuk melihat seluruh aspek.'),status,view,actions);card.append(dialog);
 const rekapButton=el('button','Perbarui Rekap Spreadsheet'),rekapLink=el('a','Buka Spreadsheet Penilaian'),rekapInfo=el('p');rekapButton.type='button';rekapButton.id='perbaruiRekapSpreadsheet';rekapButton.hidden=!admin;rekapLink.id='bukaRekapSpreadsheet';rekapLink.target='_blank';rekapLink.rel='noopener noreferrer';rekapLink.hidden=true;rekapInfo.id='statusRekapSpreadsheet';rekapInfo.hidden=!admin;rekapInfo.setAttribute('role','status');actions.prepend(rekapButton);dialog.insertBefore(rekapInfo,actions);dialog.append(rekapLink);
 async function statusRekap(){if(!admin)return;const seq=++rekapSequence;try{const r=await send('muatStatusRekapPenilaian',[]);if(seq!==rekapSequence)return;rekapInfo.textContent='Rekap seluruh program · '+r.status+' · '+(r.waktu?new Date(r.waktu).toLocaleString('id-ID',{timeZone:'Asia/Jakarta'})+' WIB · ':'')+r.pesan;rekapLink.href=r.url;rekapLink.hidden=false;}catch(e){rekapInfo.textContent=e.message;}}
 rekapButton.addEventListener('click',async()=>{if(!admin||busy||rekapBusy)return;rekapBusy=true;++rekapSequence;controls();rekapInfo.textContent='Memperbarui rekap seluruh program pada file penilaian…';try{const r=await send('perbaruiRekapPenilaian',[]);rekapLink.href=r.url;rekapLink.hidden=false;rekapInfo.textContent=r.pesan+' '+new Date(r.waktu).toLocaleString('id-ID',{timeZone:'Asia/Jakarta'})+' WIB'+(r.peringatan.length?' · '+r.peringatan.length+' peringatan; periksa Status_Rekap_Penilaian.':'');}catch(e){rekapInfo.textContent=e.message+' Jika pembaruan terputus, jalankan kembali; jangan gunakan hasil parsial.';}finally{rekapBusy=false;controls();}});
 let data=null,page=0,busy=false,rekapBusy=false,rekapSequence=0,pending=null,pendingRest=[],saveProgress={done:0,total:0},rows=[];const size=20;
 function controls(){openButton.disabled=busy||rekapBusy||!session.value;[reload,close].forEach(b=>b.disabled=busy||rekapBusy);rekapButton.disabled=busy||rekapBusy;prev.disabled=busy||rekapBusy||!!pending||!data||page===0;next.disabled=busy||rekapBusy||!!pending||!data||(page+1)*size>=data.peserta.length;save.disabled=busy||!data||!rows.length;rows.forEach(r=>{r.inputs.forEach(i=>i.disabled=busy||!!pending);if(r.note)r.note.disabled=busy||!!pending;});}
 function values(row){return {skor:Object.fromEntries(data.aspek.map((a,i)=>[a.id,Number(row.inputs[i].value)])),catatan:row.note.value.trim()};}
 function dirty(){return teacher&&rows.some(r=>JSON.stringify(values(r))!==r.initial);}
 function draw(){view.replaceChildren();rows=[];const table=el('table'),thead=el('thead'),tr=el('tr');['Peserta',...data.aspek.map(a=>a.nama),'Catatan / Status'].forEach(h=>tr.append(el('th',h)));thead.append(tr);const tbody=el('tbody');data.peserta.slice(page*size,(page+1)*size).forEach(p=>{const row=el('tr'),name=el('td');name.append(el('strong',p.nama),el('p',p.unit));row.append(name);const inputs=[];data.aspek.forEach(a=>{const cell=el('td');if(teacher){const select=el('select');select.setAttribute('aria-label',a.nama+' — '+p.nama);const blank=el('option','—');blank.value='';select.append(blank);for(let n=1;n<=5;n++){const option=el('option',String(n));option.value=String(n);select.append(option);}select.value=p.penilaian?String(p.penilaian.skor[a.id]):'';select.addEventListener('change',()=>{pending=null;});inputs.push(select);cell.append(select);}else cell.textContent=p.penilaian?String(p.penilaian.skor[a.id]):'—';row.append(cell);});const last=el('td');let note=null;if(teacher){note=el('textarea');note.maxLength=300;note.setAttribute('aria-label','Catatan — '+p.nama);note.value=p.penilaian?p.penilaian.catatan:'';note.addEventListener('input',()=>{pending=null;});last.append(note);}else last.append(el('p',p.penilaian?p.penilaian.catatan:''));last.append(el('p',p.penilaian?(p.penilaian.versi_sumber!==data.versi_sumber?'Sumber berubah; periksa kembali · ':'Tersimpan · ')+new Date(p.penilaian.waktu).toLocaleString('id-ID',{timeZone:'Asia/Jakarta'}):'Belum dinilai'));row.append(last);tbody.append(row);if(teacher){const item={p,inputs,note};item.initial=JSON.stringify(values(item));rows.push(item);}});table.append(thead,tbody);view.append(table);if(admin&&data.riwayat&&data.riwayat.length){const label=el('h3','Riwayat Penilaian Sebelumnya'),history=el('table'),h=el('tr');['Pengajar','Peserta',...data.aspek.map(a=>a.nama),'Catatan'].forEach(t=>h.append(el('th',t)));history.append(h);data.riwayat.forEach(r=>{const row=el('tr');[r.nama_pengajar,r.nama_peserta,...data.aspek.map(a=>String(r.skor[a.id])),r.catatan].forEach(v=>row.append(el('td',v)));history.append(row);});view.append(label,history);}title.textContent='Evaluasi Peserta · '+data.nama_sesi;info.textContent='Pengajar: '+data.nama_pengajar+' · '+data.peserta.length+' peserta · Halaman '+(page+1)+' dari '+Math.max(1,Math.ceil(data.peserta.length/size));controls();}
 async function load(){if(busy)return;busy=true;controls();status.textContent='Memuat penilaian…';try{data=await send('muatEvaluasiPesertaSesi',[session.value]);page=Math.min(page,Math.max(0,Math.ceil(data.peserta.length/size)-1));pending=null;pendingRest=[];draw();status.textContent='';}catch(e){data=null;rows=[];view.replaceChildren();status.textContent=e.message;}finally{busy=false;controls();}}
 openButton.addEventListener('click',()=>{if(busy||rekapBusy)return;page=0;data=null;rows=[];dialog.showModal();load();statusRekap();});reload.addEventListener('click',()=>{if(dirty()&&!confirm('Muat ulang dan abaikan isian yang belum tersimpan?'))return;load();});
 for(const [button,delta] of [[prev,-1],[next,1]])button.addEventListener('click',()=>{if(dirty()&&!confirm('Pindah halaman dan abaikan isian yang belum tersimpan?'))return;page+=delta;pending=null;draw();});
 save.addEventListener('click',async()=>{if(busy||!data)return;try{if(!pending){const nilai=[];for(const r of rows){const v=values(r);if(JSON.stringify(v)===r.initial&&(!r.p.penilaian||r.p.penilaian.versi_sumber===data.versi_sumber))continue;if(data.aspek.some(a=>!Number.isInteger(v.skor[a.id])||v.skor[a.id]<1||v.skor[a.id]>5))throw Error('Lengkapi enam aspek untuk '+r.p.nama+'.');nilai.push({id_keikutsertaan:r.p.id_keikutsertaan,skor:v.skor,catatan:v.catatan,versi:r.p.penilaian&&r.p.penilaian.versi||''});}if(!nilai.length){status.textContent='Tidak ada perubahan nilai.';return;}saveProgress={done:0,total:nilai.length};pendingRest=nilai.slice(10);pending={id_sesi:data.id_sesi,versi_sumber:data.versi_sumber,id_permintaan:crypto.randomUUID().replace(/-/g,'_'),nilai:nilai.slice(0,10)};}busy=true;controls();while(pending){status.textContent='Menyimpan penilaian… '+saveProgress.done+' dari '+saveProgress.total+' terkonfirmasi.';await send('simpanEvaluasiPesertaSesi',[pending]);saveProgress.done+=pending.nilai.length;pending=pendingRest.length?{id_sesi:data.id_sesi,versi_sumber:data.versi_sumber,id_permintaan:crypto.randomUUID().replace(/-/g,'_'),nilai:pendingRest.splice(0,10)}:null;}const count=saveProgress.done;busy=false;await load();status.textContent=count+' penilaian peserta tersimpan.';}catch(e){status.textContent=e.message+' Jika hasil belum terkonfirmasi, Simpan Halaman mengulang permintaan yang sama; Muat Ulang memeriksa hasil terbaru.';}finally{busy=false;controls();}});
 close.addEventListener('click',()=>{if(!busy&&!rekapBusy&&(!dirty()||confirm('Tutup dan abaikan isian yang belum tersimpan?')))dialog.close();});dialog.addEventListener('cancel',e=>{if(busy||rekapBusy||dirty()&&!confirm('Tutup dan abaikan isian yang belum tersimpan?'))e.preventDefault();});session.addEventListener('change',controls);new MutationObserver(controls).observe(session,{childList:true});controls();if(admin){evaluasiPanitia();evaluasiPengajarOlehAdmin();}
 function evaluasiPengajarOlehAdmin(){
  const css=el('style');css.textContent='.evaluasi-dialog.pengajar-admin-dialog{max-width:780px;height:min(780px,90vh);height:min(780px,90dvh)}.pengajar-admin-form{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:0 4px 4px}.pengajar-admin-fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}.pengajar-admin-fields label{font-weight:600;line-height:1.5;margin-top:0}.pengajar-admin-fields .pengajar-admin-wide{grid-column:1/-1}.pengajar-admin-form textarea{width:100%;resize:vertical;min-height:90px}.pengajar-admin-history article{padding:14px 0;border-bottom:1px solid #dce3ef}.pengajar-admin-history h3{font-size:14px}.pengajar-admin-history p{margin:6px 0;white-space:pre-wrap;overflow-wrap:anywhere}@media(max-width:600px){.pengajar-admin-fields{grid-template-columns:minmax(0,1fr)}}';document.head.append(css);
  const open=el('button','Evaluasi Pengajar');open.id='openEvaluasiPengajarAdmin';open.type='button';open.className='btn full';open.setAttribute('aria-haspopup','dialog');open.setAttribute('aria-controls','evaluasiPengajarAdminDialog');addEvaluationChoice(open,'Evaluasi Pengajar','Nilai pelaksanaan pengajaran pada sesi yang dipilih.',2);
  const modal=el('dialog');modal.id='evaluasiPengajarAdminDialog';modal.className='evaluasi-dialog pengajar-admin-dialog';modal.setAttribute('aria-labelledby','evaluasiPengajarAdminTitle');const head=el('div');head.className='evaluasi-head';const title=el('h2','Evaluasi Pengajar'),close=closeIcon('Tutup evaluasi Pengajar');title.id='evaluasiPengajarAdminTitle';close.id='closeEvaluasiPengajarAdmin';head.append(title,close);
  const info=el('p'),scale=el('p','1 Sangat kurang · 2 Kurang · 3 Cukup · 4 Baik · 5 Sangat baik. Lima aspek dinilai per sesi tanpa bobot/nilai akhir gabungan.'),status=el('p');info.id='evaluasiPengajarAdminInfo';status.id='evaluasiPengajarAdminStatus';status.setAttribute('role','status');
  const form=el('form');form.id='evaluasiPengajarAdminForm';form.className='pengajar-admin-form';const fields=el('div');fields.className='pengajar-admin-fields';const history=el('section');history.className='pengajar-admin-history';form.append(fields,history);
  const actions=el('div');actions.className='evaluasi-actions';const reload=el('button','Muat Ulang'),save=el('button','Simpan Evaluasi Pengajar');reload.id='reloadEvaluasiPengajarAdmin';reload.type='button';save.id='saveEvaluasiPengajarAdmin';save.type='submit';save.setAttribute('form',form.id);save.className='primary';actions.append(reload,save);modal.append(head,info,scale,status,form,actions);card.append(modal);
  let model=null,items=[],note=null,initial='',work=false,payload=null,sid='';
  function values(){return {skor:Object.fromEntries(items.map(x=>[x.id,Number(x.input.value)])),catatan:note?note.value.trim():''};}
  function dirty(){return !!model&&!!note&&JSON.stringify(values())!==initial;}
  function controls(){open.disabled=work||!session.value;close.disabled=work;reload.disabled=work;save.disabled=work||!model||!model.boleh_menilai;items.forEach(x=>x.input.disabled=work||!!payload||!model.boleh_menilai);if(note)note.disabled=work||!!payload||!model.boleh_menilai;}
  function draw(){
   fields.replaceChildren();history.replaceChildren();items=[];note=null;
   model.aspek.forEach(a=>{const group=el('div'),label=el('label',a.nama),select=el('select');select.id='pengajarAdmin_'+a.id;select.required=true;label.htmlFor=select.id;const blank=el('option','Belum dinilai');blank.value='';select.append(blank);['Sangat kurang','Kurang','Cukup','Baik','Sangat baik'].forEach((text,i)=>{const option=el('option',(i+1)+' — '+text);option.value=String(i+1);select.append(option);});select.value=model.penilaian?String(model.penilaian.skor[a.id]):'';items.push({id:a.id,input:select});group.append(label,select);fields.append(group);});
   const wrap=el('div'),label=el('label','Catatan evaluasi (opsional, maksimal 2.000 karakter)');wrap.className='pengajar-admin-wide';note=el('textarea');note.id='pengajarAdminCatatan';note.rows=3;note.maxLength=2000;label.htmlFor=note.id;note.value=model.penilaian?model.penilaian.catatan:'';wrap.append(label,note);fields.append(wrap);initial=JSON.stringify(values());
   info.textContent=model.nama_program+' · '+model.nama_jenjang+' · '+model.nama_sesi+' | Pengajar: '+model.nama_pengajar;
   if(model.riwayat.length){history.append(el('h3','Riwayat Penilaian'));history.append(el('p','Menampilkan '+model.riwayat.length+' dari '+model.jumlah_riwayat+' perubahan/penilaian sebelumnya.'));model.riwayat.forEach(r=>{const article=el('article');article.append(el('strong',r.nama_pengajar),el('p',model.aspek.map(a=>a.nama+': '+r.skor[a.id]).join('\n')),el('p',r.catatan),el('p','Admin: '+r.nama_penilai+' · '+r.email_penilai+' · '+new Date(r.waktu).toLocaleString('id-ID',{timeZone:'Asia/Jakarta'})+' WIB'));history.append(article);});}
   status.textContent=!model.boleh_menilai?'Tetapkan Pengajar Sesi melalui Pengelolaan sebelum mengisi evaluasi.':model.penilaian?'Tersimpan oleh '+model.penilaian.nama_penilai+' · '+new Date(model.penilaian.waktu).toLocaleString('id-ID',{timeZone:'Asia/Jakarta'})+' WIB'+(model.penilaian.versi_sumber!==model.versi_sumber?' · Sumber berubah; periksa kembali sebelum menyimpan.':''):'Belum dinilai.';form.scrollTop=0;controls();
  }
  async function load(){if(work)return;work=true;controls();status.textContent='Memuat evaluasi Pengajar…';try{model=await send('muatEvaluasiPengajarSesi',[sid]);payload=null;draw();}catch(e){model=null;items=[];note=null;fields.replaceChildren();history.replaceChildren();status.textContent=e.message;}finally{work=false;controls();}}
  open.addEventListener('click',()=>{if(work)return;sid=session.value;model=null;items=[];note=null;payload=null;modal.showModal();load();});
  reload.addEventListener('click',()=>{if(work)return;if((dirty()||payload)&&!confirm('Muat ulang hasil terbaru dan abaikan isian yang belum terkonfirmasi?'))return;load();});
  form.addEventListener('submit',async e=>{e.preventDefault();if(work||!model||!model.boleh_menilai)return;try{if(!payload){const v=values();if(model.aspek.some(a=>!Number.isInteger(v.skor[a.id])||v.skor[a.id]<1||v.skor[a.id]>5))throw Error('Lengkapi lima aspek dengan angka 1–5.');payload={id_sesi:model.id_sesi,id_pengajar:model.id_pengajar,rubrik:model.rubrik,versi_sumber:model.versi_sumber,versi:model.penilaian?model.penilaian.versi:'',skor:v.skor,catatan:v.catatan,id_permintaan:crypto.randomUUID().replace(/-/g,'_')};}work=true;controls();status.textContent='Menyimpan evaluasi Pengajar…';const r=await send('simpanEvaluasiPengajarSesi',[payload]);payload=null;work=false;await load();if(model)status.textContent=r.pesan;}catch(err){status.textContent=err.message+(payload?' Simpan mengulang permintaan yang sama; Muat Ulang memeriksa hasil terbaru.':'');}finally{work=false;controls();}});
  close.addEventListener('click',()=>{if(!work&&(!(dirty()||payload)||confirm('Tutup dan tinggalkan isian yang belum terkonfirmasi?')))modal.close();});modal.addEventListener('cancel',e=>{if(work||(dirty()||payload)&&!confirm('Tutup dan tinggalkan isian yang belum terkonfirmasi?'))e.preventDefault();});session.addEventListener('change',controls);new MutationObserver(controls).observe(session,{childList:true});controls();
 }

 function evaluasiPanitia(){
  const open=el('button','Evaluasi Peserta oleh Panitia');open.id='openEvaluasiPanitia';open.type='button';open.className='btn full';open.setAttribute('aria-haspopup','dialog');open.setAttribute('aria-controls','evaluasiPanitiaDialog');addEvaluationChoice(open,'Evaluasi Peserta (Panitia)','Nilai kedisiplinan, kerja sama, dan prakarsa peserta pada sesi ini.',1);
  const modal=el('dialog');modal.id='evaluasiPanitiaDialog';modal.className='evaluasi-dialog panitia-evaluasi';modal.setAttribute('aria-labelledby','evaluasiPanitiaTitle');const head=el('div');head.className='evaluasi-head';const title=el('h2','Evaluasi Peserta oleh Panitia'),close=closeIcon('Tutup evaluasi Panitia');title.id='evaluasiPanitiaTitle';close.id='closeEvaluasiPanitia';head.append(title,close);
  const info=el('p'),status=el('p'),guide=el('p','1 Sangat kurang · 2 Kurang · 3 Cukup · 4 Baik · 5 Sangat baik. Isi setelah setiap sesi selesai. Catatan Sikap & Perilaku bersifat pendukung; tidak wajib ada.');info.id='evaluasiPanitiaInfo';status.id='evaluasiPanitiaStatus';status.setAttribute('role','status');
  const rubric=el('details'),rubricTitle=el('summary','Pedoman tiga aspek');rubric.append(rubricTitle);const descriptions=el('div');rubric.append(descriptions);
  const view=el('div');view.className='evaluasi-scroll';view.tabIndex=0;view.setAttribute('role','region');view.setAttribute('aria-label','Tabel evaluasi Panitia, geser untuk melihat peserta lainnya');
  const actions=el('div');actions.className='evaluasi-actions';const reload=el('button','Muat Ulang'),prev=el('button','Sebelumnya'),next=el('button','Berikutnya'),save=el('button','Simpan Halaman'),recap=el('button','Perbarui Rekap Spreadsheet');reload.id='reloadEvaluasiPanitia';save.id='saveEvaluasiPanitia';recap.id='rekapEvaluasiPanitia';save.className='primary';recap.hidden=!admin;[reload,prev,next,save,recap].forEach(b=>b.type='button');actions.append(recap,reload,prev,next,save);
  const recapInfo=el('p'),link=el('a','Buka Spreadsheet Penilaian');recapInfo.id='statusRekapPanitia';link.id='linkRekapPanitia';link.target='_blank';link.rel='noopener noreferrer';link.hidden=true;modal.append(head,info,guide,rubric,status,view,recapInfo,actions,link);card.append(modal);
  const css=el('style');css.textContent='.panitia-evaluasi .evaluasi-scroll table{min-width:760px}.panitia-evaluasi details{flex-shrink:0;max-height:110px;overflow:auto}.panitia-evaluasi summary{cursor:pointer;min-height:24px}.panitia-evaluasi .panitia-history{white-space:pre-wrap;overflow-wrap:anywhere;font-size:12px}.panitia-evaluasi #statusRekapPanitia:empty{display:none}';document.head.append(css);
  let model=null,page=0,sid='',work=false,pending=null,rest=[],rows=[],progress=0;const size=20;
  function values(r){return {skor:Object.fromEntries(model.aspek.map((a,i)=>[a.id,Number(r.inputs[i].value)])),catatan:r.note.value.trim()};}
  function dirty(){return rows.some(r=>JSON.stringify(values(r))!==r.initial);}
  function controls(){open.disabled=work||!session.value;close.disabled=work;reload.disabled=work;recap.disabled=work;save.disabled=work||!model||!model.boleh_menilai||!rows.length;prev.disabled=work||!!pending||!model||page===0;next.disabled=work||!!pending||!model||(page+1)*size>=model.peserta.length;rows.forEach(r=>{r.inputs.forEach(i=>i.disabled=work||!!pending||!model.boleh_menilai);r.note.disabled=work||!!pending||!model.boleh_menilai;});}
  function draw(){
   view.replaceChildren();descriptions.replaceChildren();rows=[];model.aspek.forEach(a=>descriptions.append(el('p',a.nama+': '+a.pedoman)));
   title.textContent='Evaluasi Panitia · '+model.nama_sesi;info.textContent=model.nama_program+' · '+model.nama_jenjang+' · '+model.peserta.length+' peserta · Halaman '+(page+1)+' dari '+Math.max(1,Math.ceil(model.peserta.length/size));
   const table=el('table'),thead=el('thead'),header=el('tr'),body=el('tbody');['Peserta',...model.aspek.map(a=>a.nama),'Catatan / Penilai'].forEach(t=>header.append(el('th',t)));thead.append(header);
   model.peserta.slice(page*size,(page+1)*size).forEach(p=>{const tr=el('tr'),name=el('td');name.append(el('strong',p.nama),el('p',p.unit));tr.append(name);const inputs=[];model.aspek.forEach(a=>{const td=el('td'),select=el('select');select.setAttribute('aria-label',a.nama+' — '+p.nama);const blank=el('option','Belum dinilai');blank.value='';select.append(blank);for(let n=1;n<=5;n++){const option=el('option',String(n));option.value=String(n);select.append(option);}select.value=p.penilaian?String(p.penilaian.skor[a.id]):'';td.append(select);tr.append(td);inputs.push(select);});const td=el('td'),note=el('textarea');note.maxLength=300;note.setAttribute('aria-label','Catatan Panitia — '+p.nama);note.value=p.penilaian?p.penilaian.catatan:'';td.append(note,el('p',p.penilaian?'Tersimpan · '+p.penilaian.nama_penilai+' · '+new Date(p.penilaian.waktu).toLocaleString('id-ID',{timeZone:'Asia/Jakarta'})+' WIB'+(p.penilaian.versi_sumber!==model.versi_sumber?' · Sumber berubah; periksa kembali.':''):'Belum dinilai'));tr.append(td);body.append(tr);const row={p,inputs,note};row.initial=JSON.stringify(values(row));rows.push(row);});table.append(thead,body);view.append(table);
   if(model.riwayat.length){const history=el('section');history.className='panitia-history';history.append(el('h3','Riwayat evaluasi Panitia'),el('p','Menampilkan '+model.riwayat.length+' dari '+model.jumlah_riwayat+' rekaman sebelumnya.'));model.riwayat.forEach(r=>history.append(el('p',r.nama_peserta+' · '+model.aspek.map(a=>a.nama+': '+r.skor[a.id]).join(' · ')+'\n'+r.catatan+'\nPenilai: '+r.nama_penilai+' · '+r.email_penilai+' · '+new Date(r.waktu).toLocaleString('id-ID',{timeZone:'Asia/Jakarta'})+' WIB')));view.append(history);}
   status.textContent=model.pesan_waktu;controls();
  }
  async function load(){if(work)return;work=true;controls();status.textContent='Memuat evaluasi Panitia…';try{model=await send('muatEvaluasiPanitiaSesi',[sid]);page=Math.min(page,Math.max(0,Math.ceil(model.peserta.length/size)-1));pending=null;rest=[];draw();}catch(e){model=null;rows=[];view.replaceChildren();descriptions.replaceChildren();status.textContent=e.message;}finally{work=false;controls();}}
  open.addEventListener('click',()=>{if(work||!session.value)return;sid=session.value;page=0;model=null;rows=[];pending=null;recapInfo.textContent='';link.hidden=true;modal.showModal();load();});
  reload.addEventListener('click',()=>{if(work)return;if((dirty()||pending)&&!confirm('Muat ulang hasil terbaru dan abaikan isian yang belum terkonfirmasi?'))return;load();});
  for(const [button,delta] of [[prev,-1],[next,1]])button.addEventListener('click',()=>{if(work||pending)return;if(dirty()&&!confirm('Pindah halaman dan abaikan isian yang belum tersimpan?'))return;page+=delta;draw();});
  save.addEventListener('click',async()=>{if(work||!model||!model.boleh_menilai)return;try{if(!pending){const nilai=[];for(const r of rows){const v=values(r);if(JSON.stringify(v)===r.initial&&(!r.p.penilaian||r.p.penilaian.versi_sumber===model.versi_sumber))continue;if(model.aspek.some(a=>!Number.isInteger(v.skor[a.id])||v.skor[a.id]<1||v.skor[a.id]>5))throw Error('Lengkapi tiga aspek untuk '+r.p.nama+'.');nilai.push({id_keikutsertaan:r.p.id_keikutsertaan,versi:r.p.penilaian?r.p.penilaian.versi:'',skor:v.skor,catatan:v.catatan});}if(!nilai.length){status.textContent='Tidak ada perubahan nilai.';return;}progress=0;rest=nilai.slice(10);pending={id_sesi:model.id_sesi,rubrik:model.rubrik,versi_sumber:model.versi_sumber,id_permintaan:crypto.randomUUID().replace(/-/g,'_'),nilai:nilai.slice(0,10)};}work=true;controls();while(pending){status.textContent='Menyimpan evaluasi Panitia… '+progress+' peserta terkonfirmasi.';await send('simpanEvaluasiPanitiaSesi',[pending]);progress+=pending.nilai.length;pending=rest.length?{id_sesi:model.id_sesi,rubrik:model.rubrik,versi_sumber:model.versi_sumber,id_permintaan:crypto.randomUUID().replace(/-/g,'_'),nilai:rest.splice(0,10)}:null;}const count=progress;work=false;await load();if(model)status.textContent=count+' evaluasi Panitia tersimpan. Rekap seluruh program dapat diperbarui oleh Admin.';}catch(e){status.textContent=e.message+(pending?' Simpan Halaman mengulang permintaan yang sama; Muat Ulang memeriksa hasil terbaru.':'');}finally{work=false;controls();}});
  recap.addEventListener('click',async()=>{if(!admin||work)return;if((dirty()||pending)&&!confirm('Perbarui rekap dari data yang sudah tersimpan? Isian saat ini belum termasuk.'))return;work=true;controls();recapInfo.textContent='Memperbarui rekap seluruh program…';try{const r=await send('perbaruiRekapPenilaian',[]);link.href=r.url;link.hidden=false;recapInfo.textContent=r.pesan+' Buka tab Rekap_Evaluasi_Panitia.';}catch(e){recapInfo.textContent=e.message+' Jalankan ulang untuk memeriksa hasil; jangan memakai rekap parsial.';}finally{work=false;controls();}});
  close.addEventListener('click',()=>{if(!work&&(!(dirty()||pending)||confirm('Tutup dan tinggalkan isian yang belum terkonfirmasi?')))modal.close();});modal.addEventListener('cancel',e=>{if(work||(dirty()||pending)&&!confirm('Tutup dan tinggalkan isian yang belum terkonfirmasi?'))e.preventDefault();});session.addEventListener('change',controls);new MutationObserver(controls).observe(session,{childList:true});controls();
 }
 async function kelolaPengajar(){
  const app=document.getElementById('app')||document.querySelector('main'),addSession=document.getElementById('openNewSession'),program=document.getElementById('program');if(!app||!addSession||!program)return;
  const host=el('div');host.className='evaluasi-ui';app.append(host);const panel=el('dialog');panel.id='kelolaPengajarSesi';panel.className='evaluasi-dialog pengajar-dialog';panel.setAttribute('aria-labelledby','pengajarSesiTitle');host.append(panel);
  const open=el('button','Pengajar Sesi');open.id='openPengajarSesi';open.type='button';open.className='btn';open.setAttribute('aria-haspopup','dialog');open.setAttribute('aria-controls',panel.id);addSession.before(open);
  const head=el('div');head.className='evaluasi-head';const title=el('h2','Pengajar Sesi');title.id='pengajarSesiTitle';const close=closeIcon('Tutup pengajar sesi');close.id='closePengajarSesi';head.append(title,close);
  const info=el('p','Tetapkan satu Pengajar Utama dan hingga lima Pendamping.');info.id='pengajarSesiInfo';info.setAttribute('role','status');
  const form=el('form');form.className='pengajar-form';const selectSession=el('select'),selectTeacher=el('select'),submit=el('button','Simpan Pengajar Sesi'),refresh=el('button','Muat Ulang Pengajar');refresh.type='button';selectSession.id='pengajarSesiTarget';selectSession.required=true;selectTeacher.id='pengajarSesiUser';submit.id='savePengajarSesi';submit.className='primary';
  const label=(text,id)=>{const l=el('label',text);l.htmlFor=id;return l;};
  const pickerStyle=el('style');pickerStyle.textContent='.pengajar-pendamping{border:1px solid #d6dfec;border-radius:12px}.pengajar-pendamping summary{padding:10px 12px;cursor:pointer;font-weight:600;min-height:44px}.pengajar-pendamping summary[aria-disabled="true"]{opacity:.55;cursor:default}.pengajar-pendamping-list{max-height:230px;overflow:auto;overscroll-behavior:contain;padding:0 8px 8px}.pengajar-pendamping-list label{display:flex;align-items:center;gap:10px;min-height:42px;padding:6px 4px;cursor:pointer;overflow-wrap:anywhere}.pengajar-pendamping-list label:has(input:disabled){opacity:.55;cursor:default}.pengajar-pendamping-list input[type="checkbox"]{width:18px;height:18px;min-height:18px;padding:0;margin:0;flex:none;accent-color:#203960}';host.append(pickerStyle);
  const picker=el('details');picker.className='pengajar-pendamping';picker.id='pilihPengajarPendamping';
  const summary=el('summary'),list=el('div');list.className='pengajar-pendamping-list';list.setAttribute('role','group');list.setAttribute('aria-label','Pengajar Pendamping');picker.append(summary,list);
  form.append(label('Sesi',selectSession.id),selectSession,label('Pengajar Utama',selectTeacher.id),selectTeacher,picker);
  const reason=el('textarea');reason.id='pengajarAlasan';reason.maxLength=1000;
  const actions=el('div');actions.className='evaluasi-actions';actions.append(refresh,submit);
  form.append(label('Alasan jika jadwal bentrok',reason.id),reason,actions);panel.append(head,info,form);
  const maxPendamping=5,selectedCompanions=new Set();let checkboxes=[];
  let state=null,work=false,request=null;
  function controls(){
   const locked=work||!state?.siap||!selectSession.value;
   open.disabled=work||addSession.disabled;close.disabled=work;refresh.disabled=work;
   selectSession.disabled=work||!state;selectTeacher.disabled=reason.disabled=locked;
   selectTeacher.required=selectedCompanions.size>0;
   submit.disabled=locked;
   summary.setAttribute('aria-disabled',String(locked));summary.tabIndex=locked?-1:0;
   summary.textContent='Pengajar Pendamping · '+selectedCompanions.size+' dari '+maxPendamping+' dipilih';
   for(const {input,id,aktif} of checkboxes){
    const checked=selectedCompanions.has(id);
    input.checked=checked;
    input.disabled=locked||id===selectTeacher.value||(!checked&&(!aktif||selectedCompanions.size>=maxPendamping));
   }
  }
  summary.addEventListener('click',e=>{if(summary.getAttribute('aria-disabled')==='true')e.preventDefault();});
  function options(select,list,placeholder){select.replaceChildren();const blank=el('option',placeholder);blank.value='';select.append(blank);list.forEach(x=>{const o=el('option',x.label);o.value=x.id;select.append(o);});}
  function daftarPilihan(){return state.pengajar.map(p=>({id:p.id,label:p.nama+' · '+p.email,aktif:true}));}
  function update(){
   const old=state?.penugasan.find(a=>a.id_sesi===selectSession.value);
   const assigned=old?.pengajar||(old?.status==='aktif'&&old.id_pengajar?[{id_pengajar:old.id_pengajar,nama_pengajar:old.nama_pengajar,peran:'utama'}]:[]);
   const primary=assigned.find(t=>t.peran==='utama'),choices=daftarPilihan(),active=new Set(choices.map(p=>p.id));
   const inactive=t=>({id:t.id_pengajar,label:t.nama_pengajar+' (akun tidak aktif)',aktif:false});
   options(selectTeacher,primary&&!active.has(primary.id_pengajar)?choices.concat(inactive(primary)):choices,'Tanpa pengajar');
   selectTeacher.value=primary?.id_pengajar||'';
   selectedCompanions.clear();
   for(const t of assigned.filter(t=>t.peran==='pendamping')){
    selectedCompanions.add(t.id_pengajar);
    if(!active.has(t.id_pengajar))choices.push(inactive(t));
   }
   picker.open=false;list.replaceChildren();checkboxes=[];
   for(const choice of choices){
    const item=el('label'),input=el('input');input.type='checkbox';input.value=choice.id;
    item.append(input,el('span',choice.label));list.append(item);
    checkboxes.push({input,id:choice.id,aktif:choice.aktif});
    input.addEventListener('change',()=>{
     if(input.checked)selectedCompanions.add(choice.id);else selectedCompanions.delete(choice.id);
     request=null;controls();
    });
   }
   if(!choices.length)list.append(el('p','Belum ada akun Pengajar aktif.'));
   reason.value='';request=null;controls();
  }
  selectTeacher.addEventListener('change',()=>{
   if(selectedCompanions.delete(selectTeacher.value))info.textContent='Pengajar Utama dikeluarkan dari pilihan pendamping.';
   request=null;controls();
  });
  async function refreshData(){
   if(work)return;work=true;controls();info.textContent='Memuat sesi dan pengajar…';
   const selected=selectSession.value,currentProgram=program.value;
   try{
    state=await send('muatKelolaPengajar',[currentProgram]);
    info.textContent=state.siap?'Pilih sesi dan susun daftar pengajar.':'Pemilik perlu membuka spreadsheet utama → Manajemen Pelatihan → Penyiapan Evaluasi Peserta.';
    const sessions=state.sesi.filter(s=>s.id_program===currentProgram);
    options(selectSession,sessions,'Pilih sesi');
    selectSession.value=sessions.some(s=>s.id===selected)?selected:sessions.length===1?sessions[0].id:'';
    let field=document.getElementById('sessionTeacher');
    if(!field){
     const wrap=el('div');wrap.className='field wide';field=el('select');field.id='sessionTeacher';
     wrap.append(label('Pengajar sesi',field.id),field);document.querySelector('#sessionForm .dialog-fields').append(wrap);
    }
    const draft=field.value;
    options(field,state.siap?daftarPilihan():[],state.siap?'Tetapkan nanti':'Siapkan file penilaian terlebih dahulu');
    if(state.siap&&state.pengajar.some(p=>p.id===draft))field.value=draft;
    field.disabled=!state.siap;update();
   }catch(e){state=null;info.textContent=e.message;}finally{work=false;controls();}
  }
  open.addEventListener('click',()=>{if(work||open.disabled)return;panel.showModal();refreshData();});
  close.addEventListener('click',()=>{if(!work)panel.close();});panel.addEventListener('cancel',e=>{if(work)e.preventDefault();});
  form.addEventListener('input',()=>request=null);selectSession.addEventListener('change',update);refresh.addEventListener('click',refreshData);
  form.addEventListener('submit',async e=>{
   e.preventDefault();if(submit.disabled)return;
   const old=state.penugasan.find(a=>a.id_sesi===selectSession.value);
   if(!request){
    const pengajar=[...selectedCompanions].map(id=>({id_pengajar:id,peran:'pendamping'}));
    if(selectTeacher.value)pengajar.unshift({id_pengajar:selectTeacher.value,peran:'utama'});
    request={id_sesi:selectSession.value,pengajar,alasan:reason.value.trim(),versi:old?.versi||'',id_permintaan:crypto.randomUUID().replace(/-/g,'_')};
   }
   work=true;controls();info.textContent='Menyimpan pengajar sesi…';
   try{
    const r=await send('tetapkanPengajarSesi',[request]);
    if(!r.sukses){info.textContent=r.pesan;reason.disabled=false;reason.focus();return;}
    if(r.penugasan?.id_sesi===request.id_sesi){
     state.penugasan=state.penugasan.filter(a=>a.id_sesi!==r.penugasan.id_sesi);
     state.penugasan.push(r.penugasan);update();
    }else{request=null;work=false;await refreshData();}
    info.textContent=r.pesan;
   }catch(e){info.textContent=e.message;}finally{work=false;controls();}
  });
  new MutationObserver(controls).observe(addSession,{attributes:true,attributeFilter:['disabled']});program.addEventListener('change',controls);controls();
 }
}
`};

/** Derived, owner/Admin-only spreadsheet views. Operational sheets and journals stay authoritative. */
function kunciRekapEvaluasi_(){return 'REKAP_EVALUASI|'+databaseAkses_().getId();}
function konfigurasiRekapEvaluasi_(){const raw=PropertiesService.getScriptProperties().getProperty(kunciRekapEvaluasi_());return raw?JSON.parse(raw):null;}
function skemaRekapEvaluasi_(){
 const identitas=['ID Program','Program','ID Jenjang','Jenjang','ID Sesi','Sesi','Tanggal Sesi','ID Keikutsertaan','ID Peserta','Nama Peserta','NIP','Unit Saat Pelatihan','Status Keikutsertaan','ID Pengajar','Pengajar'];
 const aspek=aspekEvaluasi_().map(a=>a.nama);
 return {
  Rekap_Evaluasi_Panitia:identitas.slice(0,13).concat(aspekPanitia_().map(a=>a.nama),['Catatan Panitia','Nama Penilai','Email Penilai','Peran Penilai','Waktu Penilaian','Status Evaluasi','Status Rekaman','Status Sumber','ID Versi Nilai']),
  Rekap_Evaluasi_Pengajar:['ID Program','Program','ID Jenjang','Jenjang','ID Sesi','Sesi','Tanggal Sesi','ID Pengajar','Pengajar',...aspekPengajarAdmin_().map(a=>a.nama),'Catatan Admin','Nama Penilai','Email Penilai','Waktu Penilaian','Status Evaluasi','Status Rekaman','Status Sumber','ID Versi Nilai'],
  Rekap_Evaluasi_Peserta:identitas.concat(aspek,['Catatan Pengajar','Waktu Penilaian','Status Rekaman','Status Sumber','ID Versi Nilai']),
  Catatan_Sikap_Perilaku:['ID Catatan'].concat(identitas.slice(0,13),['Cakupan','ID Indikator','Kode Indikator','Indikator','Jenis','Waktu Kejadian','Keterangan','Sumber Catatan','Status Validasi','Poin Diusulkan','Poin Disahkan','Durasi Kejadian Menit','ID Tugas','Mulai Izin','Selesai Izin','Status Pengurangan JP','Bukti Pendukung','Alasan Validasi','Divalidasi Oleh','Waktu Validasi','Status Relasi']),
  Rekap_Penilaian_Terpadu:identitas.concat(aspek,['Status Evaluasi','Status Sumber','Catatan Pengajar','Waktu Penilaian','Catatan Sesi Total','Sesi Disetujui','Sesi Belum Divalidasi','Sesi Ditolak','Sesi Status Lain','Positif Sesi Disetujui','Negatif Sesi Disetujui','Izin Sesi Disetujui','Catatan Program Total','Program Disetujui','Program Belum Divalidasi','Program Ditolak','Program Status Lain','ID Catatan Sesi','ID Catatan Program']),
  Rekap_Nilai_Akhir:['ID Program','Program','ID Jenjang','ID Keikutsertaan','Nama Peserta','Unit Saat Pelatihan','Bobot Pengajar Persen','Bobot Panitia Persen','Nilai Pengajar 100','Nilai Panitia 100','Nilai Akhir','Status Nilai Akhir','Sesi Dinilai Pengajar','Sesi Dinilai Panitia','Sesi Wajib Dinilai','Sesi Tidak Dinilai','Presensi Perlu Diperiksa','Versi Bobot','Keterangan'],
  Status_Rekap_Penilaian:['Informasi','Nilai']
 };
}
function milikRekapEvaluasi_(sheet,cfg){return !!sheet&&!!cfg&&cfg.book===konfigurasiEvaluasi_().id&&cfg.tabs&&cfg.tabs[sheet.getName()]===sheet.getSheetId();}
function bacaSumberRekapEvaluasi_(){
 const specs={Program:['id_program','nama_program'],Jenjang:['id_jenjang','id_program','nama_jenjang'],Sesi:['id_sesi','id_program','id_jenjang','nama_sesi'],Keikutsertaan:['id_keikutsertaan','id_program','id_jenjang','id_peserta','status_keikutsertaan'],Peserta:['id_peserta','nama_pegawai','nip'],Indikator_Perilaku:['id_indikator','kode_indikator','jenis_indikator'],Catatan_Perilaku:['id_catatan','id_keikutsertaan','id_sesi','id_indikator','cakupan_kejadian','status_validasi']},d={};
 Object.keys(specs).forEach(n=>{d[n]=tabelIndex_(n,specs[n]).records;if(d[n].length>10000)throw Error('Rekap dibatasi 10.000 baris sumber per tabel.');});
 d.penugasan=tabelEvaluasi_('Pengajar_Sesi').records;d.evaluasi=tabelEvaluasi_('Evaluasi_Peserta').records;d.evaluasi_pengajar=jurnalPengajarAdmin_(false).records;d.evaluasi_panitia=jurnalPanitia_(false).records;return lengkapiSumberNilaiAkhir_(d,databaseAkses_().getSpreadsheetTimeZone());
}
function versiSumberRekapEvaluasi_(d){return hashAkses_(serialAkses_(d));}
function bangunRekapEvaluasi_(d,zona){
 const text=teksAkses_,norm=v=>text(v).toLowerCase(),warnings=[];
 const warn=t=>{if(warnings.length<50)warnings.push(t);};
 function index(rows,key,name){const m=new Map();rows.forEach(r=>{const id=text(r[key]);if(!id||m.has(id))throw Error('ID kosong/duplikat pada '+name+'.');m.set(id,r);});return m;}
 const programs=index(d.Program,'id_program','Program'),levels=index(d.Jenjang,'id_jenjang','Jenjang'),sessions=index(d.Sesi,'id_sesi','Sesi'),members=index(d.Keikutsertaan,'id_keikutsertaan','Keikutsertaan'),people=index(d.Peserta,'id_peserta','Peserta'),indicators=index(d.Indikator_Perilaku,'id_indikator','Indikator');index(d.Catatan_Perilaku,'id_catatan','Catatan_Perilaku');
 const assignments=petaPengajarSesi_(d.penugasan),grades=petaNilaiEvaluasi_(d.evaluasi),byLevel=new Map(),notesSesi=new Map(),notesProgram=new Map(),versions=new Map();
 if(grades.size>10000)throw Error('Rekap dibatasi 10.000 hasil penilaian terbaru.');
 const fmt=(v,dateOnly=false)=>v instanceof Date?Utilities.formatDate(v,zona,dateOnly?'yyyy-MM-dd':'yyyy-MM-dd HH:mm:ss'):text(v);
 levels.forEach(j=>{if(!programs.has(text(j.id_program)))throw Error('Jenjang kehilangan program. Periksa Data terlebih dahulu.');});
 sessions.forEach(s=>{const j=levels.get(text(s.id_jenjang));if(!j||text(j.id_program)!==text(s.id_program))throw Error('Relasi sesi/Program/Jenjang tidak sesuai.');});
 members.forEach(k=>{const j=levels.get(text(k.id_jenjang));if(!j||text(j.id_program)!==text(k.id_program)||!people.has(text(k.id_peserta)))throw Error('Relasi keikutsertaan/Program/Jenjang/Peserta tidak sesuai.');const key=text(k.id_jenjang);if(!byLevel.has(key))byLevel.set(key,[]);byLevel.get(key).push(k);});
 function roster(s){return (byLevel.get(text(s.id_jenjang))||[]).filter(k=>norm(k.status_keikutsertaan)==='terdaftar');}
 function assignment(s){const a=assignments.get(text(s.id_sesi));return a&&a.status==='aktif'&&a.id_program===text(s.id_program)&&a.id_jenjang===text(s.id_jenjang)?a:null;}
 function version(s){const sid=text(s.id_sesi);if(!versions.has(sid)){const a=assignments.get(sid),ks=roster(s),ps=ks.map(k=>{const p=people.get(text(k.id_peserta));return {id_keikutsertaan:text(k.id_keikutsertaan),id_peserta:text(k.id_peserta),nama:text(p.nama_pegawai),unit:text(k.unit_kerja_saat_pelatihan)};});versions.set(sid,hashAkses_(serialAkses_([sesiSumberEvaluasi_(s),a,ks,ps])));}return versions.get(sid);}
 function identitas(s,k,p,a,snap){snap=snap||{};const pid=text(s?s.id_program:snap.id_program),jid=text(s?s.id_jenjang:snap.id_jenjang),pr=programs.get(pid),j=levels.get(jid);if(p&&p.nip&&(typeof p.nip!=='string'||!/^\d{18}$/.test(p.nip)))warn('NIP sumber perlu diperiksa: '+text(p.id_peserta));return [pid,pr?text(pr.nama_program):'(program tidak tersedia)',jid,j?text(j.nama_jenjang):'(Jenjang tidak tersedia)',text(s?s.id_sesi:snap.id_sesi),text(s?s.nama_sesi:snap.nama_sesi),s?fmt(s.tanggal_sesi,true):'',text(k?k.id_keikutsertaan:snap.id_keikutsertaan),text(p?p.id_peserta:snap.id_peserta),text(p?p.nama_pegawai:snap.nama_peserta),p?text(p.nip):'',k?text(k.unit_kerja_saat_pelatihan):'',k?text(k.status_keikutsertaan):'sumber tidak tersedia',a?text(a.id_pengajar):'',a?text(a.nama_pengajar):'Belum ditetapkan'];}
 const noteRows=d.Catatan_Perilaku.map(n=>{
  const k=members.get(text(n.id_keikutsertaan)),s=sessions.get(text(n.id_sesi)),p=k&&people.get(text(k.id_peserta)),i=indicators.get(text(n.id_indikator)),scope=norm(n.cakupan_kejadian),issues=[];
  if(!k)issues.push('keikutsertaan tidak tersedia');if(!i)issues.push('indikator tidak tersedia');
  if(scope==='sesi'){if(!s||!k||!sesuaiJenjang_(s,k))issues.push('relasi sesi/Jenjang tidak sesuai');}
  else if(scope!=='program'||text(n.id_sesi))issues.push('cakupan tidak sesuai');
  const ok=!issues.length,identity=identitas(s||(k?{id_program:k.id_program,id_jenjang:k.id_jenjang}:null),k,p,null,n),status=norm(n.status_validasi)||'belum_divalidasi';
  if(!ok)warn('Catatan '+text(n.id_catatan)+': '+issues.join(', '));
  if(ok){const map=scope==='sesi'?notesSesi:notesProgram,key=scope==='sesi'?JSON.stringify([text(s.id_sesi),text(k.id_keikutsertaan)]):text(k.id_keikutsertaan);if(!map.has(key))map.set(key,[]);map.get(key).push({id:text(n.id_catatan),status,jenis:text(i.kode_indikator)==='IZIN_SESI'?'izin':norm(i.jenis_indikator)});}
  return [text(n.id_catatan)].concat(identity.slice(0,13),[scope,text(n.id_indikator),i?text(i.kode_indikator):'',i?text(i.definisi_indikator):'',i?text(i.jenis_indikator):'',fmt(n.waktu_kejadian),text(n.keterangan),text(n.sumber_catatan),status,n.poin_diusulkan==null?'':n.poin_diusulkan,n.poin_disahkan==null?'':n.poin_disahkan,n.durasi_kejadian_menit==null?'':n.durasi_kejadian_menit,text(n.id_tugas),fmt(n.waktu_mulai_izin),fmt(n.waktu_selesai_izin),text(n.status_pengurangan_jp),text(n.bukti_pendukung),text(n.alasan_validasi),text(n.divalidasi_oleh),fmt(n.divalidasi_pada),ok?'sesuai':issues.join('; ')]);
 });
 const aspek=aspekEvaluasi_().map(a=>a.id),gradeRows=[...grades.values()].map(g=>{
  const s=sessions.get(g.id_sesi),k=members.get(g.id_keikutsertaan),p=people.get(g.id_peserta),valid=s&&k&&p&&text(k.id_peserta)===g.id_peserta&&text(s.id_program)===g.id_program&&text(s.id_jenjang)===g.id_jenjang&&sesuaiJenjang_(s,k),a=s&&assignment(s),current=valid&&a&&a.id_pengajar===g.id_pengajar&&norm(k.status_keikutsertaan)==='terdaftar';
  const state=!valid?'sumber tidak tersedia':current?'terkini':norm(k.status_keikutsertaan)!=='terdaftar'?'riwayat peserta nonaktif':'riwayat pengajar';
  return identitas(valid?s:null,valid?k:null,valid?p:null,{id_pengajar:g.id_pengajar,nama_pengajar:g.nama_pengajar},g).concat(aspek.map(a=>g.skor[a]),[text(g.catatan),fmt(new Date(g.waktu)),state,current?(g.versi_sumber===version(s)?'sesuai':'berubah; periksa kembali'):'riwayat',g.versi]);
 });
 function counts(list){return [list.length,list.filter(n=>n.status==='disetujui').length,list.filter(n=>n.status==='belum_divalidasi').length,list.filter(n=>n.status==='ditolak').length,list.filter(n=>!['disetujui','belum_divalidasi','ditolak'].includes(n.status)).length];}
 const integrated=[];
 sessions.forEach(s=>{const a=assignment(s);roster(s).forEach(k=>{
  const p=people.get(text(k.id_peserta)),g=a?grades.get(kunciNilaiEvaluasi_(a.id_pengajar,text(s.id_sesi),text(k.id_keikutsertaan))):null;
  if(g&&(g.id_peserta!==text(k.id_peserta)||g.id_program!==text(s.id_program)||g.id_jenjang!==text(s.id_jenjang)))throw Error('Relasi nilai evaluasi berubah. Periksa jurnal sebelum memperbarui rekap.');
  const ns=notesSesi.get(JSON.stringify([text(s.id_sesi),text(k.id_keikutsertaan)]))||[],np=notesProgram.get(text(k.id_keikutsertaan))||[];
  integrated.push(identitas(s,k,p,a).concat(aspek.map(key=>g?g.skor[key]:''),[g?'Sudah dinilai':'Belum dinilai',g?(g.versi_sumber===version(s)?'sesuai':'berubah; periksa kembali'):'',g?text(g.catatan):'',g?fmt(new Date(g.waktu)):''],counts(ns),['positif','negatif','izin'].map(j=>ns.filter(n=>n.status==='disetujui'&&n.jenis===j).length),counts(np),[ns.map(n=>n.id).join('\n'),np.map(n=>n.id).join('\n')]));
  if(integrated.length>5000)throw Error('Rekap terpadu dibatasi 5.000 pasangan peserta–sesi.');
 });});
 const rows={Rekap_Nilai_Akhir:barisRekapNilaiAkhir_(d,zona),Rekap_Evaluasi_Panitia:barisRekapPanitia_(d,zona),Rekap_Evaluasi_Pengajar:barisRekapPengajarAdmin_(d,zona),Rekap_Evaluasi_Peserta:gradeRows,Catatan_Sikap_Perilaku:noteRows,Rekap_Penilaian_Terpadu:integrated},schemas=skemaRekapEvaluasi_();let cells=0,characters=0;
 Object.keys(rows).forEach(n=>{if(rows[n].length>10000)throw Error('Rekap dibatasi 10.000 baris per tab.');rows[n].forEach(r=>{if(r.length!==schemas[n].length)throw Error('Kolom rekap tidak sesuai.');r.forEach(v=>{if(typeof v==='string')characters+=v.length;if(typeof v==='string'&&v.length>45000)throw Error('Isi sel rekap terlalu panjang.');});});cells+=(rows[n].length+1)*schemas[n].length;});
 if(characters>5000000)throw Error('Rekap dibatasi 5 juta karakter keluaran.');
 if(cells>350000)throw Error('Rekap dibatasi 350.000 sel keluaran.');return {rows,warnings};
}
function pastikanSumberRekapSiap_(){pastikanTidakAdaHapusTertunda_();if(kelompokAuditTransaksiHapus_().groups.length)throw Error('Ada transaksi operasional belum selesai. Pulihkan transaksi sebelum memperbarui rekap.');}
function muatStatusRekapPenilaian_(){
 adminEvaluasi_();const cfg=konfigurasiRekapEvaluasi_(),book=bukuEvaluasi_();let status=cfg&&cfg.status||'BELUM_DIBUAT';
 if(status==='SIAP'&&cfg.sumber!==versiSumberRekapEvaluasi_(bacaSumberRekapEvaluasi_()))status='USANG';
 return {sukses:true,status,waktu:cfg&&cfg.waktu||'',jumlah:cfg&&cfg.jumlah||{},url:'https://docs.google.com/spreadsheets/d/'+book.getId()+'/edit',pesan:status==='USANG'?'Sumber berubah. Perbarui rekap untuk melihat data terbaru.':status==='SIAP'?'Snapshot terakhir selesai. Rekap diperbarui melalui tombol, bukan otomatis.':status==='BELUM_DIBUAT'?'Rekap belum dibuat.':'Pembaruan belum selesai. Jalankan Perbarui Rekap Spreadsheet lagi.'};
}
function perbaruiRekapPenilaianSpreadsheet(){wajibPemilikAsliAkses_();return perbaruiRekapPenilaian_();}
function muatStatusRekapPenilaianSpreadsheet(){wajibPemilikAsliAkses_();return muatStatusRekapPenilaian_();}
function bukaRekapPenilaian(){wajibPemilikAsliAkses_();SpreadsheetApp.getUi().showModalDialog(HtmlService.createHtmlOutput(halamanPenyiapanEvaluasi_()).setWidth(760).setHeight(720),'Rekap Penilaian Terpadu');}
function perbaruiRekapPenilaian_(){
 const actor=adminEvaluasi_(),lock=LockService.getScriptLock();lock.waitLock(30000);let cfg=null,book=null,started=false;
 function saveState(){PropertiesService.getScriptProperties().setProperty(kunciRekapEvaluasi_(),JSON.stringify(cfg));}
 try{
  pastikanSumberRekapSiap_();book=bukuEvaluasi_();const source=bacaSumberRekapEvaluasi_(),version=versiSumberRekapEvaluasi_(source),zona=databaseAkses_().getSpreadsheetTimeZone(),result=bangunRekapEvaluasi_(source,zona),schemas=skemaRekapEvaluasi_(),previous=konfigurasiRekapEvaluasi_();
  cfg=previous||{schema:1,book:book.getId(),tabs:{}};if(cfg.schema!==1||cfg.book!==book.getId())throw Error('Konfigurasi tab rekap berbeda dari file penilaian.');
  Object.keys(schemas).forEach(n=>{const sheet=book.getSheetByName(n);if(sheet&&!milikRekapEvaluasi_(sheet,cfg)&&(cfg.tabs[n]||sheet.getDataRange().getValues().some(r=>r.some(v=>v!==''&&v!=null))||sheet.getDataRange().getFormulas().some(r=>r.some(Boolean))))throw Error('Tab '+n+' sudah ada dan bukan hasil rekap aplikasi. Ubah nama tab tersebut terlebih dahulu.');});
  cfg=Object.assign({},cfg,{tabs:Object.assign({},cfg.tabs),status:'MENYIAPKAN',waktu:new Date().toISOString(),sumber:version,oleh:actor,generasi:Utilities.getUuid(),jumlah:Object.fromEntries(Object.keys(result.rows).map(n=>[n,result.rows[n].length])),peringatan:result.warnings});saveState();started=true;
  Object.keys(schemas).forEach(n=>{let sheet=book.getSheetByName(n);if(!sheet)sheet=book.insertSheet(n);if(!cfg.tabs[n]){cfg.tabs[n]=sheet.getSheetId();saveState();}});
  function statusRows(state,message){return [['Status Snapshot',state],['Waktu Snapshot',Utilities.formatDate(new Date(cfg.waktu),zona,'yyyy-MM-dd HH:mm:ss')],['Zona Waktu',zona],['Diperbarui Oleh',actor],['ID Generasi',cfg.generasi],['Versi Sumber',version],['Cakupan','Seluruh program; rekap terpadu hanya keikutsertaan berstatus terdaftar'],['Pembaruan','Manual melalui Perbarui Rekap Spreadsheet; periksa waktu snapshot sebelum memakai data'],['Aturan','Enam aspek Pengajar terhadap peserta, tiga aspek Panitia terhadap peserta dan lima aspek Admin terhadap Pengajar tetap terpisah. Nilai akhir peserta mengikuti bobot per program (bawaan Pengajar 60% + Panitia 40%); JP dan catatan perilaku terpisah. Sesi tidak dihadiri dikeluarkan, nilai belum diisi tetap kosong.'],['Catatan Program','Kolom catatan program diulang sebagai konteks pada setiap sesi. Jangan dijumlah lintas sesi.'],['Riwayat','Nilai lama/sumber yang dihapus tetap ada di Rekap_Evaluasi_Peserta, Rekap_Evaluasi_Panitia dan Rekap_Evaluasi_Pengajar.'],['Keterangan',message],...Object.entries(cfg.jumlah),...result.warnings.map(t=>['Peringatan',t])];}
  function write(n,rows){
   const sheet=book.getSheetByName(n),matrix=[schemas[n],...rows],width=schemas[n].length;
   if(!milikRekapEvaluasi_(sheet,cfg))throw Error('Identitas tab rekap berubah.');
   if(sheet.getMaxRows()<matrix.length)sheet.insertRowsAfter(sheet.getMaxRows(),matrix.length-sheet.getMaxRows());if(sheet.getMaxColumns()<width)sheet.insertColumnsAfter(sheet.getMaxColumns(),width-sheet.getMaxColumns());
   const filter=sheet.getFilter();if(filter)filter.remove();sheet.clearContents();
   for(let start=0;start<matrix.length;start+=500){const batch=matrix.slice(start,start+500).map(r=>r.map(v=>typeof v==='string'?"'"+v:v));sheet.getRange(start+1,1,batch.length,width).setNumberFormat('@').setValues(batch);}
   SpreadsheetApp.flush();const got=sheet.getDataRange().getValues(),formulas=sheet.getDataRange().getFormulas();
   if(got.length!==matrix.length||got.some((r,i)=>r.length!==width||r.some((v,j)=>v!==matrix[i][j]&&v!=="'"+matrix[i][j]))||formulas.some(r=>r.some(Boolean)))throw Error('Verifikasi tab '+n+' gagal. Jalankan pembaruan lagi.');
   sheet.setFrozenRows(1);sheet.setFrozenColumns(n==='Status_Rekap_Penilaian'?1:4);sheet.getRange(1,1,1,width).setBackground('#203960').setFontColor('#ffffff').setFontWeight('bold');sheet.getRange(1,1,matrix.length,width).setVerticalAlignment('top').setWrap(true);sheet.setColumnWidths(1,width,150);schemas[n].forEach((name,i)=>{if(/Keterangan|Catatan Pengajar|Nama Peserta|Status Relasi|Nilai/.test(name))sheet.setColumnWidth(i+1,260);});if(matrix.length>1)sheet.getRange(1,1,matrix.length,width).createFilter();
  }
  write('Status_Rekap_Penilaian',statusRows('MENYIAPKAN','Jangan gunakan tab rekap sampai pembaruan selesai.'));
  Object.keys(result.rows).forEach(n=>write(n,result.rows[n]));pastikanSumberRekapSiap_();
  if(version!==versiSumberRekapEvaluasi_(bacaSumberRekapEvaluasi_()))throw Error('Sumber berubah selama pembaruan. Jalankan pembaruan lagi.');
  write('Status_Rekap_Penilaian',statusRows('SELESAI','Snapshot selesai. Tab ini hasil rekap; jangan diedit sebagai sumber.'));cfg.status='SIAP';saveState();
  return {sukses:true,status:'SIAP',waktu:cfg.waktu,jumlah:cfg.jumlah,peringatan:result.warnings,url:'https://docs.google.com/spreadsheets/d/'+book.getId()+'/edit',pesan:'Rekap seluruh program selesai diperbarui pada spreadsheet penilaian.'};
 }catch(e){if(started){cfg.status='GAGAL';try{saveState();const sheet=book.getSheetByName('Status_Rekap_Penilaian');if(milikRekapEvaluasi_(sheet,cfg))sheet.getRange(2,1,1,2).setValues([['Status Snapshot','GAGAL — jalankan Perbarui Rekap Spreadsheet lagi; jangan gunakan hasil parsial']]);}catch(ignored){}}throw e;}finally{lock.releaseLock();}
}

/** Admin -> Pengajar. Five agreed aspects, per session, no aggregate grade. */
function aspekPengajarAdmin_(){return [{id:'penguasaan_materi',nama:'Penguasaan materi'},{id:'kejelasan_penyampaian',nama:'Kejelasan penyampaian'},{id:'metode_media',nama:'Penggunaan metode dan media pembelajaran'},{id:'interaksi_respons',nama:'Interaksi serta respons terhadap peserta'},{id:'kedisiplinan_waktu',nama:'Kedisiplinan waktu'}];}
function jurnalPengajarAdmin_(create){
 const book=bukuEvaluasi_();let sheet=book.getSheetByName('Evaluasi_Pengajar');
 if(!sheet&&!create)return {sheet:null,records:[]};
 if(!sheet)sheet=book.insertSheet('Evaluasi_Pengajar');
 if(!sheet.getDataRange().getValues().some(r=>r.some(v=>v!==''&&v!=null))&&!sheet.getDataRange().getFormulas().some(r=>r.some(Boolean))){if(!create)return {sheet,records:[]};sheet.getRange(1,1,1,skemaEvaluasi_().length).setValues([skemaEvaluasi_()]);SpreadsheetApp.flush();}
 return tabelEvaluasi_('Evaluasi_Pengajar',book);
}
function wajibAdminPengajar_(){if(!konteksSesiPanitia_||konteksSesiPanitia_.peran!=='admin_pelatihan')throw Error('AKSES_DITOLAK: Penilaian Pengajar hanya tersedia bagi Admin Pelatihan.');}
function kunciPengajarAdmin_(sid,uid){return JSON.stringify([sid,uid]);}
function versiPengajarAdmin_(s,a,p,j){return hashAkses_(serialAkses_([sesiSumberEvaluasi_(s),a,p,j]));}
function petaPengajarAdmin_(records){
 const map=new Map();(records||jurnalPengajarAdmin_(false).records).forEach(e=>{
  const a=e.data.after;if(!a||a.rubrik!=='pengajar-sesi-v1'||a.id_sesi!==e.id_sesi||!a.id_pengajar||!a.id_program||!a.id_jenjang||!a.id_penilai||!a.email_penilai||!a.skor||Object.keys(a.skor).length!==5||aspekPengajarAdmin_().some(k=>!Number.isInteger(a.skor[k.id])||a.skor[k.id]<1||a.skor[k.id]>5))throw Error('Relasi/rubrik/skor jurnal Pengajar tidak valid.');
  map.set(kunciPengajarAdmin_(a.id_sesi,a.id_pengajar),Object.assign({},a,{versi:e.id_event,waktu:e.waktu instanceof Date?e.waktu.toISOString():teksAkses_(e.waktu)}));
 });return map;
}
function konteksPengajarAdmin_(id){
 const s=wajibSesiTargetAkses_(id),p=barisTargetAkses_('Program','id_program',s.id_program),j=barisTargetAkses_('Jenjang','id_jenjang',s.id_jenjang),raw=petaPengajarSesi_().get(teksAkses_(s.id_sesi));
 if(teksAkses_(j.id_program)!==teksAkses_(s.id_program))throw Error('Relasi sesi/Program/Jenjang tidak sesuai.');
 const a=raw&&raw.status==='aktif'&&raw.id_pengajar&&raw.id_program===teksAkses_(s.id_program)&&raw.id_jenjang===teksAkses_(s.id_jenjang)?raw:null;
 return {s,p,j,a,versi:versiPengajarAdmin_(s,a,p,j)};
}
function muatEvaluasiPengajarSesi_(id){
 wajibAdminPengajar_();const lock=LockService.getScriptLock();lock.waitLock(30000);
 try{
  periksaUlangSesiPanitia_();const c=konteksPengajarAdmin_(id),events=jurnalPengajarAdmin_(false).records,map=petaPengajarAdmin_(events),uid=c.a?c.a.id_pengajar:'',current=uid?map.get(kunciPengajarAdmin_(teksAkses_(c.s.id_sesi),uid))||null:null;
  const history=events.filter(e=>e.id_sesi===teksAkses_(c.s.id_sesi)&&(!current||e.id_event!==current.versi)).map(e=>Object.assign({},e.data.after,{versi:e.id_event,waktu:e.waktu instanceof Date?e.waktu.toISOString():teksAkses_(e.waktu)})).reverse();
  return {sukses:true,id_sesi:teksAkses_(c.s.id_sesi),nama_sesi:teksAkses_(c.s.nama_sesi),nama_program:teksAkses_(c.p.nama_program),nama_jenjang:teksAkses_(c.j.nama_jenjang),id_pengajar:uid,nama_pengajar:c.a?teksAkses_(c.a.nama_pengajar):'Belum ditetapkan',versi_sumber:c.versi,rubrik:'pengajar-sesi-v1',aspek:aspekPengajarAdmin_(),penilaian:current,boleh_menilai:!!c.a,riwayat:history.slice(0,50),jumlah_riwayat:history.length};
 }finally{lock.releaseLock();}
}
function simpanEvaluasiPengajarSesi_(d){
 wajibAdminPengajar_();d=d||{};const request=permintaanEvaluasi_(d.id_permintaan),lock=LockService.getScriptLock();lock.waitLock(30000);
 try{
  pastikanSumberRekapSiap_();const c=konteksPengajarAdmin_(d.id_sesi),aspek=aspekPengajarAdmin_();
  wajibSesiOperasionalT5_(c.s);
  if(!c.a||teksAkses_(d.id_pengajar)!==c.a.id_pengajar)throw Error('Penugasan Pengajar berubah atau belum tersedia. Muat ulang sebelum menilai.');
  if(d.rubrik!=='pengajar-sesi-v1'||!d.skor||Object.keys(d.skor).length!==5||aspek.some(a=>!Number.isInteger(d.skor[a.id])||d.skor[a.id]<1||d.skor[a.id]>5))throw Error('Lengkapi lima aspek dengan angka bulat 1–5.');
  const catatan=teksAkses_(d.catatan);if(catatan.length>2000)throw Error('Catatan evaluasi maksimal 2.000 karakter.');
  const input={id_sesi:teksAkses_(c.s.id_sesi),id_pengajar:c.a.id_pengajar,rubrik:'pengajar-sesi-v1',versi_sumber:teksAkses_(d.versi_sumber),versi:teksAkses_(d.versi),skor:Object.fromEntries(aspek.map(a=>[a.id,d.skor[a.id]])),catatan},signature=hashAkses_(serialAkses_([konteksSesiPanitia_.id,input])),table=jurnalPengajarAdmin_(false),retry=table.records.find(e=>e.id_permintaan===request);
  if(retry){if(retry.signature!==signature)throw Error('ID permintaan digunakan untuk penilaian Pengajar berbeda.');return {sukses:true,pesan:'Penilaian Pengajar sebelumnya sudah tersimpan.'};}
  if(input.versi_sumber!==c.versi)throw Error('Sesi atau penugasan berubah. Muat ulang dan periksa kembali penilaian.');
  const old=petaPengajarAdmin_(table.records).get(kunciPengajarAdmin_(input.id_sesi,input.id_pengajar));if((old&&old.versi||'')!==input.versi)throw Error('Penilaian diubah Admin lain. Muat ulang sebelum menyimpan.');
  const z=databaseAkses_().getSpreadsheetTimeZone(),after={id_program:teksAkses_(c.s.id_program),nama_program:teksAkses_(c.p.nama_program),id_jenjang:teksAkses_(c.s.id_jenjang),nama_jenjang:teksAkses_(c.j.nama_jenjang),id_sesi:input.id_sesi,nama_sesi:teksAkses_(c.s.nama_sesi),tanggal_sesi:c.s.tanggal_sesi instanceof Date?Utilities.formatDate(c.s.tanggal_sesi,z,'yyyy-MM-dd'):teksAkses_(c.s.tanggal_sesi),id_pengajar:input.id_pengajar,nama_pengajar:teksAkses_(c.a.nama_pengajar),rubrik:input.rubrik,skor:input.skor,catatan:input.catatan,versi_sumber:c.versi,id_penilai:konteksSesiPanitia_.id,nama_penilai:konteksSesiPanitia_.nama,email_penilai:konteksSesiPanitia_.email};
  jurnalPengajarAdmin_(true);tulisEvaluasi_('Evaluasi_Pengajar',request,signature,{schema:1,id_sesi:input.id_sesi,before:old||null,after});
  return {sukses:true,pesan:'Penilaian Pengajar tersimpan. Perbarui Rekap Spreadsheet untuk menampilkan hasil terbaru.'};
 }finally{lock.releaseLock();}
}
function barisRekapPengajarAdmin_(d,zona){
 const t=teksAkses_,programs=new Map(d.Program.map(p=>[t(p.id_program),p])),levels=new Map(d.Jenjang.map(j=>[t(j.id_jenjang),j])),sessions=new Map(d.Sesi.map(s=>[t(s.id_sesi),s])),assignments=petaPengajarSesi_(d.penugasan),grades=petaPengajarAdmin_(d.evaluasi_pengajar||[]),used=new Set(),rows=[];
 if(grades.size>10000)throw Error('Rekap dibatasi 10.000 penilaian Pengajar terbaru.');
 function row(s,a,g,state){const p=s?programs.get(t(s.id_program)):null,j=s?levels.get(t(s.id_jenjang)):null,version=s&&a?versiPengajarAdmin_(s,a,p,j):'',date=s?s.tanggal_sesi:null;return [s?t(s.id_program):g.id_program,p?t(p.nama_program):g?g.nama_program:'',s?t(s.id_jenjang):g.id_jenjang,j?t(j.nama_jenjang):g?g.nama_jenjang:'',s?t(s.id_sesi):g.id_sesi,s?t(s.nama_sesi):g.nama_sesi,date instanceof Date?Utilities.formatDate(date,zona,'yyyy-MM-dd'):date?t(date):g?g.tanggal_sesi:'',a?t(a.id_pengajar):g?g.id_pengajar:'',a?t(a.nama_pengajar):g?g.nama_pengajar:'Belum ditetapkan',...aspekPengajarAdmin_().map(k=>g?g.skor[k.id]:''),g?t(g.catatan):'',g?t(g.nama_penilai):'',g?t(g.email_penilai):'',g?Utilities.formatDate(new Date(g.waktu),zona,'yyyy-MM-dd HH:mm:ss'):'',g?'Sudah dinilai':a?'Belum dinilai':'Belum ada Pengajar',state,g&&s&&a?(g.versi_sumber===version?'sesuai':'berubah; periksa kembali'):g?'riwayat':'',g?g.versi:''];}
 sessions.forEach(s=>{const raw=assignments.get(t(s.id_sesi)),a=raw&&raw.status==='aktif'&&raw.id_program===t(s.id_program)&&raw.id_jenjang===t(s.id_jenjang)?raw:null,key=a?kunciPengajarAdmin_(t(s.id_sesi),a.id_pengajar):'',g=key?grades.get(key):null;if(g&&(g.id_program!==t(s.id_program)||g.id_jenjang!==t(s.id_jenjang)))throw Error('Relasi nilai Pengajar tidak sesuai sumber sesi.');if(g)used.add(key);rows.push(row(s,a,g,'terkini'));});
 grades.forEach((g,key)=>{if(!used.has(key)){const s=sessions.get(g.id_sesi),valid=s&&t(s.id_program)===g.id_program&&t(s.id_jenjang)===g.id_jenjang;rows.push(row(valid?s:null,null,g,valid?'riwayat pengajar':'sumber tidak tersedia'));}});return rows;
}

/** Admin/Petugas -> Peserta: one shared assessment per participant/session, three aspects. */
function aspekPanitia_(){return [{id:'kedisiplinan',nama:'Kedisiplinan peserta',pedoman:'Ketepatan waktu, kepatuhan tata tertib dan konsistensi mengikuti kegiatan.'},{id:'kerja_sama',nama:'Kerja sama',pedoman:'Kolaborasi, saling membantu, menghargai pendapat dan tanggung jawab kelompok.'},{id:'prakarsa',nama:'Prakarsa',pedoman:'Inisiatif mengajukan gagasan atau mengambil langkah bermanfaat tanpa selalu menunggu arahan.'}];}
function wajibPenilaiPanitia_(){if(!konteksSesiPanitia_||!['admin_pelatihan','petugas_kelas'].includes(konteksSesiPanitia_.peran))throw Error('AKSES_DITOLAK: Evaluasi Panitia hanya untuk Admin/Petugas Kelas.');}
function jurnalPanitia_(create){
 const book=bukuEvaluasi_(),name='Evaluasi_Peserta_Panitia';let sheet=book.getSheetByName(name);
 if(!sheet&&!create)return {sheet:null,records:[]};if(!sheet)sheet=book.insertSheet(name);
 const range=sheet.getDataRange();if(!range.getValues().some(r=>r.some(v=>v!==''&&v!=null))&&!range.getFormulas().some(r=>r.some(Boolean))){if(!create)return {sheet,records:[]};sheet.getRange(1,1,1,skemaEvaluasi_().length).setValues([skemaEvaluasi_()]);SpreadsheetApp.flush();}
 return tabelEvaluasi_(name,book);
}
function kunciPanitia_(sid,kid){return JSON.stringify([sid,kid]);}
function petaPanitia_(records){
 const map=new Map();(records||jurnalPanitia_(false).records).forEach(e=>{
  if(!Array.isArray(e.data.items))throw Error('Jurnal Evaluasi Panitia tidak valid.');
  e.data.items.forEach(item=>{const a=item.after;if(!a||a.rubrik!=='panitia-sesi-v1'||a.id_sesi!==e.id_sesi||!a.id_keikutsertaan||!a.id_peserta||!a.id_program||!a.id_jenjang||!a.id_penilai||!a.email_penilai||!['admin_pelatihan','petugas_kelas'].includes(a.peran_penilai)||!a.skor||Object.keys(a.skor).length!==3||aspekPanitia_().some(k=>!Number.isInteger(a.skor[k.id])||a.skor[k.id]<1||a.skor[k.id]>5))throw Error('Relasi/rubrik/skor Evaluasi Panitia tidak valid.');map.set(kunciPanitia_(a.id_sesi,a.id_keikutsertaan),Object.assign({},a,{versi:e.id_event,waktu:e.waktu instanceof Date?e.waktu.toISOString():teksAkses_(e.waktu)}));});
 });return map;
}
function versiSumberPanitia_(s,p,j,members,peserta){
 const pick=(r,keys)=>Object.fromEntries(keys.map(k=>[k,r&&r[k]!=null?r[k]:'']));
 // Program completion and derived JP do not change the observations being assessed.
 return hashAkses_(serialAkses_([pick(s,['id_sesi','id_program','id_jenjang','nama_sesi','tanggal_sesi','jam_mulai','jam_selesai']),pick(p,['id_program','nama_program']),pick(j,['id_jenjang','id_program','nama_jenjang']),members.map(k=>pick(k,['id_keikutsertaan','id_program','id_jenjang','id_peserta','status_keikutsertaan','unit_kerja_saat_pelatihan'])),peserta]));
}
function konteksPanitiaSesi_(id){
 const t=teksAkses_,s=wajibSesiTargetAkses_(id),p=barisTargetAkses_('Program','id_program',s.id_program),j=barisTargetAkses_('Jenjang','id_jenjang',s.id_jenjang);
 if(t(j.id_program)!==t(s.id_program))throw Error('Relasi Program/Jenjang sesi tidak sesuai.');
 const members=tabelIndex_('Keikutsertaan',['id_keikutsertaan','id_program','id_jenjang','id_peserta','status_keikutsertaan']).records.filter(k=>sesuaiJenjang_(s,k)&&t(k.status_keikutsertaan).toLowerCase()==='terdaftar'),people=tabelIndex_('Peserta',['id_peserta','nama_pegawai']).records,seen=new Set();
 const peserta=members.map(k=>{const id=t(k.id_keikutsertaan),found=people.filter(p=>t(p.id_peserta)===t(k.id_peserta));if(!id||seen.has(id)||found.length!==1)throw Error('Relasi/ID peserta hilang atau duplikat.');seen.add(id);return {id_keikutsertaan:id,id_peserta:t(k.id_peserta),nama:t(found[0].nama_pegawai),unit:t(k.unit_kerja_saat_pelatihan)};});
 if(peserta.length>1000)throw Error('Maksimal 1.000 peserta per sesi.');
 const z=databaseAkses_().getSpreadsheetTimeZone(),start=waktuJadwalJP_(s.tanggal_sesi,s.jam_mulai,z),end=waktuJadwalJP_(s.tanggal_sesi,s.jam_selesai,z);
 if(!Number.isFinite(start)||!Number.isFinite(end)||end<=start)throw Error('Jadwal sesi tidak valid.');
 return {s,p,j,members,peserta,versi:versiSumberPanitia_(s,p,j,members,peserta),selesai:Date.now()>=end};
}
function muatEvaluasiPanitiaSesi_(id){
 wajibPenilaiPanitia_();const lock=LockService.getScriptLock();lock.waitLock(30000);
 try{
  periksaUlangSesiPanitia_();const c=konteksPanitiaSesi_(id),events=jurnalPanitia_(false).records,map=petaPanitia_(events),sid=teksAkses_(c.s.id_sesi);
  const history=events.filter(e=>e.id_sesi===sid).flatMap(e=>e.data.items.map(item=>Object.assign({},item.after,{versi:e.id_event,waktu:e.waktu instanceof Date?e.waktu.toISOString():teksAkses_(e.waktu)}))).filter(r=>{const current=map.get(kunciPanitia_(sid,r.id_keikutsertaan));return !c.peserta.some(p=>p.id_keikutsertaan===r.id_keikutsertaan)||current.versi!==r.versi;}).reverse();
  return {sukses:true,id_sesi:sid,nama_sesi:teksAkses_(c.s.nama_sesi),nama_program:teksAkses_(c.p.nama_program),nama_jenjang:teksAkses_(c.j.nama_jenjang),versi_sumber:c.versi,rubrik:'panitia-sesi-v1',aspek:aspekPanitia_(),boleh_menilai:c.selesai&&!sesiDibatalkan_(c.s),pesan_waktu:c.selesai?'Evaluasi diisi setelah sesi selesai; program tidak harus selesai.':'Pengisian tersedia setelah jadwal sesi berakhir.',peserta:c.peserta.map(p=>Object.assign({},p,{penilaian:map.get(kunciPanitia_(sid,p.id_keikutsertaan))||null})),riwayat:history.slice(0,50),jumlah_riwayat:history.length};
 }finally{lock.releaseLock();}
}
function simpanEvaluasiPanitiaSesi_(d){
 wajibPenilaiPanitia_();d=d||{};const request=permintaanEvaluasi_(d.id_permintaan),lock=LockService.getScriptLock();lock.waitLock(30000);
 try{
  pastikanSumberRekapSiap_();const c=konteksPanitiaSesi_(d.id_sesi),keys=aspekPanitia_().map(a=>a.id),seen=new Set();
  if(d.rubrik!=='panitia-sesi-v1'||!Array.isArray(d.nilai)||!d.nilai.length||d.nilai.length>20)throw Error('Simpan 1–20 peserta dengan rubrik Evaluasi Panitia.');
  const input=d.nilai.map(r=>{const id=teksAkses_(r.id_keikutsertaan);if(seen.has(id)||!c.peserta.some(p=>p.id_keikutsertaan===id))throw Error('Peserta tidak sesuai sesi atau duplikat.');seen.add(id);if(!r.skor||Object.keys(r.skor).length!==3||keys.some(k=>!Number.isInteger(r.skor[k])||r.skor[k]<1||r.skor[k]>5))throw Error('Lengkapi tiga aspek dengan angka bulat 1–5.');const catatan=teksAkses_(r.catatan);if(catatan.length>300)throw Error('Catatan maksimal 300 karakter per peserta.');return {id_keikutsertaan:id,skor:Object.fromEntries(keys.map(k=>[k,r.skor[k]])),catatan,versi:teksAkses_(r.versi)};});
  const signature=hashAkses_(serialAkses_([konteksSesiPanitia_.id,teksAkses_(d.id_sesi),d.rubrik,d.versi_sumber,input])),table=jurnalPanitia_(false),retry=table.records.find(e=>e.id_permintaan===request);
  if(retry){if(retry.signature!==signature)throw Error('ID permintaan dipakai untuk evaluasi berbeda.');return {sukses:true,pesan:'Evaluasi Panitia sebelumnya sudah tersimpan.'};}
  wajibSesiOperasionalT5_(c.s);
  input.forEach(r=>wajibPesertaOperasionalT5_(c.peserta.find(p=>p.id_keikutsertaan===r.id_keikutsertaan).id_peserta));
  if(!c.selesai)throw Error('Evaluasi Panitia baru dapat diisi setelah jadwal sesi berakhir.');
  if(c.versi!==d.versi_sumber)throw Error('Sumber sesi/Program/Jenjang/peserta berubah. Muat ulang sebelum menilai.');
  const map=petaPanitia_(table.records),z=databaseAkses_().getSpreadsheetTimeZone(),items=input.map(r=>{const old=map.get(kunciPanitia_(teksAkses_(c.s.id_sesi),r.id_keikutsertaan)),p=c.peserta.find(p=>p.id_keikutsertaan===r.id_keikutsertaan);if((old&&old.versi||'')!==r.versi)throw Error('Evaluasi diubah Admin/Petugas lain. Muat ulang sebelum menyimpan.');return {before:old||null,after:{id_sesi:teksAkses_(c.s.id_sesi),nama_sesi:teksAkses_(c.s.nama_sesi),tanggal_sesi:c.s.tanggal_sesi instanceof Date?Utilities.formatDate(c.s.tanggal_sesi,z,'yyyy-MM-dd'):teksAkses_(c.s.tanggal_sesi),id_program:teksAkses_(c.s.id_program),nama_program:teksAkses_(c.p.nama_program),id_jenjang:teksAkses_(c.s.id_jenjang),nama_jenjang:teksAkses_(c.j.nama_jenjang),id_keikutsertaan:p.id_keikutsertaan,id_peserta:p.id_peserta,nama_peserta:p.nama,unit:p.unit,rubrik:'panitia-sesi-v1',skor:r.skor,catatan:r.catatan,versi_sumber:c.versi,id_penilai:konteksSesiPanitia_.id,nama_penilai:konteksSesiPanitia_.nama,email_penilai:konteksSesiPanitia_.email,peran_penilai:konteksSesiPanitia_.peran}};});
  jurnalPanitia_(true);tulisEvaluasi_('Evaluasi_Peserta_Panitia',request,signature,{schema:1,id_sesi:teksAkses_(c.s.id_sesi),items});return {sukses:true,pesan:items.length+' evaluasi peserta oleh Panitia tersimpan. Perbarui Rekap Spreadsheet untuk hasil seluruh program.'};
 }finally{lock.releaseLock();}
}
function barisRekapPanitia_(d,zona){
 const t=teksAkses_,programs=new Map(d.Program.map(p=>[t(p.id_program),p])),levels=new Map(d.Jenjang.map(j=>[t(j.id_jenjang),j])),sessions=new Map(d.Sesi.map(s=>[t(s.id_sesi),s])),members=new Map(d.Keikutsertaan.map(k=>[t(k.id_keikutsertaan),k])),people=new Map(d.Peserta.map(p=>[t(p.id_peserta),p])),map=petaPanitia_(d.evaluasi_panitia||[]),used=new Set(),rows=[],versions=new Map();
 if(map.size>10000)throw Error('Rekap dibatasi 10.000 evaluasi Panitia terbaru.');
 const fmt=(v,pattern='yyyy-MM-dd HH:mm:ss')=>v instanceof Date?Utilities.formatDate(v,zona,pattern):t(v);
 function roster(s){return d.Keikutsertaan.filter(k=>sesuaiJenjang_(s,k)&&t(k.status_keikutsertaan).toLowerCase()==='terdaftar');}
 function version(s){const sid=t(s.id_sesi);if(!versions.has(sid)){const ks=roster(s),ps=ks.map(k=>({id_keikutsertaan:t(k.id_keikutsertaan),id_peserta:t(k.id_peserta),nama:t(people.get(t(k.id_peserta)).nama_pegawai),unit:t(k.unit_kerja_saat_pelatihan)}));versions.set(sid,versiSumberPanitia_(s,programs.get(t(s.id_program)),levels.get(t(s.id_jenjang)),ks,ps));}return versions.get(sid);}
 function row(s,k,g,state){
  const p=s?programs.get(t(s.id_program)):null,j=s?levels.get(t(s.id_jenjang)):null,person=k?people.get(t(k.id_peserta)):g?people.get(g.id_peserta):null;
  return [s?t(s.id_program):g.id_program,p?t(p.nama_program):g.nama_program,s?t(s.id_jenjang):g.id_jenjang,j?t(j.nama_jenjang):g.nama_jenjang,s?t(s.id_sesi):g.id_sesi,s?t(s.nama_sesi):g.nama_sesi,s?fmt(s.tanggal_sesi,'yyyy-MM-dd'):g.tanggal_sesi,k?t(k.id_keikutsertaan):g.id_keikutsertaan,k?t(k.id_peserta):g.id_peserta,person?t(person.nama_pegawai):g?g.nama_peserta:'',person?t(person.nip):'',k?t(k.unit_kerja_saat_pelatihan):g.unit,k?t(k.status_keikutsertaan):'',...aspekPanitia_().map(a=>g?g.skor[a.id]:''),g?g.catatan:'',g?g.nama_penilai:'',g?g.email_penilai:'',g?g.peran_penilai:'',g?fmt(new Date(g.waktu)):'',g?'Sudah dinilai':'Belum dinilai',state,g&&s&&k?(g.versi_sumber===version(s)?'sesuai':'berubah; periksa kembali'):g?'riwayat':'',g?g.versi:''];
 }
 sessions.forEach(s=>{roster(s).forEach(k=>{const key=kunciPanitia_(t(s.id_sesi),t(k.id_keikutsertaan)),g=map.get(key);if(g&&(g.id_program!==t(s.id_program)||g.id_jenjang!==t(s.id_jenjang)||g.id_peserta!==t(k.id_peserta)))throw Error('Relasi Evaluasi Panitia tidak sesuai sumber.');if(g)used.add(key);rows.push(row(s,k,g,'terkini'));});});
 map.forEach((g,key)=>{if(!used.has(key))rows.push(row(null,null,g,'sumber tidak tersedia/nonaktif'));});return rows;
}
