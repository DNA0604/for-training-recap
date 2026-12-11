# Uji coba Vercel tahap 1

Proyek ini menampilkan login demonstrasi dan Beranda Monitoring Pelatihan Pegawai. Tombol Masuk ke demo membuka Beranda di tab yang sama. Beranda mengambil data sintetis dari fungsi `GET /api/beranda`. Ringkasan dan Daftar Program memakai hasil pemuatan yang sama.

Tahap ini memakai data sintetis dan penyimpanan browser untuk navigasi demo. Integrasi Google Login, sesi aplikasi, dan koneksi ke spreadsheet dijadwalkan untuk tahap terpisah menggunakan salinan GAS.

## Pratinjau lokal

Jalankan `npm run preview --prefix vercel-preview` dari root repository, lalu buka alamat lokal port 3000. Rute frontend dan fungsi API yang sama digunakan saat pengujian lokal.

## Deployment uji di Vercel

Buat proyek uji terpisah untuk branch `feat/vercel-tahap-1`. Tetapkan **Root Directory** ke `vercel-preview` dan **Framework Preset** ke **Other**. Konfigurasi dalam folder memilih `public` untuk berkas statis dan `api/beranda.js` untuk fungsi server. Setelan Build Command dan variabel lingkungan dapat dibiarkan kosong untuk tahap ini.

Jika memakai Vercel CLI, gunakan working directory `vercel-preview` pada branch yang sama setelah masuk ke akun Vercel. Perintah `vercel` membuat preview deployment.

Setelah deployment, buka halaman awal pada desktop dan ponsel. Pilih Masuk ke demo, periksa angka dan agenda, lalu pindah ke Daftar Program dan kembali ke Ringkasan. Uji juga dengan memuat ulang Beranda dan menekan Keluar dari demo.
