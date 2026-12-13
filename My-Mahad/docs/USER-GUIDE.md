# User Guide — My-Mahad

**Versi:** 1.0.1  
**Tanggal:** 13 Desember 2026  
**Kelompok:** 5 — Kelas A  
**Mata Kuliah:** Pemrograman Mobile  
**Dosen Pengampu:** Mohamad Firdaus, M.Kom  

## Anggota Kelompok
1. Mohammad Sofyan Nurseha — 2488010031
2. Faiz Alfareesi — 2488010012
3. Ashfahani Hasyim — 22880100
4. Nisa Naila — 24880100

## Daftar Isi

1. [Pengantar](#1-pengantar)
2. [Cara Instalasi](#2-cara-instalasi)
3. [Akun dan Peran](#3-akun-dan-peran)
4. [Panduan per Fitur](#4-panduan-per-fitur)
   - [Mahasiswa](#fitur-mahasiswa): Beranda, Reservasi, Pengaduan, AI, Riwayat, Absensi, Info Tutor, Profil.
   - [Admin](#fitur-admin): Dashboard, Pengajuan Reservasi, Kelola Kamar, Kelola Pengaduan, Verifikasi AI, Kelola Absensi, Kelola Tutor.
5. [Troubleshooting](#5-troubleshooting)
6. [FAQ](#6-faq)
7. [Changelog](#7-changelog)

## 1. Pengantar

My-Mahad adalah aplikasi mobile pengelolaan asrama mahasiswa yang membantu mahasiswa mengajukan reservasi kamar, melaporkan kerusakan fasilitas, mengikuti absensi kegiatan, dan melihat informasi tutor. Admin dapat meninjau reservasi, mengelola status kamar, menangani pengaduan, membuka sesi absensi, serta mengelola tutor dan jadwal. Aplikasi memiliki asisten AI untuk merekomendasikan jenis fasilitas dan prioritas pengaduan berdasarkan deskripsi. Keputusan akhir mengenai prioritas tetap berada pada admin.

**Pengguna panduan:** mahasiswa penghuni atau calon penghuni asrama dan admin/petugas pengelola asrama.

## 2. Cara Instalasi

**Prasyarat:** perangkat Android, file APK My-Mahad v1.0.1 dari pengelola, ruang penyimpanan yang cukup, dan koneksi internet.

- File APK: application-54db1116-7a06-4780-a99c-0b2a1e6918f5.apk
- Tautan unduh: [Unduh APK My-Mahad](https://drive.google.com/drive/folders/1br-n05mJtfVJJcKF4vXIrN937Bq0kgs7?usp=sharing)
- Versi: 1.0.1.

1. Buka tautan APK yang diberikan pengelola.
2. Unduh file APK.
3. Buka file APK yang telah diunduh.
4. Jika Android meminta izin pemasangan dari sumber tersebut, izinkan untuk sumber tepercaya itu.
5. Ketuk **Instal**.
6. Ketuk **Buka** setelah pemasangan selesai.

**Hasil:** ikon My-Mahad pada perangkat dan layar awal aplikasi. Jika belum memiliki sesi login, pengguna diarahkan ke layar masuk. Aplikasi dapat digunakan langsung tanpa laptop atau Expo Go.

**Izin aplikasi:** akses galeri saat memilih foto, lokasi ketika menggunakan absensi, dan kamera saat memindai QR. Berikan izin ketika fitur membutuhkannya. Jika izin ditolak, fitur terkait dapat tidak berfungsi.

**Bila gagal:** pastikan APK berasal dari pengelola dan unduhan selesai. Jika Android menolak pembaruan, hubungi pengelola; jangan langsung menghapus aplikasi karena data lokal dapat hilang.

## 3. Akun dan Peran

| Peran | Cara memperoleh akun | Hak penggunaan |
| --- | --- | --- |
| Mahasiswa | Pendaftaran melalui aplikasi, atau Google dengan melengkapi data diri jika diminta | Beranda, reservasi, pengaduan dan AI, absensi, tutor, profil |
| Admin | Akun dengan hak admin yang disediakan pengelola | Dashboard, pengajuan reservasi, kamar, pengaduan dan verifikasi prioritas, absensi, tutor |

### 3.1 Daftar akun mahasiswa

**Tujuan:** membuat akun mahasiswa. **Prasyarat:** identitas mahasiswa yang benar dan koneksi internet.

1. Buka layar masuk.
2. Ketuk **Daftar**.
3. Isi data yang diminta pada layar **Daftar Akun**.
4. Ketuk **Daftar**.
5. Ikuti instruksi yang muncul pada layar.

**Hasil:** pemberitahuan hasil pendaftaran atau petunjuk berikutnya.

**Bila gagal:** periksa kelengkapan data dan pesan validasi. Hubungi pengelola jika data mahasiswa tidak dapat digunakan.

<img src="Screenshot/register.jpeg" width="50%" alt="Tampilan My-Mahad">

### 3.2 Masuk dengan NIM dan password

**Prasyarat:** akun aktif dan internet.

1. Buka aplikasi.
2. Isi kolom **NIM** dengan NIM atau identitas akun yang diberikan pengelola.
3. Isi kolom **Password**.
4. Ketuk **Masuk**.

**Hasil:** mahasiswa masuk ke Beranda; admin diarahkan ke Dashboard sesuai peran akun.

**Bila gagal:** periksa NIM, password dan koneksi. Jangan membagikan password kepada pengguna lain.

<img src="Screenshot/login.jpeg" width="50%" alt="Tampilan My-Mahad">

### 3.3 Masuk atau daftar dengan Google

**Prasyarat:** akun Google dan internet.

1. Ketuk **Masuk dengan Google** pada layar login (atau **Daftar dengan Google** pada layar pendaftaran).
2. Pilih akun Google.
3. Ikuti proses autentikasi Google.
4. Jika layar **Lengkapi Data Diri** muncul, isi **Nama Lengkap**.
5. Isi **NIM** jika diminta.
6. Ketuk **Simpan & Lanjutkan**.

**Hasil:** aplikasi kembali terbuka setelah autentikasi dan menampilkan layar sesuai akun.

**Bila gagal:** periksa koneksi, ulangi proses dan hubungi pengelola bila browser tidak kembali ke aplikasi. Jangan memasukkan password Google di luar halaman autentikasi Google.

<img src="Screenshot/lengkapi_data.jpeg" width="50%" alt="Tampilan My-Mahad">

## 4. Panduan per Fitur

### Fitur Mahasiswa

#### 4.1 Beranda

**Tujuan:** membuka layanan utama mahasiswa. **Prasyarat:** masuk sebagai mahasiswa.

1. Ketuk tab **Beranda**.
2. Pilih layanan yang ingin digunakan, misalnya reservasi, absensi, atau informasi tutor.

**Hasil:** halaman awal mahasiswa dengan akses ke layanan asrama.

**Bila gagal:** buka ulang aplikasi dan pastikan koneksi tersedia.

<img src="Screenshot/dashboard.jpeg" width="50%" alt="Tampilan My-Mahad">

#### 4.2 Reservasi Kamar

**Tujuan:** mengajukan kamar yang tersedia. **Prasyarat:** akun mahasiswa, internet, dan kamar berstatus Kosong.

1. Ketuk tab **Reservasi**.
2. Pilih gedung.
3. Pilih kamar berstatus **Kosong**.
4. Periksa pilihan kamar.
5. Ketuk tombol pengajuan reservasi.
6. Pada dialog **Ajukan reservasi?**, ketuk **Ajukan**.

**Hasil:** pemberitahuan **Pengajuan reservasi terkirim**. Pengajuan menunggu keputusan admin; belum berarti kamar disetujui.

**Bila gagal:** jika kamar sudah terisi atau Maintenance, pilih kamar lain. Jika muncul **Pengajuan gagal**, baca pesan dan periksa koneksi sebelum mencoba kembali.

<img src="Screenshot/reservasi.jpeg" width="50%" alt="Tampilan My-Mahad">

#### 4.3 Membuat Pengaduan Fasilitas

**Tujuan:** mengirim laporan kerusakan fasilitas kepada pengelola. **Prasyarat:** masuk sebagai mahasiswa, mengetahui lokasi dan kondisi kerusakan, serta internet untuk mengirim laporan.

1. Ketuk tab **Pengaduan**.
2. Pilih **Buat Pengaduan**.
3. Isi lokasi kerusakan.
4. Isi deskripsi kerusakan dengan jelas.
5. Pilih **Jenis Fasilitas** secara manual atau ikuti langkah AI pada bagian 4.4.
6. Jika memilih **Lainnya**, isi **Nama Fasilitas Lainnya**.
7. Jika ingin melampirkan gambar, ketuk area **Foto Kerusakan**.
8. Pilih foto dari galeri.
9. Ketuk **Kirim Pengaduan**.

**Hasil:** pemberitahuan hasil pengiriman dan laporan dapat diperiksa pada riwayat.

**Bila gagal:** lengkapi lokasi, deskripsi, dan jenis fasilitas. Jika foto gagal diunggah, periksa koneksi dan pilih ulang foto; hubungi pengelola bila berulang.

<img src="Screenshot/pengaduan.jpeg" width="50%" alt="Tampilan My-Mahad">

#### 4.4 Asisten AI Pengaduan

**Tujuan:** membantu menentukan jenis fasilitas dan memberikan rekomendasi prioritas kepada admin. **Prasyarat:** APK versi 1.0.1 dan deskripsi kerusakan yang jelas.

1. Buka **Buat Pengaduan**.
2. Isi lokasi kerusakan.
3. Isi deskripsi, misalnya `Lampu kamar tidak menyala meskipun saklar sudah dinyalakan.`
4. Ketuk **Analisis dengan AI** pada kartu **Asisten AI Pengaduan**.
5. Baca **Rekomendasi jenis fasilitas**.
6. Baca **Confidence model** yang ditampilkan.
7. Ketuk **Gunakan rekomendasi** jika jenis fasilitas sesuai.
8. Jika jenis tidak sesuai, pilih jenis fasilitas secara manual.
9. Lengkapi laporan dan ketuk **Kirim Pengaduan** jika siap dikirim.

**Hasil:** rekomendasi jenis fasilitas dan skor confidence dalam persen. Jika analisis berhasil, tombol dapat berubah menjadi **Analisis ulang**. Rekomendasi prioritas diteruskan kepada admin untuk ditinjau.

| Jenis yang dapat direkomendasikan | Prioritas yang dapat direkomendasikan kepada admin |
| --- | --- |
| Tempat Tidur, Meja Belajar, Pintu / Jendela, Lemari, Lampu, Kamar Mandi, Lainnya | Rendah, Sedang, Tinggi |

**Bila gagal:** jika muncul pesan **AI belum mengenali deskripsi ini. Pilih jenis secara manual.**, tulis deskripsi lebih jelas atau lanjutkan secara manual. Jika muncul **Confidence rendah. Periksa kembali rekomendasi ini.**, jangan langsung menerima hasil AI. Jika analisis gagal, pastikan versi APK terbaru dan laporkan ke pengelola.

<img src="Screenshot/analisis_ai.jpeg" width="50%" alt="Tampilan My-Mahad">

#### 4.5 Riwayat Pengaduan

**Tujuan:** memantau laporan yang sudah dibuat. **Prasyarat:** akun mahasiswa dan internet.

1. Ketuk **Pengaduan**.
2. Pilih tab riwayat pengaduan.
3. Periksa laporan dan status yang ditampilkan.

**Hasil:** daftar laporan milik mahasiswa dengan status baru, diproses, atau selesai sesuai data yang tersedia.

**Bila gagal:** buka kembali tab riwayat atau muat ulang jika tersedia. Jika daftar kosong, pastikan laporan sebelumnya berhasil dikirim.

<img src="Screenshot/riwayat.jpeg" width="50%" alt="Tampilan My-Mahad">

#### 4.6 Absensi Kegiatan

**Tujuan:** mencatat kehadiran pada kegiatan asrama melalui QR dan verifikasi lokasi. **Prasyarat:** sesi aktif dari admin, berada di lokasi gedung kegiatan, internet, izin lokasi dan kamera.

1. Buka layanan **Absensi** dari Beranda.
2. Izinkan akses lokasi jika diminta.
3. Periksa sesi pada bagian **Sesi Berlangsung**.
4. Ketuk **Scan QR Absen**.
5. Izinkan akses kamera jika diminta.
6. Arahkan kamera ke QR yang ditampilkan admin.
7. Periksa hasil absensi.
8. Buka bagian **Riwayat Absen** untuk melihat catatan.

**Hasil:** pesan **Absen berhasil** jika validasi berhasil, dan riwayat kehadiran sesuai data. QR admin berganti secara berkala; gunakan QR terbaru.

**Bila gagal:** jika muncul **Anda belum berada di gedung kegiatan**, menuju lokasi yang benar dan ketuk **Periksa Lokasi Lagi**. Jika **Izin lokasi diperlukan** atau kamera ditolak, aktifkan izin terkait. Jika **Belum ada sesi absen**, hubungi admin untuk memastikan jadwal sesi.

<img src="Screenshot/absen.jpeg" width="50%" alt="Tampilan My-Mahad">

#### 4.7 Info Tutor

**Tujuan:** mengetahui pembimbing dan jadwal kegiatan. **Prasyarat:** akun mahasiswa dan data tutor aktif.

1. Buka layanan **Info Tutor**.
2. Baca **Jadwal Hari Ini**.
3. Isi **Cari nama tutor…** jika ingin mencari tutor tertentu.
4. Pilih tutor pada **Daftar Tutor**.
5. Baca informasi pada **Detail Tutor** dan **Jadwal Mengajar**.

**Hasil:** informasi tutor aktif serta jadwal yang telah diinput admin.

**Bila gagal:** jika **Belum ada data tutor** atau **Jadwal belum tersedia**, hubungi pengelola. Jika pencarian tidak menemukan tutor, periksa ejaan nama.

<img src="Screenshot/tutor.jpeg" width="50%" alt="Tampilan My-Mahad">

#### 4.8 Profil dan Keluar

**Tujuan:** melihat identitas akun, memperbarui profil, dan keluar dari aplikasi. **Prasyarat:** sudah masuk; perubahan nama memerlukan internet.

1. Ketuk tab **Profil**.
2. Ketuk **Edit Profil** untuk mengubah nama.
3. Isi **Nama Lengkap**.
4. Ketuk **Simpan Perubahan**.

**Hasil:** pesan **Profil diperbarui!** jika berhasil; NIM tidak dapat diubah dari layar ini.

Untuk foto profil, ketuk ikon kamera, berikan izin galeri, dan pilih gambar. Ketuk foto yang tampil untuk membuka pilihan **Ganti Foto** atau **Hapus Foto**. Foto profil bersifat lokal dan tidak dijamin tersimpan setelah aplikasi dibuka ulang.

Untuk keluar, ketuk **Keluar**. Aplikasi kembali ke layar login.

**Bila gagal:** periksa pesan validasi dan koneksi. Jika lupa password, hubungi pengelola.

<img src="Screenshot/profil.jpeg" width="50%" alt="Tampilan My-Mahad">

### Fitur Admin

#### 4.9 Dashboard Admin

**Tujuan:** melihat ringkasan pengelolaan asrama. **Prasyarat:** akun admin dan internet.

1. Masuk sebagai admin.
2. Ketuk tab **Dashboard**.
3. Periksa ringkasan data yang ditampilkan.
4. Pilih tab layanan yang ingin dikelola.

**Hasil:** ringkasan data asrama serta akses Reservasi, Kamar, Pengaduan, Absensi, dan Tutor.

**Bila gagal:** jika muncul **Sebagian data gagal dimuat**, periksa koneksi dan muat ulang.

<img src="Screenshot/dashboard_admin.jpeg" width="50%" alt="Tampilan My-Mahad">

#### 4.10 Pengajuan Reservasi

**Tujuan:** meninjau permintaan kamar mahasiswa. **Prasyarat:** akun admin, internet, dan pengajuan masuk.

1. Ketuk tab **Reservasi**.
2. Pilih kelompok pengajuan menunggu.
3. Baca identitas dan pilihan kamar pada kartu pengajuan.
4. Ketuk **Setujui** jika pengajuan dapat diterima, atau **Tolak** jika tidak.
5. Konfirmasi keputusan pada dialog yang muncul.
6. Periksa pengajuan pada kelompok status hasil keputusan.

**Hasil:** status berubah menjadi disetujui atau ditolak jika penyimpanan berhasil.

**Bila gagal:** jika **Tidak ada pengajuan menunggu**, tidak ada permintaan yang perlu diproses pada filter tersebut. Jika **Gagal menyimpan keputusan**, periksa pesan sebelum mengulangi tindakan.

<img src="Screenshot/kelola_reservasi.jpeg" width="50%" alt="Tampilan My-Mahad">

#### 4.11 Kelola Kamar

**Tujuan:** memperbarui ketersediaan kamar. **Prasyarat:** akun admin dan data gedung/kamar tersedia.

1. Ketuk tab **Kamar**.
2. Pilih gedung.
3. Pilih kamar pada lantai yang ditampilkan.
4. Baca status kamar saat ini.
5. Pilih status baru pada bagian **Ubah status menjadi**.
6. Ikuti konfirmasi jika muncul.

**Hasil:** status **Kosong**, **Terisi**, atau **Maintenance** dan pemberitahuan **Status kamar diperbarui** jika berhasil.

**Bila gagal:** jika **Gagal memuat data kamar**, ketuk **Coba lagi**. Jika **Gagal menyimpan perubahan**, periksa koneksi dan pesan yang tampil.

<img src="Screenshot/kelola_kamar.jpeg" width="50%" alt="Tampilan My-Mahad">

#### 4.12 Kelola Pengaduan

**Tujuan:** menindaklanjuti laporan kerusakan. **Prasyarat:** akun admin, internet, dan laporan mahasiswa.

1. Ketuk tab **Pengaduan**.
2. Buka daftar laporan baru.
3. Baca lokasi, jenis fasilitas, deskripsi, dan foto jika tersedia.
4. Ketuk **Proses Laporan** jika penanganan dimulai.
5. Konfirmasi pada dialog **Proses laporan ini?**.
6. Buka daftar laporan diproses setelah pekerjaan selesai.
7. Ketuk **Tandai Selesai**.
8. Konfirmasi pada dialog **Tandai selesai?**.

**Hasil:** laporan berpindah dari baru ke diproses lalu selesai setelah perubahan tersimpan. Jangan tandai selesai jika kerusakan belum ditangani.

**Bila gagal:** gunakan **Coba lagi** jika daftar gagal dimuat. Jika **Gagal menyimpan perubahan**, periksa koneksi dan baca pesan.

<img src="Screenshot/kelola_pengaduan.jpeg" width="50%" alt="Tampilan My-Mahad">

#### 4.13 Verifikasi Prioritas AI (Admin)

**Tujuan:** meninjau rekomendasi AI dan menentukan prioritas final berdasarkan kondisi nyata. **Prasyarat:** akun admin, laporan masuk, dan internet. Rekomendasi AI tersedia pada laporan yang berhasil dianalisis dan disimpan.

1. Buka **Kelola Pengaduan**.
2. Pilih **Semua** pada **Filter prioritas** atau pilih tingkat yang ingin ditinjau.
3. Baca bagian **Analisis AI** pada kartu laporan jika tersedia.
4. Periksa **Jenis AI**, **Prioritas AI**, dan confidence.
5. Bandingkan prediksi dengan deskripsi, foto, dan kondisi fasilitas.
6. Pada **Verifikasi prioritas** atau **Ubah prioritas final**, pilih Rendah, Sedang, atau Tinggi.
7. Konfirmasi pada dialog **Simpan prioritas final?**.
8. Periksa label **Terverifikasi** dan **Prioritas admin**.

**Hasil:** prioritas final admin tampil sebagai prioritas yang digunakan; sebelum verifikasi, rekomendasi AI dapat dipakai untuk filter awal. Filter **Belum diverifikasi** membantu menemukan laporan yang belum ditinjau. Laporan tanpa rekomendasi AI tetap perlu ditangani secara manual.

**Bila gagal:** jika filter kosong, pilih **Semua**. Jika penyimpanan gagal, periksa koneksi dan hak akses admin. Jangan mengabaikan laporan berbahaya karena rekomendasi AI rendah.

<img src="Screenshot/verifikasi_prioritas.jpeg" width="50%" alt="Tampilan My-Mahad">

#### 4.14 Kelola Absensi

**Tujuan:** membuat sesi absensi dan memantau kehadiran. **Prasyarat:** akun admin, tutor aktif, gedung dengan konfigurasi lokasi, dan internet.

1. Ketuk tab **Absensi**.
2. Isi nama kegiatan pada **Buka Sesi Baru**.
3. Pilih **Tutor**.
4. Pilih **Gedung**.
5. Pilih **Durasi sesi**.
6. Ketuk **Buka Sesi & Tampilkan QR**.
7. Tampilkan QR kepada mahasiswa yang hadir.
8. Periksa daftar **Sudah hadir**.
9. Untuk melihat kembali sesi, pilih **Tampilkan QR & Kehadiran** pada sesi aktif atau **Lihat Kehadiran** pada sesi yang sudah berakhir.

**Hasil:** QR sesi dan daftar mahasiswa yang berhasil absen. QR diperbarui secara berkala. Gunakan QR yang sedang ditampilkan.

**Bila gagal:** jika belum ada tutor aktif, tambahkan tutor. Jika lokasi gedung belum diatur atau QR tidak tersedia, hubungi pengelola konfigurasi dan periksa sesi sebelum membuka ulang.

<img src="Screenshot/kelola_absen.jpeg" width="50%" alt="Tampilan My-Mahad">

#### 4.15 Kelola Tutor dan Jadwal

**Tujuan:** mengelola pembimbing serta jadwal kegiatan. **Prasyarat:** akun admin dan internet.

**Tambah tutor:**

1. Ketuk tab **Tutor**.
2. Pilih **Daftar Tutor**.
3. Ketuk **Tambah Tutor**.
4. Isi **Nama lengkap** dan lengkapi data tutor yang diminta.
5. Atur **Status aktif** sesuai kondisi tutor.
6. Ketuk **Simpan Tutor**.

**Tambah jadwal:**

1. Pilih tab **Jadwal**.
2. Ketuk **Tambah Jadwal**.
3. Pilih tutor.
4. Isi **Nama kegiatan**.
5. Pilih **Hari**.
6. Isi **Jam mulai**.
7. Isi **Jam selesai**.
8. Ketuk **Simpan Jadwal**.

**Hasil:** tutor atau jadwal baru muncul pada daftar. Tutor nonaktif tidak tampil pada Info Tutor mahasiswa. Untuk mengubah data, gunakan aksi edit pada entri terkait; untuk menghapus jadwal, periksa dialog **Hapus jadwal?** sebelum konfirmasi.

**Bila gagal:** jika **Aksi gagal**, periksa pesan dan kelengkapan input. Jika belum ada tutor aktif, tambahkan atau aktifkan tutor terlebih dahulu.

<img src="Screenshot/kelola-tutor.jpeg" width="50%" alt="Tampilan My-Mahad">

## 5. Troubleshooting

Berikut beberapa kendala yang mungkin terjadi saat menggunakan aplikasi My-Mahad beserta cara mengatasinya.

| Gejala | Penyebab yang mungkin | Perbaikan |
| --- | --- | --- |
| Form AI tidak muncul | Halaman tidak sesuai atau aplikasi belum diperbarui | Buka kembali form pengaduan dan pastikan aplikasi versi terbaru |
| Analisis AI gagal | Model AI gagal dimuat | Gunakan APK v1.0.1 atau pilih jenis pengaduan secara manual |
| Upload foto gagal | Format atau mekanisme upload bermasalah | Gunakan APK terbaru dan pilih ulang foto |
| AI tidak mengenali deskripsi | Kata tidak dikenali oleh model | Perjelas deskripsi atau pilih jenis secara manual |
| Confidence AI rendah | Model kurang yakin terhadap hasil analisis | Periksa dan koreksi rekomendasi AI secara manual |
| Login gagal | NIM, password, atau koneksi bermasalah | Periksa kembali informasi login dan koneksi internet |
| Login Google gagal | Koneksi atau proses pengalihan login bermasalah | Ulangi login atau hubungi pengelola |
| Lokasi absensi ditolak | Di luar lokasi gedung atau izin lokasi belum aktif | Aktifkan izin lokasi dan lakukan pemeriksaan ulang di lokasi kegiatan |
| Kamera gagal memindai QR | Izin kamera belum aktif atau QR tidak berlaku | Aktifkan izin kamera dan gunakan QR terbaru |
| Daftar pengaduan kosong | Belum ada pengaduan atau filter tidak sesuai | Pilih filter Semua |
| Tutor tidak ditemukan | Tutor belum tersedia atau pencarian tidak sesuai | Periksa kata kunci atau hubungi admin |
| Lupa password | Pengguna tidak mengingat password akun | Hubungi pengelola akun |

## 6. FAQ

**Apakah My-Mahad memerlukan internet?**  
Ya. Gunakan koneksi internet untuk login, reservasi, pengiriman pengaduan, absensi, dan sinkronisasi data. Model AI disertakan di perangkat.

**Siapa saja yang dapat menggunakan aplikasi?**  
Mahasiswa dan admin. Hak akses mengikuti peran akun; mahasiswa tidak melakukan verifikasi prioritas final atau pengelolaan data admin.

**Apakah rekomendasi AI wajib digunakan?**  
Tidak. Mahasiswa dapat menentukan jenis fasilitas secara manual. Admin menentukan prioritas akhir berdasarkan kondisi nyata.

**Apakah confidence 90% berarti model pasti benar?**  
Tidak. Confidence adalah skor keluaran model untuk prediksi tertentu, bukan jaminan kebenaran atau angka akurasi keseluruhan.

**Di mana data disimpan?**  
Data akun dan layanan disimpan melalui Supabase, termasuk lampiran foto pengaduan. Model AI tersedia di perangkat, sedangkan foto profil bersifat lokal.

**Apakah APK membutuhkan laptop atau Expo Go?**  
Tidak. APK dapat langsung dipasang dan digunakan pada perangkat Android.

**Bagaimana memperbarui aplikasi?**  
Unduh dan instal APK terbaru dari pengelola. Jika pembaruan gagal, hubungi pengelola sebelum menghapus aplikasi lama.

**Apa yang harus dilakukan jika terjadi kerusakan berbahaya?**  
Segera hubungi petugas asrama. Jangan menunggu prediksi AI atau perubahan status laporan.

## 7. Changelog

| Versi | Tanggal | Perubahan |
| --- | --- | --- |
| 1.0.0 | 12 Desember 2026 | Rilis awal APK Android dengan fitur pengelolaan asrama dan asisten AI pengaduan. |
| 1.0.1 | 13 Desember 2026 (tanggal panduan) | Pembaruan ikon My-Mahad, perbaikan pemuatan model AI pada Android, dan perbaikan unggah foto pengaduan. |
