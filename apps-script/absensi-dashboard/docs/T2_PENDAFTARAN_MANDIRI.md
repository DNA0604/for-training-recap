# T2 — Pendaftaran mandiri dan reaktivasi

T2 melanjutkan fondasi akses T1. Semua perubahan Apps Script berada di `Akses.gs`. Tombol **Ajukan Akses** tersedia di halaman masuk setelah fondasi T1 dan login Google aktif.

- OAuth memakai konfigurasi Google yang sama, dengan tujuan permohonan khusus dan pemeriksaan PKCE, state, nonce, serta email terverifikasi. Akun aktif yang terhubung diarahkan kembali ke login. Akun aktif yang belum terhubung diarahkan ke Verifikasi Akun. Akun nonaktif hanya dapat mengajukan reaktivasi bila email dan identitas Google cocok.
- Pemohon memakai token bertanda tangan selama 30 menit, terikat kunci browser. Token berada di memori halaman. Setelah memuat ulang halaman, masuk kembali untuk melihat status. Gerbang pemohon terpisah dari gerbang panitia dan hanya menampilkan permohonan milik identitas yang terverifikasi.
- Pemohon baru memilih Petugas Kelas atau Pengajar dan menuliskan Program/Jenjang yang diminta. Teks ini menjadi bahan verifikasi Admin. Permohonan reaktivasi memakai peran akun lama. Pengajuan tidak mengubah status akun atau memberi izin.
- Batasnya satu permohonan aktif dan maksimal tiga pengajuan baru per 24 jam per identitas. Pemohon dapat membatalkan sebelum ada penangan, memperbaiki ketika diminta, atau mengajukan ulang setelah ditolak.
- Penyimpanan memakai `Permohonan` dan `Riwayat_Permohonan`. Setiap perubahan memiliki ID permintaan dan snapshot pemulihan sementara di Script Properties. Bila penulisan terputus, permintaan berikutnya dari identitas yang sama menyelesaikan perubahan tanpa menggandakan baris. T3 perlu membaca dan menyelesaikan rencana pemulihan pemohon dalam ScriptLock sebelum mengubah status permohonan.

## Pemasangan dan pemeriksaan

1. Pada salinan, pastikan **Siapkan Fondasi Akses** pada T1 sudah dijalankan dan login Google aktif.
2. Ganti **Akses.gs** dari cabang T2 dan terbitkan versi deployment baru.
3. Buka **Ajukan Akses** dari halaman masuk. Uji dengan akun Google baru, akun aktif, dan akun nonaktif yang sudah tertaut. Periksa bahwa akun baru tetap berada di halaman permohonan dan tidak dapat membuka dashboard.
4. Uji pengiriman, buka ulang status dalam tab baru setelah login Google, lalu batalkan permohonan sebelum ada penangan.

Google OAuth dan akses pengguna di luar domain perlu diuji di deployment. Persetujuan Admin dan notifikasi masuk tahap berikutnya. Untuk kembali ke T1, selesaikan penulisan tertunda terlebih dahulu. Data permohonan tersimpan di tab fondasi.
