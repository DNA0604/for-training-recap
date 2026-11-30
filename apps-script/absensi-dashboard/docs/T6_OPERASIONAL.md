# T6 — Operasional

## Ekspor dan audit

Admin Pelatihan dapat mengekspor Peserta Program ke CSV atau Excel. Petugas Kelas memilih Program dan Jenjang penugasannya terlebih dahulu. Server memeriksa cakupan terbaru dan mencatat ekspor sebelum mengembalikan data. Browser membuat berkas unduhan. Format Excel menyimpan NIP sebagai teks. Jika membuka CSV di Excel, impor kolom NIP sebagai teks.

Unduhan CSV statistik Monitoring dan PDF laporan pada dashboard ikut dicatat saat fondasi akses aktif. Hak akses statistik dan laporan mengikuti aturan yang sudah dipakai.

Pada **Manajemen Akses → Operasional**, Admin dapat membuka Audit Log, Log Kesalahan, dan Antrean Email. Audit Log menggabungkan lima jurnal sumber saat dibuka. Log Kesalahan menyimpan hingga 2.000 entri dengan pesan kategori seperti galat aplikasi, gangguan layanan, atau kuota. Argumen, token, dan isi galat asli tidak disimpan di tab tersebut. Admin Utama dapat melihat Google Subject ID dari Daftar Akun. Setiap tampilan dicatat tanpa menulis nilai Subject ID ke audit.

## Email

Keputusan permohonan dan perubahan penugasan Pengajar yang tercatat di T6 menghasilkan notifikasi. Pengiriman berlangsung dari akun pemilik di luar ScriptLock, dengan maksimal 20 email per proses sesuai kuota MailApp. Isi email memakai pesan tetap dan tautan aplikasi.

Admin dapat memilih **Kirim ulang** untuk hasil yang perlu diperiksa. Sebelum mengantrekan ulang, periksa apakah penerima sudah mendapat email. Setelah status `mengirim` bertahan 15 menit, percobaan tersebut dapat diperiksa dan diantrekan ulang. Maksimal tiga percobaan per notifikasi. Pemilik dapat mengirim antrean langsung melalui panel **Manajemen Akses Panitia** pada spreadsheet.

## Cadangan

Pemilik dapat membuat cadangan di folder pribadi melalui **Manajemen Pelatihan → Cadangkan Spreadsheet Sekarang**. Satu paket berisi database utama, spreadsheet akses, dan spreadsheet penilaian. Paket selesai untuk bulan yang sama digunakan kembali. Jika penyalinan terputus, folder sementara dapat diperiksa dari Drive. Salinan lama tidak dihapus otomatis. Keputusan D5 mengenai folder bukti masih terbuka.

**Aktifkan Jadwal Operasional T6** membuat dua jadwal milik pemilik. Antrean email diperiksa tiap jam. Tiga spreadsheet dicadangkan setiap tanggal 1 sekitar pukul 02.00 WIB. Pemasangan ulang menu memakai jadwal yang sudah ada. Gunakan **Hentikan Jadwal Operasional T6** untuk menghentikan kedua jadwal.

## Pemasangan dan uji pada salinan T5

1. Ganti **Akses.gs**, **Code.gs**, **Evaluasi.gs**, **Laporan.gs**, **Index.html**, dan **Peserta.html**. Tambahkan file skrip baru **Operasional.gs**.
2. Terbitkan versi baru deployment salinan. Sebagai Admin dan Petugas, uji ekspor di dalam serta di luar cakupan. Periksa catatan ekspor dari panel Audit Log.
3. Uji antrean pada salinan dengan alamat uji yang dikuasai. Sebagai pemilik, otorisasi MailApp dan uji pengiriman manual. Periksa hasil di antrean.
4. Sebagai pemilik, uji cadangan manual. Pastikan tiga salinan ada dalam folder pribadi pemilik. Jika kedua alur sudah sesuai, jalankan menu **Aktifkan Jadwal Operasional T6** pada salinan dan setujui izin Drive serta pengelolaan pemicu jika diminta.
