# T5 — Pengajar dan peserta

## Pengajar sesi

Admin membuka **Pengelolaan → Pengajar Sesi**. Sesi dapat memiliki satu Pengajar Utama dan sampai lima Pendamping. Setiap perubahan menyimpan seluruh daftar sekaligus. Pengajar yang sama dapat ditugaskan pada lebih dari satu sesi. Jika waktunya bertumpang tindih pada tanggal yang sama, aplikasi menampilkan sesi yang bentrok dan meminta alasan sebelum menyimpan. Penugasan lama dengan satu Pengajar tetap terbaca sebagai Pengajar Utama.

Pengajar Utama dan Pendamping dapat membuka sesi yang ditugaskan dan menyimpan penilaian peserta atas nama masing-masing. Admin dapat memeriksa penilaian Pendamping pada riwayat evaluasi peserta. Rekap nilai akhir tetap memakai penilaian Pengajar Utama sesuai aturan satu sumber nilai Pengajar per sesi yang sudah digunakan. Penggabungan nilai dari beberapa Pengajar memerlukan aturan penilaian tersendiri.

## Pendaftaran dan koreksi peserta

Nama dan unit kerja wajib. NIP dan email opsional. Bila diisi, NIP baru tetap berupa teks 18 digit. Sistem mencari identitas lama berdasarkan NIP, lalu email. Nama dan unit yang cocok setelah dinormalisasi memunculkan peringatan kemungkinan duplikat sebelum peserta baru dibuat. Peserta tetap memakai satu ID permanen dan satu keikutsertaan per program.

Petugas Kelas dapat mencari peserta di Program/Jenjang pilihannya, membuat pratinjau, serta mengimpor ke Jenjang yang ditugaskan. Admin menangani kecocokan identitas di luar cakupan Petugas. Petugas dapat memilih **Ajukan koreksi** pada baris peserta. Admin membuka **Peserta Program → Pengajuan Koreksi Peserta** dan menyetujui atau menolak dengan alasan. Riwayat perubahan identitas tersedia bagi Admin atau Petugas dengan cakupan yang sesuai.

## Arsip dan pembatalan

Admin dapat mengarsipkan peserta dari daftar Peserta Program dan mengaktifkannya kembali dari **Identitas Peserta di Database**. Arsip menyembunyikan peserta dari daftar peserta operasional dan presensi baru. Keikutsertaan dan riwayat tetap tersimpan. Admin membatalkan sesi dari **Pengelolaan**. Sesi yang dibatalkan tetap dapat dibuka untuk melihat catatan historis. Sistem menolak operasi baru seperti penerbitan QR, presensi, dan penugasan Pengajar.

## Pemasangan dan uji pada salinan

1. Cadangkan spreadsheet utama, akses, dan penilaian yang dipakai salinan.
2. Ganti tujuh file **Akses.gs**, **Code.gs**, **Evaluasi.gs**, **Hapus.gs**, **NilaiAkhir.gs**, **Pengelolaan.html**, dan **Peserta.html** dari cabang T5.
3. Muat ulang spreadsheet utama salinan. Sebagai pemilik, jalankan **Manajemen Pelatihan → Siapkan Struktur T5**. Menu menambahkan kolom `Peserta.email`, `Peserta.status`, dan `Sesi.status_sesi` tanpa mengisi ulang baris lama. Terbitkan versi deployment salinan.
4. Uji Pengajar Utama dan Pendamping, termasuk benturan dengan dan tanpa alasan. Uji impor tanpa NIP, pencocokan email, batas Jenjang Petugas dan duplikat yang perlu konfirmasi.
5. Uji pengajuan koreksi dari Petugas dan putuskan dari Admin terpisah. Arsipkan peserta uji dan batalkan sesi uji, lalu pastikan catatan lama masih dapat dibuka.

T4 belum membaca peristiwa `Pengajar_Sesi` skema 2. Jika T5 sudah menulis penugasan baru, menyalin kode T4 saja akan membuat jurnal tidak terbaca. Simpan cadangan sebelum uji deployment untuk keperluan pemulihan.
