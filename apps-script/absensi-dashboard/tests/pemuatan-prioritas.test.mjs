import test from 'node:test';import assert from 'node:assert/strict';
import {loadingHarness,instrumentLoading} from './support/pemuatan-audit-harness.mjs';

test('management participant summary returns identical data with fewer source reads and no writes',()=>{
 const h=loadingHarness(100),c=h.t.c,spy=instrumentLoading(h),old=c.pembacaanRinganAkses_,beforeWrites=h.t.h.writes.length;
 c.pembacaanRinganAkses_=name=>name==='muatRingkasanPesertaIndex'?false:old(name);
 spy.reset();const before=h.call(h.admin,'muatRingkasanPesertaIndex','PRG001'),countsBefore=spy.snapshot();
 c.pembacaanRinganAkses_=old;spy.reset();const after=h.call(h.admin,'muatRingkasanPesertaIndex','PRG001'),countsAfter=spy.snapshot();
 assert.deepEqual(after,before);assert.equal(after.peserta.length,10);assert.equal(after.total,101);
 const reads=counts=>Object.entries(counts).filter(([k])=>/\/get(Values|Formulas)$/.test(k)).reduce((n,[,v])=>n+v,0);
 assert.ok(reads(countsAfter)<reads(countsBefore));assert.equal(h.t.h.writes.length,beforeWrites);assert.equal(c.bacaanPermintaanAkses_,null);
});
test('summary snapshots expire at request exit; source and directory changes remain live',()=>{
 const h=loadingHarness(),c=h.t.c;h.call(h.admin,'muatRingkasanPesertaIndex','PRG001');
 h.t.h.patch('Peserta','PST001','id_peserta',{nama_pegawai:'AAA Nama terbaru'});
 assert.equal(h.call(h.admin,'muatRingkasanPesertaIndex','PRG001').peserta[0].nama,'AAA Nama terbaru');
 assert.throws(()=>h.call(h.staff,'muatRingkasanPesertaIndex','PRG001'),/Admin|DITOLAK/);
 const user=h.t.access.records('Pengguna').find(u=>u.peran==='admin_pelatihan');h.t.access.patch('Pengguna',user.id_pengguna,'id_pengguna',{status:'nonaktif'});
 assert.throws(()=>h.call(h.admin,'muatRingkasanPesertaIndex','PRG001'),/SESI_BERAKHIR/);assert.equal(c.bacaanPermintaanAkses_,null);
});

test('Peserta opens with the same permitted program and Jenjang choices using header-only reads',()=>{
 const h=loadingHarness(),spy=instrumentLoading(h);
 for(const actor of [h.admin,h.staff]){
  const full=h.call(actor,'muatAwalIndex');spy.reset();
  const compact=h.call(actor,'muatAwalIndex','peserta'),reads=spy.snapshot();
  assert.deepEqual(compact,{...full,data:{...full.data,sesi:[]}});
  assert.equal(reads['main/Sesi/getValues'],undefined);
  assert.equal(reads['main/Keikutsertaan/getValues'],undefined);
 }
});

test('Pending transaction inspection shares reads in one request and sees later status changes',()=>{
 const h=loadingHarness(),c=h.t.c,spy=instrumentLoading(h),allow=c.pembacaanRinganAkses_;
 const row={id_riwayat:'RV-UJI',jenis_data:'Sesi',id_referensi:'SES001',jenis_tindakan:'edit_data',id_transaksi_perubahan:'TX-UJI',nilai_sesudah:'{}'};
 h.append('Riwayat_Validasi',{...row,status_transaksi:'PENDING'});
 const writes=h.t.h.writes.length;
 c.pembacaanRinganAkses_=name=>name!=='muatPenghapusanTertundaIndex'&&allow(name);
 spy.reset();const expected=h.call(h.admin,'muatPenghapusanTertundaIndex'),old=spy.snapshot();
 c.pembacaanRinganAkses_=allow;
 spy.reset();const actual=h.call(h.admin,'muatPenghapusanTertundaIndex'),next=spy.snapshot();
 assert.deepEqual(actual,expected);assert.equal(actual.transaksi_lain[0].program,'PRG001');
 for(const sheet of ['Jenjang','Sesi','Keikutsertaan']){
  const key='main/'+sheet+'/getValues';assert.ok(old[key]>1);assert.equal(next[key],1);
 }
 assert.equal(h.t.h.writes.length,writes);
 h.append('Riwayat_Validasi',{...row,id_riwayat:'RV-UJI-S',status_transaksi:'SELESAI'});
 assert.deepEqual(h.call(h.admin,'muatPenghapusanTertundaIndex').transaksi_lain,[]);
 assert.throws(()=>h.call(h.staff,'muatPenghapusanTertundaIndex'),/DITOLAK/);
 assert.equal(c.bacaanPermintaanAkses_,null);
});
