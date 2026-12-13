# Uji coba Vercel tahap 2

Frontend Vercel masuk dengan Google dan memuat Beranda dari salinan Google Apps Script. Proyek tahap 1 tetap berada di branch `feat/vercel-tahap-1`. Tahap 2 memakai proyek Vercel terpisah dan salinan spreadsheet untuk uji.

## Siapkan salinan GAS

1. Konfirmasi spreadsheet utama dan spreadsheet akses adalah salinan dengan data uji. Di proyek GAS salinan, pasang **Akses.gs** dan tambahkan script **VercelUji.gs** dari branch `feat/vercel-tahap-2`. Pertahankan konfigurasi Google dan jalur login GAS yang sudah bekerja untuk salinan tersebut.
2. Jika tab **Jenjang** sudah tersalin tetapi status migrasinya belum tersedia, ganti **Jenjang.gs** dari branch yang sama. Buka **Manajemen Pelatihan → Persiapan Struktur Jenjang → Verifikasi Struktur Salinan** di spreadsheet utama salinan. Panel memeriksa relasi dan mencatat status verifikasi di properti proyek untuk ID salinan. Setelah berhasil, daftarkan akun penguji dan tautkan identitas Google melalui login salinan GAS. Integrasi tahap ini menerima akun yang sudah aktif dan tertaut.
3. Di Google Cloud, siapkan OAuth Client bertipe Web application untuk uji. Tambahkan redirect URI `https://NAMA-PROYEK-UJI.vercel.app/api/callback`. Gunakan nama domain aktual dari proyek Vercel tahap 2. Jika OAuth berstatus Testing, tambahkan akun penguji ke daftar test users.
4. Buat kunci baru 64 digit heksadesimal, misalnya dengan `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. Simpan melalui pengaturan, di luar repository dan percakapan.
5. Pada **Apps Script → Project Settings → Script Properties** salinan, isi `VERCEL_UJI_CONFIG` dengan JSON berikut dan ganti semua nilai contoh.

```json
{
  "id_database": "ID_SPREADSHEET_UTAMA_SALINAN",
  "secret": "KUNCI_HEKSADESIMAL_64_DIGIT",
  "client_id": "CLIENT_ID_UJI.apps.googleusercontent.com",
  "client_secret": "CLIENT_SECRET_UJI",
  "callback": "https://NAMA-PROYEK-UJI.vercel.app/api/callback"
}
```

6. Setelah login native salinan berhasil, pasang **Code.gs** terbaru dari branch tahap 2. Dengan **VercelUji.gs** terpasang, halaman browser GAS menampilkan pesan **Backend uji Monitoring Pelatihan. Buka halaman masuk di Vercel.** Menu pemilik di spreadsheet tetap tersedia.
7. Perbarui versi deployment salinan dengan **Execute as Me** dan **Only myself**. Buka URL GAS salinan untuk memeriksa pesan tersebut. Setelah isi salinan ditinjau, edit deployment uji yang sama dan pilih **Anyone** agar server Vercel dapat menghubungi API. API memverifikasi tanda tangan dan menerima operasi masuk, callback, Beranda, dan keluar. Mode login panitia harus aktif.

## Siapkan proyek Vercel tahap 2

Gunakan branch `feat/vercel-tahap-2` dan **Root Directory** `vercel-preview`, atau jalankan Vercel CLI dari folder itu. Tetapkan **Framework Preset** ke **Other**. Siapkan nama alias baru agar demo tahap 1 bisa tetap dipakai. Pada Environment Variables proyek Vercel, masukkan:

- `GAS_PREVIEW_URL` dengan alamat `/exec` milik salinan GAS.
- `GAS_PREVIEW_SECRET` dengan kunci heksadesimal yang sama dengan `secret` di Script Properties.

Setel variabel untuk jenis deployment yang akan diuji, lalu deploy. Buka domain yang sama dengan callback OAuth. Pengujian lokal terhadap UI menggunakan `npm run preview --prefix vercel-preview`. Login Google penuh memerlukan HTTPS dan redirect URI yang telah didaftarkan.

## Uji penerimaan

- Buka `/beranda` tanpa sesi dan pastikan alur kembali ke halaman masuk.
- Masuk dengan Admin dan Petugas Kelas atau Pengajar yang ada di salinan. Bandingkan program dan agenda dengan Beranda GAS masing-masing akun.
- Klik Keluar, lalu pastikan Beranda kembali meminta login.
- Catat waktu sampai halaman tampil dan total waktu sampai ringkasan terlihat. Bandingkan dengan log `muatBerandaIndex` pada GAS salinan.

### Ukur waktu pemuatan Beranda

Gunakan `Akses.gs`, `VercelUji.gs`, dan deployment Vercel terbaru dari branch ini. Saat login aktif, buka **Network** pada alat pengembang browser lalu muat ulang Beranda. Pilih permintaan `/api/beranda` dan lihat header respons **Server-Timing**. Durasi ditampilkan dalam milidetik.

- `vercel_gas` mencakup panggilan dari Vercel sampai respons GAS selesai dibaca, termasuk pengalihan Google.
- `vercel_region` menunjukkan lokasi Vercel Function jika informasi lokasi tersedia. `gas_post` mengukur waktu sampai header dari endpoint GAS diterima. `gas_result` mengukur pengambilan JSON dari Google setelah pengalihan.
- `gas` mencakup waktu kerja di handler GAS, termasuk pemeriksaan koneksi dan pengesahan permintaan.
- `gas_auth` mencakup penyiapan panggilan dan pemeriksaan sesi akun. `gas_data` mencakup pemeriksaan izin fungsi, pembacaan data, dan penyusunan Beranda.
- Kolom **Time** di Network juga mencakup perjalanan antara browser dan Vercel.

Ulangi dengan akun yang sama agar hasil dapat dibandingkan. Rincian GAS tersedia melalui respons Beranda yang berhasil, termasuk saat log Executions tidak tampil.

Untuk menguji penempatan Vercel Function di Singapura, jalankan `npx vercel deploy --prod --regions sin1` dari folder `vercel-preview` yang sudah terhubung ke proyek uji. Bandingkan median lima pengukuran pada region lama dan Singapura dengan perangkat, akun, dan kondisi cache yang sama. Selisih `vercel_gas` dengan `gas` mengukur waktu panggilan di luar handler GAS.

Untuk memeriksa cache, buka tab **Preview** pada permintaan `/api/beranda` dan cari `diagnostik_otorisasi`. Nilai `jalur` menunjukkan apakah permintaan memakai `cache` atau membaca `direktori`. Detail pada `cache` mencatat hasil baca, batas usia, serta hasil pengiriman ke penyimpanan jika dijalankan. Nilai `simpan: "dikirim"` berarti CacheService menerima penulisan. Keberadaan entri dicek saat permintaan berikutnya. Pengukuran ini tersedia setelah memasang versi terbaru `Akses.gs` dan `VercelUji.gs` pada deployment GAS salinan.
