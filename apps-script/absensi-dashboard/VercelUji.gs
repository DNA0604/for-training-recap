/** Jalur uji Vercel. Aktif hanya pada salinan database yang dikonfigurasi pemilik. */
var jembatanVercelAktif_='';
function konfigurasiVercelUji_(){
  const raw=PropertiesService.getScriptProperties().getProperty('VERCEL_UJI_CONFIG');
  if(!raw)throw Error('Konfigurasi belum aktif.');
  const c=JSON.parse(raw);
  if(!/^[a-f0-9]{64}$/i.test(c.secret||'')||
     !/^[\w-]+\.apps\.googleusercontent\.com$/.test(c.client_id||'')||typeof c.client_secret!=='string'||!c.client_secret||
     !/^https:\/\/[a-z0-9-]+\.vercel\.app\/api\/callback$/.test(c.callback||''))
    throw Error('Konfigurasi belum aktif.');
  return c;
}
function wajibDatabaseVercelUji_(c){
  if(c.id_database!==databasePelatihan_().getId()||!aplikasiPanitiaAktif_())throw Error('Konfigurasi belum aktif.');
}
function oauthVercelUji_(){
  const c=konfigurasiVercelUji_();
  wajibDatabaseVercelUji_(c);
  return {client_id:c.client_id,client_secret:c.client_secret,callback:c.callback};
}
function hasilVercelUji_(r){return ContentService.createTextOutput(JSON.stringify(r)).setMimeType(ContentService.MimeType.JSON);}
function doPost(e){
  const mulai=Date.now();
  try{
    const input=e?.postData?.contents;
    if(typeof input!=='string'||input.length>8000)return hasilVercelUji_({sukses:false,kode:'DITOLAK'});
    const {payload,signature}=JSON.parse(input);
    if(typeof payload!=='string'||typeof signature!=='string'||!/^[a-f0-9]{64}$/.test(signature))
      return hasilVercelUji_({sukses:false,kode:'DITOLAK'});
    const c=konfigurasiVercelUji_();
    const expected=Utilities.computeHmacSha256Signature(payload,c.secret,Utilities.Charset.UTF_8)
      .map(b=>(b&255).toString(16).padStart(2,'0')).join('');
    let different=0;
    for(let i=0;i<expected.length;i++)different|=expected.charCodeAt(i)^signature.charCodeAt(i);
    if(different)return hasilVercelUji_({sukses:false,kode:'DITOLAK'});
    const {aksi,waktu,data}=JSON.parse(payload);
    if(!Number.isFinite(waktu)||Math.abs(Date.now()-waktu)>120000||!['masuk','callback','beranda','keluar'].includes(aksi))
      return hasilVercelUji_({sukses:false,kode:'DITOLAK'});
    return denganHandleMemo_(()=>{
      wajibDatabaseVercelUji_(c);
      jembatanVercelAktif_='vercel_uji';
      try{
        if(aksi==='masuk')return hasilVercelUji_(mulaiAlurGoogleAkses_('vercel_uji',oauthVercelUji_));
        if(aksi==='callback'){
          const {token,expires}=tukarLoginGoogleAkses_(data,'vercel_uji',oauthVercelUji_);
          return hasilVercelUji_({sukses:true,token,expires});
        }
        const token=data?.token;
        if(!/^[a-f0-9]{64}$/i.test(token||''))return hasilVercelUji_({sukses:false,kode:'SESI_DIPERLUKAN'});
        if(aksi==='keluar')return hasilVercelUji_(keluarAplikasiPanitia(token));
        let durasiGateway,diagnostikOtorisasi;
        const r=panggilAplikasiPanitia({token,nama:'muatBerandaIndex',args:[]},waktu=>{
          durasiGateway={auth:waktu.auth_ms,data:waktu.jalankan_ms};
          const tahap=waktu.tahap;
          diagnostikOtorisasi={
            jalur:Object.prototype.hasOwnProperty.call(tahap,'auth_penuh')?'direktori':'cache',
            cache:waktu.cache_konteks,
            properti_ms:tahap.cepat_properti,
            cache_ms:tahap.cepat_cache,
            jenjang_ms:tahap.cepat_jenjang,
            sesi_pengajar_ms:tahap.cepat_sesi_pengajar,
            tunggu_lock_ms:tahap.tunggu_lock,
            buka_buku_ms:tahap.buka_buku,
            cek_pemilik_ms:tahap.cek_pemilik,
            direktori_ms:tahap.direktori
          };
        });
        return hasilVercelUji_({sukses:r.sukses,diagnostik_otorisasi:diagnostikOtorisasi,ringkasan:r.ringkasan,program:r.program,agenda:r.agenda,
          durasi_gas_ms:Date.now()-mulai,durasi_gateway_ms:durasiGateway});
      }finally{jembatanVercelAktif_='';}
    });
  }catch(e){
    const message=String(e?.message||'');
    return hasilVercelUji_({sukses:false,kode:/^SESI_|^PERAN_BERUBAH/.test(message)?'SESI_DIPERLUKAN':'GAGAL'});
  }
}
