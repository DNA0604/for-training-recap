# T1 — Fondasi akses

Paket ini melanjutkan Tahap 7 pemuatan data. Seluruh perubahan aplikasi berada di `Akses.gs`, termasuk panel Manajemen Akses yang dipakai web dan spreadsheet.

- Pemilik dapat menyiapkan tab baru `Peran_Pengguna`, `Permohonan`, `Riwayat_Permohonan`, `Audit_Aplikasi`, `Antrian_Email`, `Log_Kesalahan`, dan `Pengaturan_Aplikasi`. Penyiapan ulang aman. Data dan header pada tab akses lama dipertahankan.
- Akun warisan tetap memakai `Pengguna.peran`. T1 membaca peran efektif saat validasi direktori dan menyimpannya di cache versi 2. Semua sesi masih memakai peran utama. Cakupan Jenjang dan sesi dihitung melalui fungsi bersama, dengan pembacaan Jenjang Admin yang tetap dapat ditunda di jalur cepat.
- Pemilik spreadsheet menjadi Admin Utama awal. Setelah fondasi disiapkan, hanya Admin Utama yang dapat membuat atau mengubah akun Admin melalui pengelolaan akun. Admin Utama aktif dapat mengalihkan jabatan lewat aplikasi. Pemilik teknis dapat menetapkan kembali jabatan lewat panel spreadsheet.
- Alih dan pemulihan jabatan memakai transaksi multi-baris dengan snapshot sebelum dan sesudah, kunci, ID permintaan, verifikasi baris, pembaruan versi direktori, dan audit bertanda tangan. `Riwayat_Akses` hanya menampung tanda terima transaksi direktori. Audit jabatan berada di `Audit_Aplikasi`.
- Apabila transaksi terhenti, buka panel pemilik di spreadsheet dan gunakan **Periksa / Pulihkan Transaksi Akses**. Pemulihan melanjutkan baris yang belum tersimpan dan memeriksa snapshot sebelum meneruskan. Akun, permohonan, dan tab baru sebaiknya dikelola melalui aplikasi setelah fondasi diaktifkan.

## Pasang dan verifikasi di salinan

1. Cadangkan database pelatihan, buku akses, dan buku penilaian. Siapkan salinan dengan konfigurasi yang menunjuk ke data uji.
2. Ganti **Akses.gs** dengan berkas dari cabang T1. Buka **Manajemen Pelatihan → Manajemen Akses Panitia** dari spreadsheet dengan akun pemilik. Pilih **Siapkan Fondasi Akses** setelah direktori akses berstatus siap.
3. Buat versi deployment baru untuk salinan. Uji alih jabatan dengan dua Admin, akses Petugas pada Jenjang yang ditugaskan, dan pemulihan oleh pemilik teknis.
4. Jika perlu kembali ke Tahap 7, selesaikan transaksi tertunda dengan versi T1 terlebih dahulu dan nonaktifkan login selama perpindahan. Tahap 7 mengabaikan tab baru dan kembali ke aturan Admin lama yang memberi kewenangan pengelolaan akun kepada semua Admin. Riwayat baru tetap ada di spreadsheet.

T1 belum menjalankan pendaftaran mandiri, perpindahan peran, notifikasi email, atau backup terjadwal. Google OAuth, pengujian browser, dan perilaku pada deployment asli perlu verifikasi tersendiri.
