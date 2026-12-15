/** T6 — administrative operations on existing books. */
function denganLockOperasional_(action){
  const lock=LockService.getScriptLock();lock.waitLock(30000);
  try{return action();}finally{lock.releaseLock();}
}
function adminOperasional_(){
  if(konteksSesiPanitia_){periksaUlangSesiPanitia_();return pemilikAkses_();}
  return wajibPemilikAsliAkses_();
}
function auditOperasional_(book,jenis,target,ringkasan,actor,role,request){
  const secret=PropertiesService.getScriptProperties().getProperty(kunciAuditAplikasi_(book));
  if(!secret)throw Error('Siapkan fondasi akses sebelum memakai Operasional.');
  const id_audit=request?'AUT-'+hashAkses_(serialAkses_([jenis,request])):'AUT-'+Utilities.getUuid();
  if(request&&tabelAkses_(book,'Audit_Aplikasi').records.some(r=>r.data.id_audit===id_audit))return;
  const audit={id_audit,waktu:new Date(),pelaku:actor,peran:role,jenis,id_target:target,ringkasan,id_permintaan:request||id_audit};
  audit.signature=Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(serialAkses_(audit),secret,Utilities.Charset.UTF_8));
  siapkanBarisRencanaAkses_(book,{sheet:'Audit_Aplikasi',id:id_audit,before:null,after:audit},false)();
}
function waktuOperasional_(time){
  if(time instanceof Date)return isNaN(time)?'':time.toISOString();
  const text=String(time||'').trim(),date=/^\d{4}-\d{2}-\d{2}T/.test(text)?new Date(text):null;
  return date&&!isNaN(date)?date.toISOString():'';
}
function halamanCatatanOperasional_(rows,query){
  const q=query||{},source=teksAkses_(q.sumber),search=teksAkses_(q.cari).toLowerCase().slice(0,120);
  const filtered=rows.filter(r=>(!source||r.sumber===source)&&(!search||
    [r.aksi,r.target,r.oleh,r.ringkasan,r.status].some(v=>teksAkses_(v).toLowerCase().includes(search))));
  filtered.sort((a,b)=>b.waktu.localeCompare(a.waktu));
  return {sukses:true,...halamanDaftarAkses_(filtered,q.halaman)};
}
function lihatAuditLogT6(query){
  pemilikAkses_();
  const source=teksAkses_(query?.sumber),rows=[];
  const matches=name=>!source||name===source;
  const book=(!source||['Riwayat_Akses','Riwayat_Permohonan','Audit_Aplikasi'].includes(source))?bukuAkses_():null;
  function add(sumber,waktu,aksi,target,oleh,status,ringkasan){
    rows.push({sumber,waktu:waktuOperasional_(waktu),aksi:teksAkses_(aksi),target:teksAkses_(target),
      oleh:teksAkses_(oleh),status:teksAkses_(status),ringkasan:teksAkses_(ringkasan)});
  }
  if(matches('Riwayat_Akses'))for(const {data:r} of ukurTahap_('audit_akses',()=>tabelAkses_(book,'Riwayat_Akses').records))
    add('Riwayat_Akses',r.waktu,r.aksi,r.id_target,r.oleh,r.status_transaksi,'');
  if(matches('Riwayat_Validasi'))for(const r of ukurTahap_('audit_validasi',()=>tabelIndex_('Riwayat_Validasi',['jenis_tindakan','id_referensi','waktu_perubahan']).records))
    add('Riwayat_Validasi',r.waktu_perubahan,r.jenis_tindakan,r.id_referensi,r.diubah_oleh,r.status_transaksi,'');
  if(matches('Pengajar_Sesi')&&konfigurasiEvaluasi_()?.status==='SIAP'){
    for(const r of ukurTahap_('audit_pengajar',()=>tabelEvaluasi_('Pengajar_Sesi').records))
      add('Pengajar_Sesi',r.waktu,'Penugasan pengajar',r.id_sesi,r.oleh,'','');
  }
  if(book&&(matches('Riwayat_Permohonan')||matches('Audit_Aplikasi'))&&PropertiesService.getScriptProperties().getProperty(kunciFondasiAkses_(book))==='aktif'){
    if(matches('Riwayat_Permohonan'))for(const {data:r} of ukurTahap_('audit_permohonan',()=>tabelAkses_(book,'Riwayat_Permohonan').records))
      add('Riwayat_Permohonan',r.waktu,r.aksi,r.id_permohonan,r.oleh,r.status_sesudah,'');
    if(matches('Audit_Aplikasi'))for(const {data:r} of ukurTahap_('audit_aplikasi',()=>tabelAkses_(book,'Audit_Aplikasi').records))
      add('Audit_Aplikasi',r.waktu,r.jenis,r.id_target,r.pelaku,'',r.ringkasan);
  }
  return ukurTahap_('audit_saring_urut',()=>halamanCatatanOperasional_(rows,query));
}
function lihatGoogleSubjectIdT6(id){
  pemilikAkses_();
  return denganLockOperasional_(()=>{
    const actor=adminOperasional_(),book=bukuAkses_(),dir=direktoriAkses_(book);
    if(!dir.fondasi||dir.fondasi.utama.email_google!==actor)throw Error('AKSES_DITOLAK: Hanya Admin Utama dapat melihat Google Subject ID.');
    const user=dir.pengguna.records.find(r=>r.data.id_pengguna===teksAkses_(id))?.data;
    if(!user)throw Error('Akun tidak ditemukan.');
    auditOperasional_(book,'lihat_google_subject',user.id_pengguna,'Tampilan Google Subject ID',actor,'admin_pelatihan');
    return {sukses:true,subject:user.google_sub||''};
  });
}
/** Record only categorized infrastructure failures. Never retain error text, arguments, tokens or stacks. */
function logKesalahanOperasional_(name,error){
  const msg=String(error?.message||'');
  if(/^(?:AKSES_DITOLAK|AKSES_DITAHAN|SESI_BERAKHIR|SESI_DIPERLUKAN|PERAN_BERUBAH)/.test(msg))return;
  let kind='',summary='';
  if(/Service invoked too many|Quota exceeded|limit exceeded|Rate Limit|Kuota email harian/i.test(msg)){
    kind='kuota';summary='Batas layanan Google tercapai.';
  }else if(/Service unavailable|Internal error|timed out|timeout|Service .* failed|Unexpected error while getting|try again later/i.test(msg)){
    kind='layanan';summary='Layanan Google mengalami gangguan.';
  }else if(['TypeError','ReferenceError','SyntaxError','RangeError'].includes(error?.name)){
    kind='aplikasi';summary='Aplikasi mengalami galat internal.';
  }
  if(!kind||!/^[A-Za-z][A-Za-z0-9_]{0,75}$/.test(name))return;
  let lock,locked=false;
  try{
    lock=LockService.getScriptLock();locked=lock.tryLock(150);if(!locked)return;
    const book=bukuAkses_();
    if(PropertiesService.getScriptProperties().getProperty(kunciFondasiAkses_(book))!=='aktif')return;
    const t=tabelAkses_(book,'Log_Kesalahan'),id='ERR-'+Utilities.getUuid();
    const row={id,waktu:new Date(),modul:'aplikasi',proses:name,jenis:kind,pesan:summary,id_permintaan:id};
    const max=2000,last=t.sheet.getLastRow();
    const oldest=t.records.reduce((a,b)=>!a||new Date(b.data.waktu)<new Date(a.data.waktu)?b:a,null);
    const target=last<=max?last+1:oldest.baris;
    t.sheet.getRange(target,1,1,t.header.length).setValues([t.header.map(k=>row[k])]);
    SpreadsheetApp.flush();
  }catch(ignored){}finally{if(locked)lock.releaseLock();}
}
function lihatLogKesalahanT6(query){
  pemilikAkses_();
  const rows=tabelAkses_(bukuAkses_(),'Log_Kesalahan').records.map(({data:r})=>({sumber:r.jenis,
    waktu:waktuOperasional_(r.waktu),aksi:r.proses,target:r.id,oleh:'',status:r.jenis,ringkasan:r.pesan}));
  return halamanCatatanOperasional_(rows,query);
}
function eksporPesertaT6(d){
  if(!konteksSesiPanitia_||!['admin_pelatihan','petugas_kelas'].includes(konteksSesiPanitia_.peran))
    throw Error('AKSES_DITOLAK: Ekspor tersedia bagi Admin Pelatihan dan Petugas Kelas.');
  d=d||{};
  const p=teksAkses_(d.program),j=teksAkses_(d.jenjang),format=teksAkses_(d.format);
  if(!p||!['csv','xlsx'].includes(format))throw Error('Pilih program dan format ekspor.');
  return denganLockOperasional_(()=>{
    periksaUlangSesiPanitia_();
    pastikanProgramPeserta_(p);
    if(petugasDalamKonteksAkses_())wajibJenjangTargetAkses_({id_program:p,id_jenjang:j});
    if(j)kolomJenjangData_(p,j);
    const registry=bacaRegistriPeserta_(),rows=[];
    for(const k of registry.k.records){
      if(teksAkses_(k.id_program)!==p||(j&&teksAkses_(k.id_jenjang)!==j)||!dalamJenjangAkses_(k))continue;
      const person=registry.byId.get(teksAkses_(k.id_peserta));
      if(pesertaDiarsipkan_(person))continue;
      rows.push([person.id_peserta,person.nama_pegawai,person.nip,k.unit_kerja_saat_pelatihan,
        teksAkses_(k.id_jenjang),k.status_keikutsertaan].map(teksAkses_));
    }
    if(rows.length>10000)throw Error('Pilih satu Jenjang untuk membatasi ekspor menjadi maksimal 10.000 baris.');
    const c=konteksSesiPanitia_;
    auditOperasional_(bukuAkses_(),'ekspor_peserta',p,format.toUpperCase()+' · '+(j||'Semua Jenjang')+' · '+rows.length+' baris',c.email,c.peran);
    return {sukses:true,header:['ID Peserta','Nama','NIP','Unit saat pelatihan','ID Jenjang','Status'],baris:rows};
  });
}

function pesanEmailT6_(){
  return {
    permohonan_perlu_perbaikan:'Admin meminta perbaikan pada permohonan akses Anda.',
    permohonan_ditolak:'Permohonan akses Anda telah ditolak.',
    permohonan_disetujui:'Permohonan akses Anda telah disetujui. Akun Anda sudah aktif.',
    perubahan_pengajar:'Ada pembaruan penugasan mengajar Anda. Buka aplikasi untuk memeriksa penugasan terbaru.'
  };
}
function masaEmailT6_(r,now){
  return r.status!=='mengirim'||(r.updated_at instanceof Date&&now-r.updated_at.getTime()>=15*60000);
}
function simpanStatusEmailT6_(book,before,patch){
  const after={...before,...patch,updated_at:new Date()};
  siapkanBarisRencanaAkses_(book,{sheet:'Antrian_Email',id:before.id_email,before,after},false)();
  return after;
}
function lihatAntrianEmailT6(query){
  pemilikAkses_();
  const rows=tabelAkses_(bukuAkses_(),'Antrian_Email').records.map(({data:r})=>({
    sumber:r.status,waktu:waktuOperasional_(r.updated_at),aksi:r.jenis,target:r.id_email,oleh:r.penerima,
    status:r.status,ringkasan:r.percobaan+' percobaan'+(r.kesalahan?' · '+r.kesalahan:''),
    boleh_ulang:['perlu_diperiksa','mengirim'].includes(r.status)&&masaEmailT6_(r,Date.now())&&Number(r.percobaan)<3
  }));
  return halamanCatatanOperasional_(rows,query);
}
function kirimUlangEmailT6(d){
  pemilikAkses_();d=d||{};
  if(d.konfirmasi!==true)throw Error('Konfirmasi pengiriman ulang diperlukan.');
  return denganLockOperasional_(()=>{
    const actor=adminOperasional_(),book=bukuAkses_();
    if(transaksiPermohonanTertunda_(book))throw Error('Pulihkan transaksi akses terlebih dahulu.');
    const r=tabelAkses_(book,'Antrian_Email').records.find(r=>r.data.id_email===teksAkses_(d.id))?.data;
    if(!r||!Object.prototype.hasOwnProperty.call(pesanEmailT6_(),r.jenis))throw Error('Email tidak ditemukan.');
    if(r.status==='menunggu')return {sukses:true,pesan:'Email sudah berada dalam antrean.'};
    if(!['perlu_diperiksa','mengirim'].includes(r.status)||!masaEmailT6_(r,Date.now())||Number(r.percobaan)>=3)
      throw Error('Email sedang dikirim, sudah terkirim, atau mencapai tiga percobaan.');
    auditOperasional_(book,'antre_ulang_email',r.id_email,'Pengiriman ulang dikonfirmasi',actor,'admin_pelatihan',r.id_email+'|'+r.percobaan);
    simpanStatusEmailT6_(book,r,{status:'menunggu',kesalahan:''});
    return {sukses:true,pesan:'Email dijadwalkan ulang untuk dikirim oleh akun pemilik.'};
  });
}
function prosesEmailT6_(actor){
  const url=callbackGoogleAkses_(),messages=pesanEmailT6_();
  if(!url)throw Error('URL aplikasi belum tersedia.');
  let sent=0,uncertain=0;
  const book=bukuAkses_();
  const pending=denganLockOperasional_(()=>{
    if(transaksiPermohonanTertunda_(book))throw Error('Pulihkan transaksi akses sebelum mengirim email.');
    try{sinkronkanAntrianPengajarT6_(book);}catch(e){
      console.error('Sinkronisasi antrean penugasan Pengajar tertunda.');
    }
    return tabelAkses_(book,'Antrian_Email').records.map(r=>r.data)
      .filter(r=>r.status==='menunggu'&&Number(r.percobaan)<3&&Object.prototype.hasOwnProperty.call(messages,r.jenis))
      .slice(0,20).map(r=>r.id_email);
  });
  if(!pending.length)return {sukses:true,pesan:'Tidak ada notifikasi email yang menunggu.'};
  const quota=MailApp.getRemainingDailyQuota();
  if(quota<1)throw Error('Kuota email harian telah habis.');
  for(const id of pending.slice(0,quota)){
    const claim=denganLockOperasional_(()=>{
      if(transaksiPermohonanTertunda_(book))return null;
      const r=tabelAkses_(book,'Antrian_Email').records.find(r=>r.data.id_email===id)?.data;
      if(!r||r.status!=='menunggu'||Number(r.percobaan)>=3)return null;
      const penerima=emailAkses_(r.penerima),attempt=Number(r.percobaan)+1;
      auditOperasional_(book,'percobaan_email',id,'Percobaan '+attempt,actor,'pemilik',id+'|'+attempt);
      const sending=simpanStatusEmailT6_(book,r,{status:'mengirim',percobaan:attempt,kesalahan:''});
      return {...sending,penerima};
    });
    if(!claim)continue;
    let success=false;
    try{
      const link=claim.jenis==='perubahan_pengajar'?url:url+'?page=ajukan-akses';
      MailApp.sendEmail(claim.penerima,'Pembaruan aplikasi pelatihan',messages[claim.jenis]+'\n\n'+link);
      success=true;
    }catch(e){uncertain++;}
    denganLockOperasional_(()=>{
      const current=tabelAkses_(book,'Antrian_Email').records.find(r=>r.data.id_email===id)?.data;
      if(!current||current.status!=='mengirim'||current.percobaan!==claim.percobaan)throw Error('Status pengiriman berubah.');
      simpanStatusEmailT6_(book,current,success?{status:'terkirim',kesalahan:''}:
        {status:'perlu_diperiksa',kesalahan:'Pengiriman belum terkonfirmasi.'});
    });
    if(success)sent++;
  }
  return {sukses:true,pesan:sent+' email terkirim. '+uncertain+' pengiriman perlu diperiksa.'};
}
function antrekanNotifikasiPengajarT6_(event){
  const snapshot=event.data||JSON.parse(event.payload),before=daftarPengajarSesi_(snapshot.before),after=snapshot.after.pengajar;
  const old=new Map(before.map(t=>[t.id_pengajar,t.peran])),next=new Map(after.map(t=>[t.id_pengajar,t.peran]));
  const ids=[...new Set([...old.keys(),...next.keys()])].filter(id=>old.get(id)!==next.get(id));
  if(!ids.length)return;
  const book=bukuAkses_(),props=PropertiesService.getScriptProperties();
  if(props.getProperty(kunciFondasiAkses_(book))!=='aktif')return;
  const queued=new Set(tabelAkses_(book,'Antrian_Email').records.map(r=>r.data.id_email));
  const directory=direktoriAkses_(book),now=new Date();
  for(const id of ids){
    const user=directory.pengguna.records.find(r=>r.data.id_pengguna===id)?.data;
    if(!user||user.status!=='aktif')continue;
    const id_email='EML-'+hashAkses_(serialAkses_([event.id_event,id]));
    if(queued.has(id_email))continue;
    const row={id_email,jenis:'perubahan_pengajar',penerima:emailAkses_(user.email_google),subjek:'Pembaruan penugasan mengajar',
      status:'menunggu',percobaan:0,kesalahan:'',created_at:now,updated_at:now};
    siapkanBarisRencanaAkses_(book,{sheet:'Antrian_Email',id:id_email,before:null,after:row},false)();
  }
}
function sinkronkanAntrianPengajarT6_(book){
  if(konfigurasiEvaluasi_()?.status!=='SIAP')return;
  const props=PropertiesService.getScriptProperties(),key='EMAIL-PENGAJAR-T6|'+book.getId();
  const cursor=props.getProperty(key),events=tabelEvaluasi_('Pengajar_Sesi').records;
  const position=cursor?events.findIndex(e=>e.id_event===cursor):-1;
  if(cursor&&position<0)throw Error('Penanda antrean penugasan tidak ditemukan.');
  let next=cursor,seen=0;
  for(const event of events.slice(position+1)){
    if(event.data.notifikasi){antrekanNotifikasiPengajarT6_(event);seen++;}
    next=event.id_event;
    if(seen>=20)break;
  }
  if(next&&next!==cursor)props.setProperty(key,next);
}
function pemilikPemicuT6_(){
  const owner=databaseAkses_().getOwner();
  const email=teksAkses_(Session.getEffectiveUser().getEmail()).toLowerCase();
  if(!owner||!email||email!==emailAkses_(owner.getEmail()))throw Error('Hanya pemilik spreadsheet dapat menjalankan jadwal Operasional.');
  return email;
}
function jalankanEmailTerjadwalT6_(){
  try{prosesEmailT6_(pemilikPemicuT6_());}catch(e){logKesalahanOperasional_('jalankanEmailTerjadwalT6_',e);throw e;}
}
function backupOperasionalT6_(actor){
  return denganLockOperasional_(()=>{
    const main=databaseAkses_(),book=bukuAkses_(true),evaluation=bukuEvaluasi_(),props=PropertiesService.getScriptProperties();
    if(!konfigurasiAkses_()||konfigurasiAkses_().status!=='SIAP'||konfigurasiEvaluasi_()?.status!=='SIAP')
      throw Error('Siapkan buku akses dan penilaian sebelum mencadangkan.');
    if(Object.keys(props.getProperties()).some(k=>k.startsWith('PEMOHON-PENDING|'+book.getId()+'|')))
      throw Error('Selesaikan penulisan permohonan sebelum mencadangkan.');
    if([...kelompokTransaksiAkses_(book).values()].some(r=>r.status_transaksi!=='SELESAI'))
      throw Error('Pulihkan transaksi akses sebelum mencadangkan.');
    pastikanTidakAdaHapusTertunda_();blokirEditTertunda_();
    const pending=new Map();
    for(const r of tabelIndex_('Riwayat_Validasi',['id_transaksi_perubahan','status_transaksi']).records)
      if(r.id_transaksi_perubahan)pending.set(r.id_transaksi_perubahan,r.status_transaksi);
    if([...pending.values()].some(s=>['PENDING','PERLU_PEMULIHAN'].includes(s)))
      throw Error('Pulihkan transaksi pelatihan sebelum mencadangkan.');
    const audit=tabelAkses_(book,'Audit_Aplikasi');
    if(!props.getProperty(kunciAuditAplikasi_(book)))throw Error('Siapkan fondasi akses sebelum mencadangkan.');
    const zona='Asia/Jakarta',now=new Date(),month=Utilities.formatDate(now,zona,'yyyy-MM'),day=Utilities.formatDate(now,zona,'yyyy-MM-dd');
    const key='BACKUP-T6|'+main.getId(),receipt='AUT-'+hashAkses_(serialAkses_(['cadangan_bulanan',month]));
    const last=audit.records.find(r=>r.data.id_audit===receipt)?.data.id_target;
    function privateFolder_(target){
      if(target.isTrashed()||emailAkses_(target.getOwner().getEmail())!==actor||target.getSharingAccess()!==DriveApp.Access.PRIVATE||
        target.getEditors().some(u=>emailAkses_(u.getEmail())!==actor)||target.getViewers().length)
        throw Error('Folder cadangan harus bersifat pribadi dan dimiliki pemilik spreadsheet.');
      return target;
    }
    if(last){
      privateFolder_(DriveApp.getFolderById(last));
      return {sukses:true,pesan:'Cadangan '+month+' sudah tersedia.',folder:last};
    }
    if(audit.sheet.getLastRow()>=10001)throw Error('Audit mencapai batas baris.');
    const configured=props.getProperty(key);
    const folder=privateFolder_(configured?DriveApp.getFolderById(configured):DriveApp.createFolder('Cadangan Monitoring Pelatihan'));
    if(!configured)props.setProperty(key,folder.getId());
    const stamp=day+' '+Utilities.getUuid().slice(0,8);
    const batch=privateFolder_(folder.createFolder('Sementara - '+stamp));
    const sources=[['Database pelatihan',main],['Manajemen akses',book],['Penilaian pelatihan',evaluation]];
    for(const [name,source] of sources){
      if(emailAkses_(source.getOwner().getEmail())!==actor)throw Error('Semua spreadsheet cadangan harus dimiliki pemilik database.');
      const copy=DriveApp.getFileById(source.getId()).makeCopy(name+' - '+day,batch);
      if(copy.getId()===source.getId())throw Error('Salinan cadangan belum terkonfirmasi.');
    }
    batch.setName('Cadangan '+stamp);
    auditOperasional_(book,'cadangan_bulanan',batch.getId(),'Tiga spreadsheet · '+month,actor,'pemilik',month);
    return {sukses:true,pesan:'Tiga spreadsheet dicadangkan untuk '+month+'.',folder:batch.getId()};
  });
}
function jalankanBackupTerjadwalT6_(){
  try{backupOperasionalT6_(pemilikPemicuT6_());}catch(e){logKesalahanOperasional_('jalankanBackupTerjadwalT6_',e);throw e;}
}
function siapkanJadwalOperasionalT6_(){
  wajibPemilikAsliAkses_();
  const ui=SpreadsheetApp.getUi();
  if(ui.alert('Jadwal Operasional','Aktifkan pengiriman antrean email tiap jam dan cadangan spreadsheet bulanan?',ui.ButtonSet.YES_NO)!==ui.Button.YES)return;
  denganLockOperasional_(()=>{
    const book=bukuAkses_(),props=PropertiesService.getScriptProperties();
    if(!props.getProperty(kunciAuditAplikasi_(book))||konfigurasiEvaluasi_()?.status!=='SIAP')throw Error('Siapkan fondasi akses dan buku penilaian terlebih dahulu.');
    const exists=new Set(ScriptApp.getProjectTriggers().map(t=>t.getHandlerFunction()));
    if(!exists.has('jalankanEmailTerjadwalT6_'))ScriptApp.newTrigger('jalankanEmailTerjadwalT6_').timeBased().everyHours(1).create();
    if(!exists.has('jalankanBackupTerjadwalT6_'))ScriptApp.newTrigger('jalankanBackupTerjadwalT6_').timeBased().onMonthDay(1).atHour(2).inTimezone('Asia/Jakarta').create();
  });
  ui.alert('Jadwal Operasional aktif.');
}
function hentikanJadwalOperasionalT6_(){
  wajibPemilikAsliAkses_();
  const ui=SpreadsheetApp.getUi();
  if(ui.alert('Jadwal Operasional','Hentikan jadwal email dan cadangan bulanan?',ui.ButtonSet.YES_NO)!==ui.Button.YES)return;
  denganLockOperasional_(()=>{
    const names=['jalankanEmailTerjadwalT6_','jalankanBackupTerjadwalT6_'];
    ScriptApp.getProjectTriggers().filter(t=>names.includes(t.getHandlerFunction())).forEach(t=>ScriptApp.deleteTrigger(t));
  });
  ui.alert('Jadwal Operasional dihentikan.');
}
function cadangkanSekarangT6_(){
  const actor=wajibPemilikAsliAkses_(),ui=SpreadsheetApp.getUi();
  if(ui.alert('Cadangkan sekarang','Salin tiga spreadsheet ke folder pribadi pemilik?',ui.ButtonSet.YES_NO)!==ui.Button.YES)return;
  const result=backupOperasionalT6_(actor);
  ui.alert(result.pesan);
}

function catatEksporStatistikT6(d){
  if(!konteksSesiPanitia_)throw Error('SESI_DIPERLUKAN: Gunakan sesi aplikasi.');
  return denganLockOperasional_(()=>{
    periksaUlangSesiPanitia_();
    const c=konteksSesiPanitia_,pid=teksAkses_(d?.program);
    pastikanProgramPeserta_(pid);
    if(!programDalamAkses_(pid))throw Error('AKSES_DITOLAK: Program di luar penugasan Anda.');
    if(c.peran!=='admin_pelatihan'){
      const scope=c.jenjang.filter(j=>j.program===pid).map(j=>j.id).sort();
      const assigned=c.sesi.filter(s=>s.id_program===pid).map(s=>s.id_sesi).sort();
      if(serialAkses_([scope,assigned])!==serialAkses_([d.jenjang,d.sesi]))
        throw Error('Penugasan berubah. Muat ulang halaman sebelum mengekspor.');
    }
    const book=bukuAkses_();
    if(PropertiesService.getScriptProperties().getProperty(kunciFondasiAkses_(book))==='aktif')
      auditOperasional_(book,'ekspor_statistik',pid,'CSV statistik kehadiran dan perilaku',c.email,c.peran);
    return {sukses:true};
  });
}
function catatEksporLaporanT6_(program,id){
  if(!konteksSesiPanitia_)return;
  denganLockOperasional_(()=>{
    const actor=adminOperasional_(),book=bukuAkses_();
    if(PropertiesService.getScriptProperties().getProperty(kunciFondasiAkses_(book))==='aktif')
      auditOperasional_(book,'ekspor_laporan',teksAkses_(program),'PDF laporan program',actor,'admin_pelatihan',id);
  });
}
