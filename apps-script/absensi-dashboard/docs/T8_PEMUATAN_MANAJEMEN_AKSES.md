# T8 — Pemuatan Manajemen Akses

| Aksi pada deployment T7 | Total | Otorisasi | Isi RPC |
|---|---:|---:|---:|
| Buka Manajemen Akses | 7.486 ms | 213 ms | 7.273 ms |
| Pindah halaman Riwayat Perubahan Akses | 1.477 ms | 224 ms | 1.253 ms |
| Muat Audit | 7.380 ms | 393 ms | 6.987 ms |
| Pindah halaman Audit | 3.217 ms | 251 ms | 2.966 ms |

Waktu terbesar pada sampel ini berada di isi RPC. Selisih antaraksi dapat dipengaruhi keadaan layanan Google dan filter yang digunakan.

- Direktori awal menampilkan akun, penugasan dan halaman pertama riwayat tanpa membaca tab Permohonan dan Riwayat Permohonan. Panel permohonan menyusul otomatis melalui RPC tersendiri. Saat kosong, pembacaan riwayat permohonan dilewati.
- Audit dengan satu sumber membaca jurnal yang dipilih. Filter Semua masih membaca seluruh sumber yang tersedia agar urutan dan jumlah halaman tetap lengkap.
- Riwayat Perubahan Akses tetap memvalidasi data dari spreadsheet dan hanya membalik urutan 10 baris di halaman yang diminta.
- Log `WAKTU` mencatat waktu menunggu lock, pembacaan direktori/Jenjang, pembacaan permohonan dan catatannya, pembacaan riwayat akses serta tiap sumber Audit dan pengurutan hasil.

Ganti **Akses.gs** dan **Operasional.gs** pada salinan T7. Setelah terbit, ukur empat aksi di atas dengan akun dan data yang sama. Untuk Audit, ukur **Semua** dan satu sumber secara terpisah. Bandingkan beberapa pengulangan per aksi. Pengujian lokal memverifikasi pengurangan pembacaan serta kesetaraan hasil. Waktu Apps Script T8 memerlukan pengukuran di deployment.
