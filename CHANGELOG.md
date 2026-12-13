# Changelog

## Verifikasi Struktur Jenjang untuk salinan GAS

Pemilik dapat memverifikasi struktur Jenjang yang sudah ada melalui panel Persiapan Struktur Jenjang. Status verifikasi tersimpan untuk ID spreadsheet salinan setelah pemeriksaan struktur, relasi, dan transaksi lolos.

Panel membaca header saat dibuka dan menjalankan pemeriksaan lengkap saat pemilik memilih Verifikasi Struktur Salinan. Hasil yang terhambat menampilkan jumlah dan maksimal sepuluh temuan dengan nama tab serta nomor baris.

Pemeriksaan mengabaikan baris yang seluruh hasil selnya kosong, termasuk hasil kosong dari rumus template. Rumus tetap diperhitungkan saat memeriksa perubahan sumber. Baris yang berisi nilai dengan ID kosong tetap menjadi temuan.

## Integrasi login dan Beranda Vercel tahap 2
- Tambahkan jembatan GAS untuk login Google, Beranda baca-saja, dan keluar. Aktifkan melalui konfigurasi pada salinan GAS.
- Deployment uji dengan Code.gs dan VercelUji.gs menampilkan pesan singkat pada URL GAS dan menerima API bertanda tangan dari server Vercel.
- Pengguna mengonfirmasi Beranda Vercel tetap meminta login saat dimuat ulang setelah keluar.
- Tambahkan pengukuran waktu kerja GAS dan total panggilan dari Vercel ke GAS pada header respons Beranda.
- Pakai ulang koneksi spreadsheet dalam satu permintaan Vercel. Periksa tanda tangan sebelum membuka spreadsheet.
- Pada Beranda Vercel, baca data untuk ringkasan, daftar program, dan agenda. Pembacaan untuk indikator tindak lanjut dan penyusunan navigasi GAS tetap digunakan oleh Beranda native.
- Pengukuran di browser melaporkan 13,77 detik sebelum dua perubahan Beranda, 11,13 detik setelah pemakaian ulang koneksi, dan 9,40 detik setelah pembacaan diperingkas.
- Tampilkan durasi pemeriksaan sesi dan eksekusi Beranda di header respons Vercel untuk pengukuran dari browser.
- Tampilkan jalur cache atau direktori serta durasi tahapan otorisasi pada respons Beranda Vercel yang berhasil.
- Catat hasil baca dan simpan cache direktori. Pemeriksaan langsung mengambil alih saat pembacaan cache gagal.
- Uji deployment mengonfirmasi permintaan Beranda kedua memakai entri cache yang dibuat pada permintaan pertama.
- Ukur permintaan awal GAS dan pengambilan JSON setelah pengalihan. Sertakan lokasi Vercel Function pada respons Beranda ketika tersedia.
- Pakai ulang pembacaan konfigurasi dalam satu tahap pemeriksaan sesi dan baca ulang konfigurasi ketika masuk ke pemeriksaan di bawah lock.
- Pengukuran Beranda di Singapura dengan cache terpakai mencatat panggilan Vercel ke GAS 5,365 detik dan pemeriksaan sesi 213 ms.
- Uji TTL 60 detik pada GAS salinan mengonfirmasi cache masih dipakai pada usia 57,711 detik. Sampel mencatat panggilan Vercel ke GAS 4,493 detik dan pemeriksaan sesi 257 ms.
- Pakai ulang hasil pemeriksaan status migrasi Jenjang dalam satu pembacaan Beranda Vercel.

## Prototipe frontend Vercel
- Tambahkan halaman masuk demonstrasi, Beranda responsif, dan fungsi API berisi data simulasi pada folder vercel-preview.

## Pemuatan saat menyimpan catatan perilaku
- Gunakan kembali pembacaan Riwayat_Validasi sebelum penulisan. Pemeriksaan duplikat tugas menggunakan daftar sesi dan indikator yang telah dibaca.
- Tambahkan waktu tunggu lock, pemeriksaan transaksi, baca data, audit, simpan, dan verifikasi pada log WAKTU.

## Catatan perilaku dengan presensi manual
- Izinkan Catat Perilaku untuk peserta dengan status manual Hadir atau Terlambat. Terlambat Masuk dari presensi manual memakai jam datang aktual yang diisi pada catatan dan tetap memerlukan validasi.

## Pemuatan formulir Monitoring
- Catat Izin hanya memuat daftar peserta aktif, jadwal, serta ID dan versi kehadiran. Catat Perilaku memuat indikator dan daftar peserta dalam satu permintaan.

## 11 Desember 2026 — Daftar ulang akun dan akses Google
- Siapkan tautan OAuth saat halaman pendaftaran dimuat agar Daftar dengan Google langsung membuka pemilihan akun.
- Izinkan akun berstatus dihapus mendaftar ulang dengan identitas Google dan ID pengguna yang sama. Aktifkan peran utama terakhir. Penugasan dan peran tambahan lama perlu diberikan kembali.

## 11 Desember 2026 — Pemuatan pendaftaran akun
- Gunakan satu pembacaan awal Riwayat_Akses dalam lock pendaftaran mandiri. Verifikasi akun dan jurnal setelah penyimpanan tetap membaca data terbaru.

## 11 Desember 2026 — Pengelolaan status akun panitia
- Tambahkan Nonaktifkan Akun dan Hapus Akun pada kartu Edit Akun Panitia. Penghapusan hanya untuk akun nonaktif dan mempertahankan audit serta riwayat penugasan.

## 11 Desember 2026 — Pendaftaran akses langsung
- Tambahkan pilihan Admin Pelatihan, Petugas Kelas, dan Pengajar untuk akun Google baru. Pendaftaran mengaktifkan akun dan membuka sesi tanpa persetujuan.
- Catat aktivasi pada jurnal akses dan tutup permohonan pendaftaran sebelumnya untuk identitas yang sama.

## 6 Desember 2026 — Notifikasi Monitoring
- Gunakan dialog Hitung JP dengan pilihan Batal dan Hitung JP. Tampilkan hasil perhitungan serta kegagalan audit ekspor CSV melalui toast di tengah layar.

## 6 Desember 2026 — Pemuatan login dan Beranda
- Gunakan direktori yang sudah diperiksa saat menerbitkan sesi untuk akun Google tertaut. Gunakan kembali jadwal sesi saat menghitung status kehadiran di Beranda.
- Tambahkan pengukuran tahap callback login, pembacaan Kehadiran dan catatan, serta peringkasan Beranda.

## 2 Desember 2026 — Pemuatan Rekap Program
- Muat ringkasan Rekap dan tampilkan 50 peserta per halaman. Ambil rincian JP atau nilai saat diminta. Ekspor CSV tetap mencakup seluruh rekap.

## 2 Desember 2026 — Pemuatan Peserta Program
- Baca header Sesi pada daftar peserta dan susun respons akhir hanya untuk halaman terpilih.
- Gunakan satu pembacaan Riwayat_Validasi saat memeriksa penghapusan tertunda.

## 30 November 2026 — Tampilan login dengan foto gedung terbaru
- Gunakan foto gedung sebagai latar penuh dengan gradasi navy dan kredit kolaborasi di bagian bawah.

## 30 November 2026 — T8 pemuatan Manajemen Akses
- Muat panel permohonan setelah direktori.
- Baca satu jurnal saat Audit difilter menurut sumber dan tambahkan pengukuran per sumber.

## 30 November 2026 — Penyempurnaan tautan login T7
- Tampilkan Verifikasi Akun dan Ajukan Akses Login sebagai tautan teks di bawah Masuk dengan Google.

## 30 November 2026 — T7 UI Manajemen Akses
- Beri jarak antartombol, terutama pada tindakan di tabel dan dialog. Pisahkan kolom tautan dari tombol di kartu Tautan Masuk Aplikasi dan perjelas teks Buka Aplikasi.
- Tampilkan 10 baris per halaman pada Operasional, Penugasan Tercatat, dan Riwayat Perubahan Akses.

## 30 November 2026 — T6 Operasional
- Tambah ekspor Peserta Program sesuai cakupan, audit ekspor, audit gabungan, Log Kesalahan, dan Google Subject ID khusus Admin Utama.
- Pisahkan pengiriman email dari ScriptLock. Tambah antre ulang, notifikasi penugasan Pengajar, dan pemicu khusus pemilik.
- Tambah cadangan tiga spreadsheet ke folder pribadi dengan jadwal bulanan.
- Pengguna mengonfirmasi pengujian T5 berjalan tanpa kendala.

## 30 November 2026 — T5 Pengajar dan peserta
- Simpan penugasan Pengajar Utama dan Pendamping dalam satu peristiwa dengan pemeriksaan benturan jadwal.
- Terima NIP dan email opsional. Batasi impor dan pengajuan koreksi Petugas ke Program/Jenjang penugasan.
- Arsipkan peserta dan batalkan sesi sambil mempertahankan catatan lama.
- Pengguna mengonfirmasi T4 berjalan normal pada deployment.

## 30 November 2026 — T4 peran ganda
- Peran aktif tersimpan di sesi dan menentukan izin serta cakupan. Pengguna dapat berganti peran tanpa login ulang.
- Manajemen Akses mendukung penambahan dan pencabutan peran tambahan. Penugasan Jenjang serta Pengajar mengenali peran efektif.
- Pengguna mengonfirmasi pengujian T3 pada deployment berjalan tanpa kendala.

## 30 November 2026 — T3 persetujuan Admin
- Admin mengambil, meminta perbaikan, menolak atau menyetujui permohonan dari Manajemen Akses.
- Persetujuan menyimpan akun, hasil permohonan, riwayat dan antrean email dalam transaksi yang bisa dipulihkan.
- Pemohon dapat melihat hasil di Ajukan Akses. Pemilik spreadsheet dapat mengirim pemberitahuan dari panel Manajemen Akses Panitia.

## 29 November 2026 — T2 pendaftaran mandiri
- Pemohon cukup memilih peran. Program/Jenjang dan Keterangan opsional.
- Tambah halaman Ajukan Akses, OAuth pemohon, status permohonan, dan reaktivasi.
- Simpan perubahan di tab permohonan dengan ID permintaan dan pemulihan penulisan.

## 29 November 2026 — T1 fondasi akses
- Akses.gs: tab akses aditif, Admin Utama, pemulihan pemilik, transaksi multi-baris, audit jabatan dan cakupan sesi bersama.
- Tes T1 mencakup kompatibilitas akun lama, pembatasan Admin, pengulangan transaksi, pembatalan cache, dan pemulihan setelah kegagalan parsial.

## 2026-11-28 — correction list without large reads and lazy Jenjang list for Admin (stage 7)
- Akses.gs only; no switches and no new agent-rule exceptions (no data is stored, unneeded reads are skipped). 7A: muatPengajuanKoreksiPanitia_ returns an empty list without reading Peserta, Keikutsertaan or Sesi when there are no requests; with requests the output is unchanged and names are resolved through maps. 7B: on gateway calls and the pre-write re-check the Admin's Jenjang list (two sheet reads) is read only when the `jenjang` property is accessed (server checks use it only for restricted roles); restricted roles and the boot response stay eager.
- Warm-state comparison (mocked services, not Google latency; identical responses and sheet contents): empty correction list 7 to 2 data reads (17 to 7 service calls), QR issuance 9 to 5 reads, session entry 9 to 8, manual attendance 14 to 11. 500 tests pass (5 new; two fail on stage 6 code). The earlier assumption that opening the access workbook cost about 1.5 seconds was wrong; the time came from the three table reads. Not deployed or live-tested. [Details](apps-script/absensi-dashboard/docs/TAHAP7_PENGAJUAN_KOREKSI_DAN_JENJANG_ADMIN.md).

## 2026-11-27 — finer timings, manual attendance read reuse and owner-check cache (stage 6)
- Akses.gs, Jenjang.gs, Code.gs (one helper), PresensiManual.gs. 6A: fast-path and access-workbook sub-stage timings plus pra_tulis/tulis for manual attendance in the WAKTU log. 6B: with the fast-attendance switch on, simpanPresensiManualIndex reuses table reads only until just before its first write (restored in finally); receipts and verification read live. 6C: with the authorization cache on, the access-workbook owner check is remembered for 600 seconds (AKSES_PEMILIK_TTL_DETIK), setup mode always checks live.
- Warm-state comparison (mocked services, not Google latency; identical responses and sheet contents): manual attendance data reads 38 to 18, service calls 63 to 41, getOwner 2 to 0. 495 tests pass (9 new; seven fail on stage 5 code); FORCE_JALUR_CEPAT=1 npm test runs the existing behavior tests on the fast path (488 pass, 7 default-off assertions skipped). Not deployed or live-tested. [Details](apps-script/absensi-dashboard/docs/TAHAP6_ABSEN_MANUAL_DAN_PEMILIK_BUKU.md).

## 2026-11-24 — single-pass Riwayat_Akses, version-checked write re-check and wider fast integrity marker (stage 5)
- Akses.gs, Code.gs (one line), PresensiManual.gs (one line); adopted from the user's branch update-tahap-5-pemuatan-data and verified on the complete repository.
- 5A: kelompokTransaksiAkses_ accepts the already-read history table (four call sites), so a full directory validation parses Riwayat_Akses once. 5B: with the authorization cache on, periksaUlangSesiPanitia_ uses the version-checked fast path before falling back to the full read; in-app changes, pending access transactions and session revocation still block immediately, manual spreadsheet edits lag at most the cache TTL. 5C: buatTokenQR_ and simpanPresensiManualIndex may use the 60-second integrity marker when the owner switch is on; all other mutations still validate fully.
- Warm-state comparison (mocked services, not Google latency; identical responses and sheet contents): QR issuance 59 to 31 service calls, manual attendance 88 to 63. New tests/tahap5.test.mjs (11 tests) added because the source branch lacked it; one stage-2 test updated for 5B. [Details](apps-script/absensi-dashboard/docs/TAHAP5_JALUR_TULIS.md).

## 2026-11-20 — handle reuse, configurable cache TTL and stage timings (stage 4)
- Code.gs, Akses.gs, Jenjang.gs. Within one gateway call the active spreadsheet, looked-up sheets and the access workbook (with its owner check) are reused; no sheet values are cached and everything resets when the call ends or fails. Before/after on five actions: identical responses and sheet contents, total service calls down 57 to 69 percent (for example manual attendance 329 to 102; getActiveSpreadsheet 142 to 1, getSheetByName 91 to 11, getOwner 6 to 2) with unchanged data reads. Mocked-service counts, not Google latency.
- The authorization cache TTL can be set through the AKSES_CACHE_TTL_DETIK Script Property (5-600 seconds, default 30). The WAKTU log now includes jalankan_ms and per-stage milliseconds.
- 475 tests pass (4 new); one existing metadata-calls test baseline adjusted to disable the new layer too. Not deployed or live-tested.

## 2026-11-19 — per-call timing diagnostics
- Akses.gs only. The RPC gateway logs one line per call (RPC name, total and authorization milliseconds, status; grouped dashboard reads include per-member milliseconds) so Executions shows which RPC is slow. No token, arguments or personal data are logged; a failing console never affects an RPC. No behavior, data, schema or access change; 471 tests pass (4 new).

## 2026-11-19 — integrity validation (stage 3 of loading performance)
- Jenjang.gs, Hapus.gs, Code.gs (one line), Akses.gs (two owner switches). Part A, always on: the whole-data integrity guard reads Jenjang, Sesi and Keikutsertaan once and reuses them (17 to 6 sheet reads per check; identical error order and messages), lightening all 22 mutation entry points (e.g. add program 32 to 21, add session 37 to 26, import 5 participants 45 to 34 data-sheet reads).
- Part B, default OFF and owner-enabled (aktifkanValidasiCepatPresensiQR): a 60-second marker after a passing validation lets only public QR attendance skip the whole-data validation; other mutations always validate, failures clear the marker, manual spreadsheet corruption may go unnoticed by the QR path for up to 60 seconds.
- Identical responses and sheet contents on 6 mutation actions, identical errors on 4 corrupted-data cases; 467 tests pass (7 new). Mocked-service counts, not Google latency. Row/column-limited reads deliberately not done (see docs). Not deployed or live-tested.

## 2026-11-18 — authorization cache (stage 2 of loading performance, default OFF)
- Akses.gs only. Per-user directory-validation cache, enabled only when the owner runs aktifkanCacheOtorisasiPanitia (matikanCacheOtorisasiPanitia turns it off). Warm calls skip directory reads, spreadsheet opens, owner checks and the script lock: session check 8 to 2 sheet reads, data load 10 to 4, session entry 17 to 11 (mocked-service counts, not Google latency). Session record, login configuration, Jenjang scope, Pengajar session assignments and the pre-write re-check remain live.
- In-app access changes invalidate the cache immediately through a directory version stamp bumped on every access audit/write; manual spreadsheet edits lag at most 30 seconds. Identical responses with cache off and on in 10 comparisons; 9 new tests (460 total). Not deployed or live-tested; stage 3 not started.

## 2026-11-18 — lighter write path (stage 1 of loading performance)
- Code.gs only. Batch post-write verification (one validated read per sheet, ID index in memory), header read once per sheet in create transactions, grouped append/flush per sheet run, Jenjang column resolved once per import batch, and registry reuse for fresh import batches. Import no longer grows per participant: 67 sheet reads for 1 or 20 rows (was 81 to 290 with 22 participants; 602,471 to 78,689 cells at 500 participants). Program/session creation changes little; remaining cost is per-call authorization and whole-data integrity validation (not part of this stage).
- 18 before/after comparisons produced identical responses and sheet contents; 451 backend tests pass (6 new, including failed-verification and partial-write retries). Service-call counts use mocked Google services, not Google latency. No browser, deployment, data, schema, UI, access-rule or main changes.

## 2026-11-16 — hide access manager label and link verified diagnostics to login
- Remove the Pengelola email paragraph/load assignment from shared native/web Manajemen Akses UI. Keep directory/backend authorization and data contracts intact.
- Add Ke Halaman Login after successful identity diagnostics when application login is active, using the configured deployment and normal ?page=masuk route in the same tab. No diagnostic-created session; link remains hidden before success or on failure.
- Production replacement: Akses.gs only. Added installation guide/dummy previews and extended existing browser assertions. 100 related backend tests, native/full-session desktop/mobile browser suites, source/generated script parsing and HTML IDs passed locally with mocked Google. No live data/deployment/main, manual or video changes.

## 2026-11-13 — instrumental music and effects, without narration
- User explicitly declined voiceover and requested music/SFX. Added original 96 BPM instrumental arrangement and 22 sparse synthesized effects; no third-party song/sample or voice recording.
- Muxed AAC stereo onto the exact existing H.264 stream: same 4:08/full HD/30fps visuals, accepted intro and source logos. Separate music/effects/mix tracks and editable composition/cue source retained.
- Normalized mix, synchronized authoring-player audio/mute/seek/pause/replay, renamed optional captions to text explanation and refreshed offline package. Technical AV/bitstream/audio/player and source/manual checks recorded separately from user listening review. No application, real Google data, deployment or main changes.

## 2026-11-13 — accepted intro and full 4:08 visual preview
- User accepted intro and requested continuing. Added full HD 248-second/30fps visual-text film with 36 body shots, preserving accepted intro by stream copy. Includes actual role-scoped UI interactions, consistent four-person case, evaluation/JP/recap/report flow and long-term value.
- Kept exact intro frames and logo bytes. Captured 32 actual current UI states with synthetic local backend data; two actual-source report pages rendered locally. Manual/evaluation/verification/JP results use real local handlers; QR row/receipt are synthetic. No Google data access.
- Added editable Canvas/HTML player, timeline, 419-word SRT captions, offline source package and provenance/checks. Explicit full-to-TV color conversion preserves UI contrast. Encoding/decode/timing/intro-frame/color/source/player checks passed. This is visual-first review output without voice/music; narration preference asked asynchronously, unanswered. Source application, three manuals, Google data/deployment/main unchanged.

## 2026-11-13 — render first eight-second intro from supplied logo ZIP
- User supplied Logo-Logo.zip; imported the exact three PNG originals and recorded hashes. Display-only viewport on STIA excludes blank space/detached right fragment; no source pixels, proportions or logo colors changed.
- Produced silent 8-second 1920×1080 30fps H.264 faststart MP4 plus animated GIF/stills and editable HTML/offline package. Staggered logo entrance/hold transitions into dashboard title. No narration/music or full film produced.
- Encoding/full decode, source hashes, timeline geometry, mobile player/reduced-motion checks passed. Written storyboard refreshed to v0.3 with blocker resolved; 248-second allocation and narration unchanged. All 19 app sources and three role manuals unchanged; no Google data/deployment/main changes. Intro user review pending.

## 2026-11-13 — plan supplied three-logo intro within flexible duration
- Record concept phase closed and user timing flexibility up to 4:20. User requested STIA LAN Jakarta, LAN and Komdigi logos in the opening. Added eight-second prelude to written storyboard v0.2: white background, original proportions/colors, soft entrance/hold/title transition; later scenes shift by eight seconds.
- Updated editable Word/Markdown/JSON to 9 scenes, 26 planned shots, 248 seconds and unchanged 419-word narration. Native 11-page layout/timing/source checks passed. Supplied inline logo files are not available locally for exact rendering; source PNG/SVG attachments are required. No logos redrawn/substituted/embedded or video produced. Application sources, three role guides, Google data/deployment/main unchanged.

## 2026-11-13 — accepted promo concept and editable script/storyboard draft
- Record user agreement on one training journey, mixed leadership/Admin/stakeholder audience, natural professional Indonesian narration, approximately four minutes, usage experience and long-term value.
- Added draft v0.1 in editable Word, Markdown and JSON: 8 scenes, 23 planned shots, 419 narration words and 240 seconds of contiguous editorial timings. Includes per-scene voiceover, UI/role interactions, text, transitions and coherent simulated participants.
- Written script/storyboard is for user review; final format/voice/music/credits remain open. Native Word content and local 10-page layout checked. No animatic/audio/film produced; 19 application sources and three prior Word guides unchanged. No Google data/deployment/main changes.

## 2026-11-13 — study three motion-graphics promotional references
- User requested a 3–5-minute motion-graphics promo combining text and animated product use, and asked to study three uploaded videos before production. Recorded source hashes/dimensions/durations and examined chronological frames plus short transition sequences.
- Added visual findings and a proposed blend of focused product UI, kinetic text/components and interaction emphasis, with an indicative four-minute structure. Landscape format, timing split, script/audio/audience are proposals or undecided, not approvals. No film produced, audio assessment, application/data/deployment/main changes; prior manuals and all 19 app sources unchanged.

## 2026-11-10 — final role guide: Pengajar; participant guide cancelled
- User requested Pengajar as the last guide and cancelled the participant manual. Current manual scope is three separate illustrated editable Word files: Admin, Petugas and Pengajar. Video/handover remain separate pending work.
- Added Panduan_Pengajar.docx v1.0 with 6 chapters, 22 tasks and 17 current role-specific screenshots; 76 native numbered steps and 6 editable tables. Covers session-scoped reading, six-aspect evaluation, per-page saves, results/pagination, edits/source-change review and logout/troubleshooting; excludes performance history.
- Actual server-rendered UI captured using synthetic teacher-scoped backend fixtures/mocked Google; 11 restricted methods or other-session calls denied and combined grades withheld. Word/XML/content/image/source checks and local 24-page rendering/page references passed. Prior Admin/Petugas documents and all 19 application sources unchanged at 7dacfb0. Word and PNG previews only; QA PDF outside repository. No Google data/deployment/main changes; Pengajar review pending.

## 2026-11-10 — illustrated editable Word manual for Petugas Kelas
- User accepted the Admin guide and requested Petugas next. Added Panduan_Petugas_Kelas.docx v1.0: 9 chapters, 30 tasks, 24 role-specific screenshots, 109 native numbered steps and 7 editable tables. Accepted Admin files remain unchanged.
- Covers assigned classes, roster/profile viewing, attendance/absence/leave/corrections, behavior notes, Panitia evaluation, verification submission/pending/rejection/resubmission, JP follow-up and scoped recap/CSV/final details. Admin decisions/calculations and teacher-only evaluations are clearly separated.
- Current server-rendered UI captured using synthetic staff-scoped backend fixtures/mocked Google; six restricted methods remain denied. Word/content/image/source checks and local 32-page pagination passed. Word plus PNG previews delivered; temporary QA PDF excluded. All 19 app sources unchanged at 7dacfb0, no Google data/deployment/main changes. Petugas user review and Pengajar/Peserta/video remain pending.

## 2026-11-10 — illustrated editable Word manual for Admin
- Created the first role manual: Panduan_Admin_Pelatihan.docx, version 1.0, with 12 chapters, 44 tasks and 39 illustrations. Instructions/headings/captions/170 numbered steps/9 tables remain editable Word elements; no flattened document pages or final PDF.
- Captured 41 current server-rendered UI illustrations with synthetic fixtures/mocked Google; retained source selectors/hashes. Covers operational Admin workflows through evaluations, recap, reports and recovery while excluding performance history.
- DOCX structure/content, native fields, local 46-page rendering and chapter page references checked. All 19 production source hashes unchanged; no Google data/deployment/main changes. User review pending; other three manuals/video remain pending.

## 2026-11-10 — final manual format: editable Word
- User found the visual sample sufficient and requested four editable .docx manuals as final deliverables, so they can change wording independently. Text/headings/steps/captions/tables remain native Word elements; screenshots are inserted images.
- Existing PDF is a layout sample only. No final PDF manuals or full role manuals generated in this planning update; no application/deployment changes.

## 2026-11-10 — agree separate illustrated manuals and prepare a visual sample
- Record four audiences in separate documents: Admin, Petugas, Pengajar and a short public-QR participant guide. User requested screenshots with explanations and excluded performance measurements from user manuals.
- Added a planning outline and one A4 login-page PDF/PNG sample with real current UI capture, three numbered document annotations and matching short instructions. Google services mocked; no real account data or operational RPCs. Complete manuals and video remain pending.
- Documentation only; application source remains 7dacfb0, with no Apps Script installation, real data, deployment or main changes.

## 2026-11-10 — record user-reported deployment loading time
- User repeated the same test and reported 1 minute 44 seconds for the full login-to-logout workflow. Compared with the earlier approximate 2 minutes 30 seconds, this is about 46 seconds / 30.7% less elapsed time. This is user-reported workflow timing, not independent RPC profiling or a repeated-run average.
- Documentation only; application source remains 7dacfb0. No new code installation/deployment, Google data or main change. Manual book/video remain pending; no further optimization requested.

## 2026-11-10 — prioritize main data and remove duplicate startup reads
- Scoped exclusively to loading as requested. Participant deep links apply Jenjang before one initial list request; route parameters load alongside program data on Peserta/Pengelolaan/Monitoring. Late Monitoring location callbacks retain session context.
- Monitoring starts supplementary history after initial attendance settles, with no-session/error/manual and unavailable-location fallbacks. Read-only management participant summary uses request-local snapshots: source range reads 15→11, sheet lookups 20→11. Auth checks, four-method grouped gateway, writes/exports and other features preserved.
- 445 backend tests and mocked Chromium loading/app/role/Jenjang/evaluation checks pass. All 24 complete before/after backend responses across 22/100/500 synthetic participants match; per-RPC Google latency remains unmeasured; the later user-reported total workflow time is recorded above. Install four complete files together; see PEMUATAN_PRIORITAS_UTAMA.md. No real data, deployment or main change.

## 2026-11-09 — Verifikasi Akun from the welcome page
- Replaced the role/session box with a Verifikasi Akun button, retaining the four-hour note separately. Added a Google identity flow for already registered active accounts that returns to the same welcome UI before deliberate application login.
- Reuses audited account binding and purpose/nonce/PKCE/browser/config/expiry checks; verification returns minimal success without issuing/extending/revoking an app session or reading operational data. Main login, active-session restore, owner diagnostics, QR and gateway permissions remain.
- Added installation guide and screenshots; 443 backend tests, mocked Chromium verification→login/auth/session/three-role regressions, source hashes/syntax/HTML IDs pass. Google deployment acceptance pending. No real Google data/deployment or main changes.

## 2026-11-09 — implement the welcome login page
- Integrated the previous preview photo and navy/white responsive welcome design into the existing guarded Google-login overlay in Akses.gs, including account help and four-hour access notes. Checking stays compact; valid sessions continue without an extra click or artwork download.
- Fixed public artwork-only response defers the larger image until login/error is shown; no data/service reads or expanded operational gateway. Image failure does not block login. Google callback, live account/role checks, storage/revocation, QR and native-owner flow retained.
- Added installation guide, actual application screenshots and asset provenance. 433 backend tests, mocked Chromium welcome/auth/three-role regressions, source hashes/syntax/HTML IDs pass. Google deployment acceptance pending; no real data, deployment or main changes.

## 2026-11-09 — revise login concept building photo and remove eyebrow
- Replaced the isolated prototype's old cover photo with a building-focused derivative made from the newly supplied inline photograph, and removed the small application-name label above the left headline. Right login panel, logo, production report cover and authentication unchanged.
- Explicitly document image-generation provenance: preview crop/reframe is not pixel-identical to the original inline upload. Updated desktop/mobile screenshots and checked layouts/states at 1440/390/320 px. No production source, data, deployment or main change.

## 2026-11-09 — initial login concept and isolated responsive preview
- User requested concept/UI design before implementation. Added a separate navy/white welcome + Google-login preview with existing official logo/building artwork, responsive desktop/mobile views, account-help copy and illustrative checking/remembered/unregistered/error states.
- Preserves the proposed continuation of valid four-hour sessions and existing role/Google verification; no public signup, role selector, real OAuth or operational source changes. Local Chromium layout/state checks passed at 1440/390/320 px. See previews/konsep-login-awal/README.md. Integration and user design acceptance pending; no live data/deployment/main changes.

## 2026-11-04 — implement audited UI spacing, close icons and participant selector
- User authorized the audited fixes. Standardize related action/card gaps at 12 px, including touching Jenjang/Program cards and mobile access controls; preserve tab/sidebar spacing. All covered dialogs now have one accessible 44×44 X with a 20px SVG, with sticky static headers for long forms.
- Preserve old header IDs/handlers; added X buttons delegate to existing cancel actions and mirror disabled state, keeping save/upload/deletion/draft/retry behavior. Dynamic legacy review/verification and evaluation dialogs share close styling.
- Peserta now shows Program before Jenjang, disables Jenjang without Program, and resets levels on Program changes while retaining single-level selection, role scope and import locks. No data/RPC/schema/scoring/login/sidebar changes.
- Replace seven sources together; see docs/UI_JARAK_TUTUP_MODAL_PESERTA.md. 431 backend tests and mocked Chromium geometry for 66 modal occurrences, no-write cancellation/busy mirror/deletion-X/long-scroll, plus app/role/Jenjang/evaluation/manual/final-grade regressions pass. Native Google deployment acceptance pending; no real data/deployment/main change.

## 2026-11-04 — UI spacing/modal/participant-selector audit only
- User explicitly requested findings and design before code. Audited six Admin pages and injected modals at desktop/mobile with mocked Google: touching Jenjang/Program cards, mixed action gaps, inconsistent/missing X controls, and participant Jenjang order/disabled state.
- Documented a proposed 12 px grouped spacing, 44×44 close button with 20 px icon, reuse of existing cancel/busy/dirty guards and Program→Jenjang behavior. No application code, source hashes, spreadsheet data or deployment changed. See docs/AUDIT_UI_2026-11-04.md; implementation awaits a subsequent instruction.

## 2026-11-03 — loading audit and bounded date-computation reuse
- User selected loading review and reported roughly 2.5 minutes across all Admin pages. Added reproducible 22/100/500 participant, seven-read before/after comparisons with identical responses; clearly distinguish mock CPU times from unmeasured Google latency.
- Code.gs reuses bounded scalar date computations only within existing read snapshots, preserving lock-time invalidation and fresh writes. Initial selections avoid duplicate display reads; Rekap indexes attendance pairs/session notes while retaining duplicate and cross-person leave validation. Index QR library is async, allowing the page to load before the CDN completes.
- Akses.gs exposes a bounded, in-memory per-page timing reader containing transport/method/duration/status only, no credentials, IDs, payloads, responses or error text. No schema/migration/login/scoring/permission/sidebar/grouped-read change. Replace these three files together.
- 431 backend tests, 21 baseline comparisons and mocked Chromium delayed-CDN/QR/timing/privacy/mobile plus app/evaluation/final-score regressions pass; source parsing/IDs/hashes checked. Google deployment timing remains for user review. Guide: docs/PEMERIKSAAN_PEMUATAN_DATA.md. No live data/deployment/main change.

## 2026-11-03 — pre-handover work list expanded
- User added a manual book for application use and an animated introduction covering feature functions and usage, with the video completed before institutional handover. Recorded both as pending work alongside the loading review and handover; final application flows should inform the guide/video.
- Planning documentation only. No manual/video production, loading audit, application changes or new deployment in this update; delivery dates and video specifications remain unspecified.

## 2026-11-03 — participant final evaluation accepted by user
- User tested one dummy participant and confirmed the overall score appeared in Rekap Program and the report, then confirmed "oke, semua sudah sesuai" after the remaining validation checklist. Close the final-evaluation update as completed for the exercised checks; do not generalize this to untested datasets/load/fault scenarios.
- Documentation only: no application source, source hashes, spreadsheet data, Google deployment or main-branch change. No file replacement/redeployment needed.

## 2026-11-03 — agreed participant final evaluation, program weights and shared exports
- Added NilaiAkhir.gs: equal-aspect/session normalized teacher/Panitia means, default 60/40, audited per-program Admin weights, current-source/assignment checks, explicit absence exclusions, missing/unknown/stale/provisional statuses and no fabricated zero or passing decision. JP, behavior and Admin-to-instructor evaluation remain separate.
- Added Admin weight modal and participant session breakdown in Rekap Program, profile result, values/status in the existing 23-column CSV and PDF section 6.4. Server scopes staff and withholds Panitia/final aggregates from teachers. Child source failure blocks CSV. Settings preserve live lock-time authorization, stale versions and same-ID retry/lost-receipt behavior.
- Existing evaluation spreadsheet gains owned derived Rekap_Nilai_Akhir only on manual recap refresh. Source-version checks include attendance/settings/session phase; JP-only attendance outputs excluded. No operational migration, new spreadsheet, automatic source movement, login/sidebar change or widened grouped-read gateway.
- Add NilaiAkhir.gs and replace seven sources together (19 total); see docs/NILAI_AKHIR_PESERTA.md. 425 backend tests, mocked Chromium final-score/CSV/settings/profile/mobile/privacy plus app/evaluation/manual regressions and local 2/13 participant DOCX/PDF previews pass. Native Google conversion/deployment still needs user checks; no live data/deployment/main change.

## 2026-11-02 — one Evaluasi chooser and spaced summary actions
- Added one Evaluasi action opening existing forms in the requested Admin order: Evaluasi Peserta (Panitia), Evaluasi Pengajar, Lihat Evaluasi Peserta (Pengajar). Descriptions clarify each purpose. Staff/teacher keep only their authorized choices; readonly Admin teacher results remain readonly. No backend/RPC/scoring/permission change.
- Grouped Ringkasan Sesi buttons with a 12 px gap. Choice dialog closes before the target form, supports X/Escape/focus, makes no evaluation RPC itself, and follows existing disabled/form/draft/save/retry/recap behavior.
- Replace Index.html and Evaluasi.gs together after fcb4c4f; no new source/sheet/migration. 407 backend tests and Chromium three-role desktop/mobile chooser plus evaluation and Presensi regressions pass; syntax/IDs/hashes checked. Deployment Google still needs user confirmation; no live data/deployment/main change. Guide: docs/PILIHAN_EVALUASI.md.

## 2026-11-02 — compact Presensi UI and optional Sakit/Izin evidence
- User requested five summary cards in one desktop row, a single clearable participant search with row prefill/blank standalone, Hadir/Tidak Hadir radio and conditional status list, optional Sakit/Izin evidence, and one Presensi chooser for manual/QR/izin. Implemented with responsive mobile/keyboard behavior; existing sidebar, pagination, JP, QR and scoring rules remain.
- Existing scoped uploader validates optional PDF/JPG/PNG ≤5 MB. Store reference in Kehadiran.dasar_verifikasi and existing audit; combine typed Sakit/Izin with old leave notes in Daftar Izin & Sakit and verification without creating new behavior/leave notes. Sakit does not increment izin statistics; Tanpa Keterangan retains alpa. Preserve existing proof on edit, update on replacement and clear current reference on non-proof status; keep files/history. Upload/manual retries preserve their IDs and old pending payloads without evidence stay compatible.
- Replace Index.html, PresensiManual.gs, Akses.gs together after 63e6a75; no new file/schema/book/migration. 407 backend tests, Chromium compact form/evidence/paging plus app/login/roles/evaluation regressions, syntax/IDs/hashes pass. Google deployment/Drive permissions remain for live testing; no production data/deployment/main change. Guide: docs/PRESENSI_RINGKAS_BUKTI.md.

## 2026-11-02 — manual status attendance and bounded Monitoring table
- User confirmed manual-only JP rules: Hadir full effective duration, Terlambat fixed 15-minute deduction, Sakit/Izin/Alpa JP 0 and no automatic behavior points. Added PresensiManual.gs on existing Kehadiran/audit schema, with verified actor/role/Jenjang/lock/stale checks, one participant-session row, timestamp-free manual facts, QR/log conflict protection and audited same-ID resumable writes. Pending drafts reload for initiator/Admin; related verification/recap/report remain protected until completion.
- Combined Presensi Manual, QR Absensi and Catat Izin in one card; fixed independent table scroll/sticky header and 10 participants per page. Search/status filters cover all scoped rows and pagination makes no RPC. Typed absences, manual full-session leave and lateness propagate to session verification, JP/CSV/profile/Beranda/PDF without fabricated times or behavior notes. JP save invalidates old totals and retains Admin calculation; QR policy, sidebar and login stay intact.
- Added request-local sheet references and cloned parsed tables within existing read allowlists. Local synthetic getSheetByName calls: initial 22→12, attendance 40→14, home 41→13; no cross-request authorization/data cache and no claim of measured Google latency.
- Replace seven sources together and add PresensiManual.gs; complete installation guide/source hashes cover 18 HTML/GS files. 400 backend tests, Chromium app/auth/role/evaluation/manual pagination and syntax/unique-ID checks pass. Local synthetic manual PDF previews exercise 2/13 participants; native Google conversion/deployment tests remain for the user. No live data, deployment or main merge.

## 2026-11-01 — flowing justified report paragraphs
- User reported report output safe with improved design, requested tidier writing/alignment and retained current content. Replaced artificial per-line soft returns in narrative with original flowing paragraphs, explicit justified alignment and LTR direction; page splitting preserves original words/whitespace/Unicode. Explicit metadata breaks, heading/table alignment, data and section content stay intact. No AI added.
- Replace LaporanTampilan.gs only after the report package. 379 backend tests pass, including two typography regressions. Regenerated local 2/13 participant PDFs keep 25/42 pages with matching TOC/footer, no blank body/overflow, and measured non-final narrative word edges aligned at both margins. Google conversion must still be checked on deployment. No Google writes/deployments/main merge.

## 2026-11-01 — formal program PDF using the agreed institution template
- Implemented the audited/clarified template: original cover, dynamic program/date, corrected distinct cover/body headers, Arial page standards, automatic TOC/page numbering, seven formal sections and landscape data appendices. Tables-only at ≤12 active participants; meaningful bounded charts above that threshold.
- Added current three-rubric evaluations from existing validated journals, expected/filled/missing/stale counts and descriptive aspect means with explicit denominators. JP/behavior calculations, Jenjang obligations, account permissions and source sheets remain unchanged; no new score, sign-off, AI or text editor. Report ID/time/source hash distinguish publications.
- Controlled DOCX is converted privately through Google Drive API; verify resulting PDF page count before download, recheck current access/program status and clean temporary imports including uncertain-response lookup. No operational writes. Replace Laporan.gs/Pengelolaan.html and add LaporanTampilan.gs; no sheet/migration needed.
- 377 backend tests and mocked Chromium app/report/evaluation regressions pass. Local LibreOffice previews (2/13 participants and long-text stress) match TOC/page plans; source/IDs/hashes checked. Real Google conversion/deployment remains for user testing; Google Drive API must be enabled. Guide: docs/LAPORAN_TEMPLATE.md. No agent Google writes/deployment/main merge.

## 2026-11-01 — six additional attendance/behavior statistics in program CSV
- User supplied the legacy CSV and approved counts from approved notes only, distinct-session leave and rule point totals before positive cap/base. Added arrival/late/leave/positive/negative counts and net behavior points; keep existing headers including Jenjang and final-grade placeholders.
- Attendance counts valid effective arrivals including non-JP sessions, lateness >10 minutes; no artificial attendance for leave. Approved leave is separate from negative event count. Scoring uses existing rule output and temporary status, not new grade formulas. Counts work without a scoring rule; absent points stay blank. Scope follows existing Program/Jenjang/teaching-session restrictions.
- Replace Code.gs and Index.html together. 368 backend tests, actual Blob CSV downloads in mocked Chromium Admin/Petugas and app/evaluation regressions, syntax/ID/hash checks pass. No schema, Google write/deployment or main change. Guide: docs/CSV_STATISTIK_PROGRAM.md. Real deployment verification remains pending.

## 2026-10-30 — prioritize primary dashboard data and group parallel recap/history reads
- Load Beranda/Monitoring primary data before starting supplementary correction/verification history. Group the two Monitoring history reads and the JP/behavior recap pair into bounded read-only requests; refresh still reads new sources.
- Fixed server allowlist and argument limits, live session/directory validation and per-member role/target checks retain isolation. No write/export/evaluation batching, cross-request business cache, sidebar or four-hour login-policy change. Failed members remain explicit errors; late results stay masked after logout/account change.
- Only Akses.gs changes from c939a2b. If the login package is not installed yet, replace Akses.gs, Code.gs and Jenjang.gs together. Local fixture data-range reads fall 20→11 for Monitoring histories and 25→16 for recap; these are not production timing measurements. 359 backend tests and mocked Chromium application/evaluation suites pass; no Google data/deployment/main change. Guide: docs/PEMUATAN_DASHBOARD.md.

## 2026-10-30 — persistent four-hour login and request-scoped read deduplication
- User selected an absolute four-hour session including closed web pages, with no 30-minute idle logout. Added browser persistent storage with tab/memory fallback, server metadata independent of cache eviction, durable logout markers, cross-tab logout/account-change handling and preserved live scope/revocation checks.
- Deduplicated values/formulas within allowlisted read requests only; new requests read afresh and lock-time rechecks discard the old snapshot. Operational write paths remain uncached. Local fixture data-range reads fall from 30 to 13 for Beranda and 26 to 14 for Monitoring; no claim of measured Google latency improvement.
- Replace Akses.gs, Code.gs and Jenjang.gs together. No new source/book/setup. Passed 351 backend tests, source/generated parsing/IDs/hashes and mocked Chromium persistence/expiry plus prior app/evaluation/leave/access flows. No real Google writes/deployment/main merge. Guide: docs/LOGIN_PERSISTEN_PEMUATAN.md.

## 2026-10-30 — Panitia evaluation accepted by user
- User confirmed “sip, sudah aman” and requested login/loading next, postponing other work. Accepted cumulative application baseline: e7cfaa7 on feat/evaluasi-peserta-panitia. Specific live checks were not enumerated; do not claim exhaustive unrelated fault/Google coverage.

## 2026-10-30 — Panitia evaluates participants after each session
- Added the user's three aspects (discipline, cooperation, initiative), integer 1–5 per participant/session, optional comments and no dependency on detailed behavior notes or attendance. Writes open after scheduled session end, including active programs; Pengajar is denied, Admin/Petugas follow live Jenjang access.
- A shared assessment retains verified actor and before/after history, source/row versions, batched idempotent retries and conflict protection. Added a scroll/sticky-header/X modal action in Ringkasan Sesi and Admin recap action. Existing teacher/instructor evaluation and JP/scoring remain separate.
- Lazily adds Evaluasi_Peserta_Panitia and manual Rekap_Evaluasi_Panitia on the connected evaluation file, preserving deleted-source history, blank grades and no aggregate/final weights. Replace Evaluasi.gs and Akses.gs together; no new source/setup/book.
- Passed 337 backend tests (17 new cases), generated/source parsing/IDs/hashes and mocked Chromium new and prior role/evaluation/leave/app/indicator flows. No real Google writes/deployment/main merge. Guide: docs/EVALUASI_PANITIA.md.
## 2026-10-30 — leave without attendance accepted by user
- User confirmed installing/updating and testing the latest package, with all normal. Accepted cumulative application baseline: e4a20e5 on feat/izin-peserta-tanpa-presensi. The specific exercised live/fault cases were not enumerated; do not claim exhaustive verification of unrelated indicator/JP/upload paths.
- Documentation only. No application/source-hash changes, replacement files or deployment needed. Pending institution work remains persistent login, measured loading optimization and CSV columns awaiting a sample.

## 2026-10-30 — leave notes for participants without attendance
- Removed the web picker/save/upload dependency on an existing attendance row. Admin/scoped Petugas may record partial or full-session leave for active participants; Pengajar remains denied. Added a fill-session-times button and clearer leave guidance.
- No synthetic attendance/scans or automatic JP. Notes use the existing session/membership relationship; later attendance calculations already match it. Existing attendance keeps version checks and JP invalidation. Pair-bound evidence, scope/revocation checks, same-interval duplicate prevention and pending audit checks cover unscanned targets.
- Replace Code.gs, Akses.gs and Index.html together; includes 69ceb08 indicator-status fix. No new schema/setup/files. Passed 320 backend tests (12 new regressions), source/generated parsing/IDs/hashes and mocked Chromium Admin/staff desktop/mobile plus prior app/access/indicator flows. No real Google writes or deployment. Guide: docs/IZIN_TANPA_PRESENSI.md.

## 2026-10-30 — indicator status edits no longer parse unrelated legacy rules
- User confirmed new-indicator deletion but reported Konfigurasi aturan penilaian tidak valid when disabling MAKAN_SAAT_SESI. Reproduced the failure with malformed/blank historical rule configuration: indicator edit parsed every rule even when definition/type were unchanged. The exact live rule row was not supplied.
- Check note/rule usage only when changing definition/type. Status and default-point edits preserve all stored rules/notes/grades, with IZIN_SESI, type/sign, duplicate-active-code, permissions, stale versions and audit/retry protections retained. Meaning changes and deletion still require their existing reference checks.
- Replace Code.gs only after the preceding two-file indicator package. Passed 308 backend tests (eight new regressions) plus all source script parsing/HTML IDs. No Google writes, schema/legacy data repair, UI change or deployment performed.

## 2026-10-30 — protected deletion of unused behavioral indicators
- Added Admin indicator selection/deletion inside the existing Add/Edit modal, with usage proof, reason/acknowledgement and separate final confirmation. Default indicators and references in any program/rule/history/connected file remain protected; Nonaktif remains available.
- Reused the audited backup/resume transaction, rechecked usage under lock and reserved retired IND IDs. No cascading note/rule/score/JP changes. Failed refresh keeps the result unconfirmed until a fresh catalog is available.
- Replace Hapus.gs and Index.html together. Passed 300 backend tests and mocked Chromium indicator/retry/recovery plus existing app/evaluation/deletion regression checks. No Google data/deployment/main changes. Guide: docs/HAPUS_INDIKATOR.md.

## 2026-10-30 — access dashboard accepted by user
- User confirmed all behavior normal and requested the next stage. Accepted application baseline: 8e9a01b on ui/manajemen-akses-dashboard. This records reported acceptance without claiming exhaustive live fault/Google cases.

## 2026-10-30 — dashboard shell for web Manajemen Akses
- Added ManajemenAkses.html with the accepted institutional header/sidebar, active access navigation and responsive cards, reusing existing owner directory forms/handlers from Akses.gs without a Beranda data loader. Native owner setup/recovery panel and server permissions remain.
- Scoped directory busy controls, retained sidebar interaction, preserved /dev+/exec and Program/Jenjang/session context on navigation, and made the auth overlay usable after logout from an open mobile drawer. No account/session policy changes.
- Add HTML ManajemenAkses and replace Akses.gs together. Passed 283 backend tests, 66 source/generated script parses/IDs and mocked Chromium web/native directory, sidebar/navigation/mobile/logout and prior role/evaluation/recap regressions. No Google data/deployment/main changes.

## 2026-10-30 — Admin-to-Pengajar evaluation accepted by user
- User confirmed implementation and normal behavior. Accepted application baseline: 7683452 on feat/evaluasi-pengajar-admin. Marked the requested feature completed while distinguishing reported acceptance from unenumerated live/fault cases.
- Documentation only; no application/hash changes, replacement files or deployment needed.

## 2026-10-30 — Admin evaluation of Pengajar per session
- Implemented the agreed five aspects on integer 1–5, with optional comments, verified Admin identity, before/after history, source/row versions and idempotent retry. Pengajar/Petugas cannot read/write instructor assessments. No weights/final grade.
- Added the Admin session-summary action/modal and a lazily initialized Evaluasi_Pengajar journal on the existing evaluation file; legacy/empty journals remain compatible. Existing manual recap adds Rekap_Evaluasi_Pengajar with current and retained historical/deleted-source values.
- Replace Evaluasi.gs and Akses.gs together. Passed 283 backend tests, mocked Chromium Admin/Teacher/Staff plus prior app/directory regressions and parsing/IDs. No Google data/deployment or main merge performed.

## 2026-10-30 — connected spreadsheet recap accepted by user
- User confirmed the recap matches expectations. Accepted application baseline is a8f9e16 on feat/rekap-penilaian-spreadsheet. Recorded user acceptance separately from local mocked checks and unexercised live cases.
- Updated pending institution-request statuses and the proposed next discussion. Documentation only; no source/hash changes, replacement files or deployment needed.

## 2026-10-29 — readable evaluation and integrated behavior recap in connected spreadsheet
- Added owner/Admin manual full-file recap to the existing evaluation file: readable latest/history score rows, behavior/leave detail, active participant-session integrated view and snapshot status metadata. Blank grades, note validation states, Program/Jenjang scope and previous teacher history remain distinct; no new combined scoring formula.
- Added owner spreadsheet menu and Admin evaluator-dialog refresh/file link. Shared-lock checks, bounds, sheet-ID ownership, literal text/NIP, verified writes, source fingerprints and failure/retry status protect derived publication; operational/access/journal sources remain unchanged.
- Replace Evaluasi.gs, Akses.gs and Code.gs together. Passed 266 backend tests and mocked Chromium evaluation/owner/app regressions; source parsing/IDs/hashes checked. No Google deployment, trigger or real data write performed.

## 2026-10-29 — UI refinement accepted by user
- User reported installing UI 0d376d2, running several tests with good results, and considering the requested refinement sufficient. Recorded their exercised checks separately from local mocked verification; no new deployment/file change was needed for acceptance.

## 2026-10-29 — refine evaluation dialogs and session actions
- Moved Pengajar/Admin evaluation actions into Ringkasan Sesi, removed the bottom evaluation card, and added the assigned teacher name for Admin/Pengajar/Petugas on the existing scoped attendance response.
- Bounded evaluation table scrolling with sticky headings/participant names, persistent footer actions and an upper-right X; unsaved drafts and write/retry guards remain.
- Replaced the bottom teacher assignment card with a program-filtered modal beside Add Session. Removed manual reason entry; automatic before/after audit remains.
- Moved Program/Sesi trash icons into Edit, preserving dependency preview, delete reason/acknowledgement/final confirmation and recovery; draft edits require confirmation before switching.
- Replace Evaluasi.gs, Code.gs, Index.html and Pengelolaan.html together. Passed 249 backend tests and mocked Chromium evaluation/deletion/app/Jenjang suites; no Google setup, data writes or deployment performed.

## 2026-10-29 — scoped Pengajar role and six-aspect participant evaluation per session
- Added Pengajar registration and one-teacher-per-session assignment. Live session/Jenjang scope and a fixed teacher allowlist cover reads and evaluation writes; other sessions in the same Jenjang stay excluded. Admin/Petugas flows remain.
- Added Evaluasi.gs (backend, owner setup and injected UI) using an owner-owned evaluation spreadsheet separate from operational/access files. Append-only before/after events, source/row versions and idempotent requests preserve history and avoid repeated grade writes.
- Teacher evaluates participants per session on six agreed aspects using integer 1–5, up to 20 participants per save. Admin views results/history. No weighting/final grade, legacy data migration or Admin-to-instructor assessment is added.
- Add Evaluasi.gs and replace Akses.gs, Code.gs, Jenjang.gs, Pengelolaan.html together. 246 Node tests and actual-renderer Chromium Teacher/Admin plus existing regression suites pass with mocked Google. Agent did not deploy or modify Google data; user setup/live checks remain.

## 2026-10-29 — restore indicator edit controls and move Add to the heading
- Fixed Edit / Ubah Status staying disabled after asynchronous score loading; controls now synchronize indicator row buttons after load/save/program changes.
- Moved Tambah Indikator Baru to the upper-right Nilai Sikap & Perilaku header beside Muat Ulang Nilai. Only Index.html application source changes; no grading/rule/schema/delete/access/session changes.
- Recorded institution feature requests and open decisions for role/teacher assignment, separate evaluation storage, CSV, persistent login and performance. These larger requests are pending, not implemented by this UI fix.

## 2026-10-28 — import into dedicated for-training-recap repository
- Copied all 75 tracked application-folder files from DNA0604/anti-slop commit 4d64d49 byte-for-byte, including 14 application sources, manifest reference, tests, guides and historical previews.
- Preserved the destination README notice, added project context/instructions, npm test entry point and source-hash provenance. Paths and application behavior remain unchanged; original repository, Google database and deployment remain intact.
- Destination validation: 75 import hashes, 14 source hashes, 220 backend tests, local Markdown links and Chromium app/directory/proof suites passed with mocked Google.
- Import is on import/monitoring-pelatihan; destination main is preserved for review. Historical source commit references remain associated with anti-slop.

## 2026-10-28 — move Monitoring verification below the data
- Moved Verifikasi Sesi from the top of Monitoring to the bottom, immediately before Pengajuan Koreksi Lama, so filters and monitoring data appear first. Only Akses.gs application source changes; existing login, actions, permissions and sidebar are preserved.
- Checked desktop/mobile DOM order and the existing Chromium app regression suite with mocked Google. Replace Akses.gs and update the same deployment; no schema/data changes or agent Google deployment.

## 2026-10-28 — one app URL and one Google login action
- Ordinary login automatically prepares a user-clicked Google link; the authenticated callback opens protected Beranda in-place after the existing server verification/session check. Removes normal prepare/continue/open-app stages without automatic top-frame navigation. Existing sessions bypass the login card.
- Added a copyable app-entry URL in access management and separated optional owner identity diagnostics from staff login. Account/assignment forms and storage, auth/session/permission checks, accepted verification and sidebar stay unchanged.
- Replace Akses.gs only and update the same deployment. Passed 220 backend tests, 61 source/generated script parses/IDs, source hashes and expanded actual-renderer Chromium app/directory/proof checks with mocked Google. Live OAuth/HTMLService behavior still needs user validation; no agent Google changes or guaranteed processing-time reduction.

## 2026-10-28 — session verification update accepted by user
- User confirmed the installed update, rejection/resubmission, stale-data approval prevention, and the proposed QR → correction → leave/behavior → session verification → JP → recap/profile regression with the expected outcomes.
- Record the session verification/direct-correction update as completed and user-accepted at application source 3064b70. This is user-reported verification of the exercised flows, not independent logs or a claim of live fault-injection/load/report tests.
- Documentation-only acceptance record; all application sources/snapshots remain unchanged. No replacement files, migration, activation or deployment needed; agent made no Google changes.

## 2026-10-28 — session verification packets and direct staff corrections
- User confirmed the agreed role/Jenjang login/isolation/shared-data/revocation tests, then requested direct staff corrections and collective Admin verification covering attendance, leave and behavior per session/Jenjang.
- Staff corrections now use the existing scoped/audited write immediately, marked pending validation. Added Monitoring packet preview/submission/review/approve/reject with reasons, stale-data detection and unchanged scan/JP rules. Legacy correction requests remain reviewable.
- Verified chunked approval plans in the separate access journal support safe resume and lost-receipt checks; partial approval blocks coordinated operational writes. Incomplete attendance and previously rejected notes retain their appropriate status; no new tabs/columns/files or automatic points/JP calculation.
- Replace Akses.gs, Code.gs, Hapus.gs and Index.html together. Passed 215 backend tests, generated-app desktop/mobile and prior Jenjang/directory browser checks, source/generated syntax/IDs and snapshots. Agent did not change/deploy Google data; live packet workflow needs user testing.

## 2026-10-28 — fix selected-Jenjang page-not-found navigation
- Reproduced a 404 after selecting a Jenjang: four sidebar builders appended `&jenjang=...` to `/exec` before `?page`, corrupting the deployment path. Keep the base path separate and append the Jenjang once in the query. Profile navigation also stops mixing Jenjang into the program ID and preserves it on content back links.
- Replace Index.html, Pengelolaan.html, Peserta.html and Profil.html together on the existing deployment. No backend/auth/data/schema/sidebar animation changes; retain the prior Akses.gs transition update.
- Tightened Chromium mock routing to return 404 for malformed deployment paths (previous mocks accepted any path). New test failed before the fix with Page not found, passed after; added staff desktop/mobile profile round trips, Admin management round trips and /dev preservation. Existing 196 backend tests and Jenjang browser suite pass. Actual Google deployment remains for user validation.

## 2026-10-27 — neutral loading transition with sidebar animation preserved
- User Admin video shows existing-session navigation and logout display. Startup checks had shown a login button while pending; replaced that display with a page-specific spinner/skeleton and short fade, with reduced-motion support. Login appears for missing/expired sessions, retry for temporary failures/held access, and a Beranda link for a denied page.
- Only Akses.gs application source changes. Sidebar/navigation HTML and all server session/permission functions remain identical to ed7d655; no SPA or cached-identity shortcut. Retry preserves page context without copying token/code parameters, and expiry cancels an in-progress fade so protected data stays covered.
- Passed existing 196 backend tests and expanded Chromium desktop/mobile/slow/error/reduced-motion/expiry checks plus prior application navigation/sidebar/logout flows. Replace Akses.gs and update the same deployment version; no new files, migration, configuration or agent Google deployment.

## 2026-10-27 — application login and role/Jenjang enforcement (opt-in)
- Added Google-backed application sessions, logout/expiry, live account/assignment checks, a fixed RPC gateway and direct operational endpoint guards. Shared server-injected bridge preserves page contracts; sidebar shows verified identity, role-specific menus and Admin access management. Native owner controls activation/OAuth and retains recovery access.
- Scoped staff dashboards, statistics, session/participant/profile/JP/behavior reads and QR/evidence/leave/behavior writes. Admin retains full operational features. Staff corrections are audited requests reviewed by Admin with stale/relationship checks, original scans preserved and receipt confirmation without duplicate writes; uncertain transactions remain blocked for review.
- Unified server database fallback across GS modules. Active login uses selected deployment for new QR/navigation links while public attendance remains token-based. Fixed Monitoring correction buttons remaining disabled after data loading. Seven complete existing application files require replacement; no new sheets/files or migrations. Activation checks package features before switching on.
- Passed 196 Node tests (47 new), 57 script syntax/ID checks and Chromium checks of actual injected HTML plus prior directory/Jenjang suites, plus installation/role/recovery documentation and synthetic previews. Previous identity-only login is user-verified; new application sessions and permission enforcement still require Google-copy checks. Agent did not deploy, activate or modify live Google data.

## 2026-10-27 — user verifies Admin and Petugas Google identity results
- User screenshots after the URL correction show a verified Admin Pelatihan and a separate verified Petugas Kelas Pelatihan assigned to Pelatihan Sosial Kultural 1 · Jenjang 1. Record successful user-observed login/role/scope display for these two paths; no personal account identifiers copied into the repository.
- Main-app sessions and server-side role/Jenjang enforcement remain the next stage. Rejection/revocation and broader live regression checks are not established by these screenshots. Documentation-only update; no code replacement, deployment or Google data changes performed by the agent.

## 2026-10-27 — select the deployed URL for Google login proof
- User reported Google Drive opening failure and supplied a Manage deployments URL different from the panel target. Added owner-editable canonical /exec URL in Akses.gs; saved callback overrides automatic service discovery and drives the test link, authorization and code exchange consistently. No user URL hardcoded.
- Preserve existing directory/credentials, reject invalid host/path/query URLs, hide the old link during unsaved edits, and reject pending login states after callback changes. Only Akses.gs must be replaced for an installed stage 3. Update OAuth redirect URI and the selected deployment version on a copy.
- Passed 149 backend tests (4 new regressions) and generated-panel Chromium desktop/mobile checks including callback save/link consistency. Google live deployment/permissions/consent/storage remain unverified; no Google data or deployment changed.

## 2026-10-27 — separate organizer access directory and Google identity proof
- Added one Script Akses.gs with embedded owner panel: separate-spreadsheet setup/bootstrap, account roles/status, multi-Jenjang assignments, audit/versioned idempotent writes and pending recovery. No operational data copied or application permissions broadened.
- Added optional Google identity proof using server code exchange with PKCE/state/nonce/browser binding and userinfo checks, active-directory/sub matching and valid scope filtering; client secret stays in server properties. The proof issues no main-app session and does not activate staff RBAC/login placeholders.
- Owner setup also saves a server-only main-database pointer for callbacks without active spreadsheet context. Code.gs adds a guarded spreadsheet menu and dedicated proof/callback routing, preserving public QR priority and existing page routes. Other 12 application sources remain byte-identical to the consolidated Jenjang baseline.
- Added 32 backend cases (145 total), generated-panel Chromium checks, configuration/recovery guide and simulated previews. Snapshot now contains 14 files. Owner must configure/test a Google OAuth Client on a copy; no live Google files, deployments or data were changed from this environment.

## 2026-10-27 — one-file Jenjang installation
- Combined Jenjang runtime, migration backend and embedded migration HTML into one Script Jenjang.gs. Removed MigrasiJenjang.gs/MigrasiJenjang.html from the active bundle, resolving the separate same-name file installation issue and reducing three new files to one.
- Preserved menu/RPC names, panel HTML byte-for-byte, schema, backups/guards and behavior. All other retained application sources remain identical to structural baseline 8f15cba; no Google operations/deployment performed.
- Added owner/embedded-opener checks (113 backend tests) and changed the modern browser suite to render the actual HTML returned from GS. Updated installation/cleanup guidance and snapshot to 13 files.

## 2026-10-27 — Jenjang structure and reviewed migration on a copy
- User confirmed the preview opens and shared dummy inventory (3 programs, 4 sessions, 41 memberships, no detected relationship issues). Recorded Dasar / Umum / Jenjang 1 as the working mapping.
- Added Jenjang.gs and a spreadsheet-menu migration panel with reviewed mapping, source fingerprints, verified chunked audit backups, schema-state guards and resumable writes that preserve old IDs/values/formulas/history. Initial migration supports one Jenjang per old program on a separate copy; no Google migration/deployment performed here.
- Added audited Jenjang creation/renaming and initial Jenjang for new programs, destination fields for sessions/import, participant filtering, program/Jenjang/session Monitoring, Jenjang navigation context and per-membership Profile/JP/report obligations. QR/notes/evidence and mutation guards reject inconsistent relationships. CSV includes Jenjang ID; grading formulas and program rule versions remain.
- Extended program deletion to include its Jenjang, preserve other groups and reserve deleted JEN numbers. Retained accepted deletion confirmation/recovery, sidebar animations and public attendance design.
- Added 29 backend integration tests (112 total) and modern Chromium workflow checks; existing deletion/preview browser regressions pass. Added full installation/recovery/Google-copy validation guide and simulated previews. Gmail login, organizer roles and separate access spreadsheet are not implemented.

## 2026-10-27 — open Jenjang preview from spreadsheet menu
- User reported Cannot call SpreadsheetApp.getUi() from this context when opening from the editor. Added a guarded Pratinjau Pemetaan Jenjang item to the existing Manajemen Pelatihan menu in Code.gs/onOpen; use the menu after reloading the bound spreadsheet, without entering a spreadsheet ID.
- Preview opener gives actionable context guidance when getUi is unavailable. Owner checks and read-only loader are unchanged; no trigger, scope, deployment or data changes. Existing menu choices still work if the optional preview file is absent.
- Added two reproductions/menu tests (83 backend tests total). Replaced earlier editor-run installation guidance throughout the docs. Local tests cannot establish the exact reason UI context was unavailable in the user's project; live menu/dialog verification remains pending.

## 2026-10-27 — read-only Jenjang mapping preview
- Added optional PemetaanJenjang.gs and PratinjauJenjang.html: owner-only spreadsheet dialog with legacy Jenjang proposals, session/membership details, review states, physical-row diagnostics, search/filter/pagination and source fingerprint.
- Reads under ScriptLock; validates key relationships/duplicates, partial Jenjang references and latest explicit transaction status. Missing/oversized sources fail instead of producing partial counts. Unknown program references are global blockers; blank-status audit rows do not reopen/close transactions.
- No migration/apply/write/export endpoint, new sheets/columns, auth implementation or Google deployment. The ten accepted application files, formulas, deletion, sidebar/navigation and manifest are unchanged. Two added files are included in the source snapshot.
- Added 26 meaningful backend tests (81 total), mocked Chromium checks at desktop/320/390/768 px, installation/validation guide and simulated-data preview images. Live Google dialog/authorization/data checks remain for the separate project copy.

## 2026-10-27 — stage 1 Jenjang and organizer access design
- Reviewed the current program/session/membership, QR, recap/report and deletion relationships; recorded the approved Program → Jenjang → Sesi and two-role direction, personal Gmail constraint and separate access spreadsheet.
- Added Indonesian stage-1 design with a minimal target schema, legacy-data mapping cases, ambiguity/transaction safeguards, staged migration/recovery, affected flows, access matrix and acceptance checks.
- Source review/design only: no application/schema changes, live-data mapping, migration, authentication implementation or deployment. Next unit is a read-only mapping preview for a separate test copy; ten accepted application files and source hashes remain unchanged.

## 2026-10-27 — deletion feature accepted and completed
- User confirmed implementing/deploying the latest update, running tests with the expected results, and declaring the deletion feature complete.
- Accepted application source: ae1622a on fix/transaksi-penghapusan, including trash icons, final confirmation without typed IDs and the transaction-blocker fix.
- Recorded user verification separately from prior local/mock checks. This acceptance does not claim exhaustive testing of unrelated features or native Google Docs export. Documentation only; no application changes or new deployment needed.

## 2026-10-27 — fix false/global transaction locks before deletion
- Corrected latest-explicit audit status handling: legacy blank-status rows do not become new locks or overwrite a real status; terminal statuses normalize whitespace/case. Diagnostic reads preserve the audit unchanged.
- Scoped non-delete blockers to relevant programs/IDs and audit-plan references; unrelated transactions no longer freeze all deletion. Unknown/corrupt/incomplete scope and active deletion transactions remain blocked. Apply repeats the check after preview.
- Added specific blocker IDs/statuses/physical audit rows and existing recovery advice to errors; Pengelolaan/Peserta show a combined read-only transaction diagnostic card and navigation. Existing trash icons and final confirmation remain.
- Added 11 backend reproductions/regressions (55 total passing) and browser diagnostic/error checks. Live spreadsheet rows were not available; no specific production transaction was changed and no deployment was performed.

## 2026-10-27 — simpler deletion confirmation and trash icons
- Removed the typed target-ID field from initial and pending-delete dialogs in Pengelolaan/Peserta; selected IDs are supplied internally through the unchanged RPC payload.
- Replaced table deletion text buttons with accessible inline trash icons and 44 px click areas.
- Added a final native confirmation popup with target/scope, Batal as initial focus, and explicit Ya, Hapus Data / Ya, Lanjutkan. Cancel/Escape preserve the form without a delete request; repeated submissions are guarded and retry payloads remain stable.
- Preserved backend access, stale-data, pending-transaction and audit protections; only two HTML files need replacement after the previous deletion feature. Mocked browser checks cover keyboard, cancellation, confirmation, errors/retry and mobile layout.

## 2026-10-27 — program/session/participant deletion
- Added owner-only Hapus.gs: dependency preview, confirmation/reason, child-first physical cascade, verified chunked backups in existing audit sheet, request idempotency and resumable pending deletion.
- Pengelolaan exposes Hapus program/Hapus sesi; Peserta exposes Hapus dari program and a separate whole-database identity search including participants without memberships. Identity deletion requires zero memberships; shared people/other programs are protected.
- Retained audit backups, scoring rules, indicator catalog and Drive evidence. No new sheet/columns and no automatic restore UI. Unknown-sheet references, duplicates, conflicting links, stale preview and unfinished transactions block deletion.
- Added pending guards under existing mutation locks, owner checks to five legacy mutations, retired numeric-ID maxima in ScriptProperties, and a coordinated/guarded report snapshot read. Existing sidebar/navigation and JP/behavior formulas remain unchanged.
- Added 18 meaningful deletion tests (44 total passing), browser checks at desktop/mobile, installation/recovery instructions and previews. Validation uses service mocks; live Google deletion/auth/quotas still require testing on a separate project/spreadsheet copy. No production data changes or deployment performed.

## 2026-10-25 — completed-program evaluation PDF
- Added owner-protected Laporan.gs with preview and PDF endpoints, strict completed-program checks before/after generation, read-only aggregation, existing JP/behavior snapshots and native Google Docs/Charts rendering.
- Formal PDF contains program identity, executive summary, schedule/breaks, per-session/participant attendance, validation/indicator charts, activity/leave history, JP/behavior status, limitations and follow-up. Pending/rejected notes and unavailable values remain explicit; no new grading formula or Sheets writes.
- Added a status-gated report card/modal to Pengelolaan with explicit PDF download, busy guards, retry/error feedback and Blob cleanup. Export uses temporary owner documents with Trash cleanup; no public sharing link is created.
- Added 9 report tests (26 total passing) and local desktop/mobile browser checks with mocked services. Native Google Docs export, authorization, quotas, pagination and live-data validation still require installation checks. PDF is the initial format; DOCX is not implemented.

## 2026-10-24 — Komdigi public attendance page
- Restyled Absensi.html to the user's blue reference: embedded institutional logo/name, pale blue background, centered white card, responsive fields, blue confirmation button and accessible participant selection.
- Added muatTampilanAbsensiQR to resolve the validated token's session name. The page displays the name and Datang/Pulang instead of the session ID; blank names use a descriptive fallback.
- Kept the original validator, participant lookup and save backend unchanged. Preserved request-ID reuse, response-order guards, disabled states and terminal/retry behavior.
- Five backend display tests and the 12 existing Beranda tests passed. Chromium checks covered desktop/320/390/768 px, validation failures, blank/long/HTML session names, stale search responses, keyboard selection, retry with identical payload and final rejection/success states. No production writes or Google deployment performed.

## 2026-10-24 — Beranda as the default landing page
- Added Beranda.html with whole-database program, unique-participant and session counts; upcoming/today agenda; category/status distribution; follow-up counters; program search, filters and pagination.
- Added an owner-protected, read-only muatBerandaIndex endpoint. Counts distinguish unique participants from registrations, honor spreadsheet timezone, exclude future attendance from follow-up and surface invalid relationships/schedules.
- Changed the default Web App route to Beranda, retained Index for page=monitoring, and preserved participant/profile routes and QR token priority. Added Buka Beranda to the spreadsheet menu.
- Added Beranda to the four existing admin sidebars while retaining the accepted sidebar/navigation implementation and creation modals.
- Added 12 backend tests for aggregation, empty/error cases, owner access, duplicate/foreign relationships, effective corrected times, agenda limits, timezone and routing. Local Chromium checks covered desktop/mobile UI, search/filter/pagination, escaping, sidebar click/hover/keyboard, missing navigation base and navigation round trips with program/dev context.
- Updated installation notes, context and source hashes. No Google deployment, production data writes, new database schema or changes to scoring/JP formulas performed.

## 2026-10-24 — creation forms in separate modals
- Replaced the program/session creation disclosures in Pengelolaan with native dialogs and buttons in the card headers.
- Moved manual participant entry and existing-participant lookup into a dialog opened from the participant registration card; file import remains on the page.
- Preserved drafts on close, focused the relevant form on open, blocked dismissal while saving, and kept errors inside the modal.
- Successful participant preview moves focus to the confirmation card without automatically importing. Program creation still leads to session creation.
- Kept backend contracts, request IDs, sidebar interactions and navigation unchanged. No deployment or production data changes performed.
- Local Chromium checks passed at 1440 px and 390 px with a mocked Google bridge: form focus, draft retention, required-field validation, blocked dismissal during requests, same-ID retry, program-to-session flow, break payloads, participant lookup, error messages and preview confirmation flow. Inline script/GS syntax, unique IDs and all 13 repository guardrails passed; deployed behavior is awaiting user verification.

## 2026-10-24 — accepted Codex continuation baseline
- Synced the four latest admin HTMLs after user confirmation that sidebar and navigation are normal.
- Kept backend, participant attendance page and AdminQR from the latest user-supplied source.
- Navy rounded UI and sticky institution header with embedded Komdigi logo.
- Sidebar with internal hamburger, icon rail, hover expansion/content shift, stable menu positions, Nama/Posisi and settings/logout placeholders.
- Strengthened navigation base selection, sidebar initialization and explicit-collapse behavior.
- Added AGENTS.md and PROJECT_CONTEXT.md for continuation without replaying chat history.

## Prior work included in this baseline
- Separated QR/leave dialogs, optional evidence uploads and in-page previews.
- Dynamic per-program behavioral indicators/rules and positive/negative notes.
- Dedicated participant page and profile with attendance, behavior, leave and correction histories.
- Session-specific leave monitoring.

## Validation
- Inline JavaScript syntax checks.
- DOM simulation of all four pages with Google bridge mocks: desktop/mobile sidebar interactions and dev/exec URL selection.
- User confirmed latest deployed sidebar/navigation behavior is normal.
- Not a claim of complete live-data, upload, security or scoring verification.
