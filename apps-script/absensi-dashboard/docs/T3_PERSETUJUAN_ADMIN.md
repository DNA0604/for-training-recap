# T3 — Persetujuan Admin dan notifikasi

Admin Pelatihan membuka **Manajemen Akses → Permohonan Akses**. Pilih **Ambil** untuk menangani permohonan. Admin yang mengambilnya dapat meminta perbaikan, menolak, atau menyetujui. Admin Utama dapat mengambil alih. Permintaan perbaikan dan penolakan wajib menyertakan catatan yang dapat dibaca pemohon. Perbaikan yang dikirim pemohon kembali ke status Menunggu verifikasi dengan penangan yang sama.

Persetujuan pendaftaran membuat akun aktif yang tertaut ke identitas Google terverifikasi dengan peran Petugas Kelas atau Pengajar sesuai permohonan. Program/Jenjang yang diminta adalah informasi untuk Admin. Tetapkan penugasan Petugas Kelas atau sesi Pengajar lewat alur yang sudah tersedia. Persetujuan reaktivasi mengaktifkan ID pengguna yang sama. Peran dan penugasan yang masih aktif berlaku kembali. Reaktivasi akun dengan peran Admin memerlukan Admin Utama.

Pemohon dapat memuat ulang status di halaman **Ajukan Akses** dan membuka riwayatnya lagi melalui Google. Keputusan dan notifikasi email tercatat bersama perubahan akses. Jika transaksi terhenti, pemilik menyelesaikannya melalui **Periksa / Pulihkan Transaksi Akses** di panel spreadsheet. Pemulihan memakai data transaksi yang sama untuk mencegah duplikasi akun, riwayat, dan antrean email.

## Notifikasi email

Setelah keputusan tercatat, notifikasi menunggu di `Antrian_Email`. Pemilik spreadsheet dapat membuka panel **Manajemen Akses Panitia** dan memilih **Kirim notifikasi tertunda**. Satu pengiriman memproses hingga 20 email sesuai kuota harian. Google dapat meminta otorisasi MailApp saat pertama kali digunakan. Email memuat status dan tautan ke Ajukan Akses. Catatan keputusan tersedia setelah pemohon masuk dengan Google.

Status `mengirim` dan `perlu_diperiksa` memerlukan pemeriksaan oleh pemilik sebelum penanganan ulang karena pengiriman mungkin sudah diterima meskipun hasilnya belum tercatat.

## Pemasangan dan uji pada salinan

1. Pastikan fondasi T1 siap, login Google aktif, dan alur Ajukan Akses T2 telah diuji.
2. Ganti **Akses.gs** dengan versi T3 dan terbitkan versi baru dari deployment salinan.
3. Dari akun baru, ajukan akses. Dari sesi Admin, ambil dan minta perbaikan. Buka ulang Ajukan Akses sebagai pemohon, kirim perbaikan, lalu setujui sebagai Admin. Uji login akun tersebut dan tetapkan penugasan lewat alur yang sesuai.
4. Ulangi dengan permohonan yang ditolak dan akun lama nonaktif yang sudah tertaut. Periksa bahwa penolakan tercatat tanpa membuat akun dan reaktivasi memakai ID pengguna lama.
5. Uji pengiriman dari panel pemilik dengan alamat uji yang dikuasai, lalu periksa catatan antrean dan isi email yang diterima.

Tes lokal menyimulasikan Google OAuth, penulisan spreadsheet, dan MailApp. Verifikasi deployment diperlukan untuk ketiga layanan tersebut.
