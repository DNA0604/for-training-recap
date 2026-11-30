# T4 — Peran ganda dan perpindahan peran

Admin membuka **Manajemen Akses → Daftar Akun → Peran tambahan** untuk menambah atau mencabut peran. Admin Utama mengelola peran tambahan Admin Pelatihan dan perubahan peran pada akun yang sudah memiliki hak Admin. Peran utama masih diatur melalui **Edit Akun**. Akun lama tanpa baris `Peran_Pengguna` memakai peran utama hingga ditambahkan peran lain.

Saat baru masuk dengan Google, sesi memakai peran utama. Pemilik akun dengan beberapa peran dapat memilih **Peran aktif** lalu **Ganti Peran** dan membuka Beranda dengan peran tersebut tanpa login ulang. Sesi tetap memiliki tenggat empat jam sejak login. Tab lain dengan sesi yang sama perlu dimuat ulang. Jika peran yang sedang dipakai dicabut, sesi itu berakhir. Sesi lain yang memakai peran yang masih tersedia dapat diteruskan.

- Petugas Kelas melihat Program/Jenjang yang ditugaskan melalui Manajemen Akses.
- Pengajar melihat sesi mengajar yang ditugaskan melalui Kelola Pengajar.
- Admin Pelatihan mendapat akses Admin selama peran aktifnya Admin Pelatihan.

Pemberian peran tambahan dan penugasan adalah tindakan terpisah. Penugasan yang masih aktif disimpan dan kembali berlaku jika peran diberikan lagi. Pergantian peran dicatat dengan tanda tangan di `Audit_Aplikasi`. Pengelolaan peran dicatat di `Riwayat_Akses` dan memakai pemulihan transaksi yang sama dengan T1–T3.

## Pemasangan pada salinan T3

1. Pastikan fondasi T1 sudah disiapkan. Ganti **Akses.gs** dan **Evaluasi.gs**, lalu terbitkan versi deployment salinan.
2. Berikan satu peran tambahan Petugas Kelas pada akun Admin uji. Tetapkan satu Jenjang kepada akun tersebut.
3. Masuk sebagai Admin uji, buka tab kedua, lalu ganti peran ke Petugas Kelas. Pastikan akses Admin hilang dan hanya Jenjang yang ditugaskan terlihat.
4. Dari sesi Admin terpisah, cabut peran Petugas Kelas untuk akun uji tersebut. Pastikan sesi Petugas berakhir dan login baru memakai peran utama.
5. Ulangi dengan peran tambahan Pengajar dan satu sesi mengajar. Pastikan cakupan sesi mengikuti penugasan Pengajar.
6. Untuk kembali ke versi T3, nonaktifkan login dari panel pemilik untuk mengakhiri sesi T4, selesaikan transaksi akses tertunda, pasang kembali kedua file T3, lalu aktifkan kembali login.

Cache direktori tetap memakai skema 2 dan menyimpan daftar peran efektif. Peran aktif dibaca dari sesi tersimpan. Saat cache aktif, perubahan melalui panel segera membatalkan cache. Edit langsung di spreadsheet masih mengikuti TTL yang sudah berlaku.
