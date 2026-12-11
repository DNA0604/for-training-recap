const program = [
  { nama: 'Pelatihan Pengelolaan Layanan Digital', kategori: 'Teknis', status: 'Berlangsung', peserta: 24, sesi: 4 },
  { nama: 'Pelatihan Komunikasi Publik', kategori: 'Sosial Kultural', status: 'Dijadwalkan', peserta: 18, sesi: 3 },
  { nama: 'Pelatihan Pengembangan Tim', kategori: 'Manajerial', status: 'Selesai', peserta: 22, sesi: 3 },
];

const agenda = [
  { nama: 'Pemetaan kebutuhan layanan', program: program[0].nama, hari: 'Hari 1', waktu: '09.00–10.30 WIB' },
  { nama: 'Praktik pengelolaan layanan', program: program[0].nama, hari: 'Hari 2', waktu: '09.00–11.00 WIB' },
];

export default function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ sukses: false });
  }
  return res.status(200).json({
    sukses: true,
    ringkasan: {
      program: program.length,
      aktif: program.filter((p) => p.status === 'Berlangsung').length,
      peserta: program.reduce((total, p) => total + p.peserta, 0),
      sesi: program.reduce((total, p) => total + p.sesi, 0),
    },
    program,
    agenda,
  });
}
