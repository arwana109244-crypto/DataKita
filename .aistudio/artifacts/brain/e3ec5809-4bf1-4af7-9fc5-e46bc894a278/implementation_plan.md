# DataKita — Platform Belajar Database Interaktif (Dengan Sistem Login, Batasan Admin & Siswa, serta CRUD Materi/Video)

Platform edukasi web interaktif berbahasa Indonesia santai (dengan istilah teknis Inggris standar industri) yang memandu pemula dari nol hingga siap berkarier melalui kurikulum 7 bab lengkap, visualisasi interaktif, sandbox SQL langsung di browser, video YouTube terkurasi, kuis akhir modul, **halaman login terpadu**, **pemisahan hak akses tegas antara Admin dan Siswa**, serta **panel CRUD Materi & Video khusus Admin**.

## User Review & Critical Decisions

> [!IMPORTANT]
> Rencana ini telah diperbarui untuk menyertakan sistem akun, halaman login, pemisahan peran Admin vs Siswa, dan fitur CRUD Materi & Video oleh Admin:

- **Sistem Autentikasi & Persistensi (Firebase Auth + Firestore)**: Karena Admin harus bisa menambah, mengubah, dan menghapus materi serta video yang langsung tampil untuk seluruh Siswa—dan setiap Siswa membutuhkan penyimpanan progres yang terpisah serta aman—platform menggunakan **Firebase Authentication (Google Sign-In)** dan **Cloud Firestore** sebagai backend basis data dan otorisasi. *(Pada tahap implementasi, Anda akan diminta menyetujui aktivasi Firebase satu kali).*
- **Batasan Peran Tegas (Admin vs Siswa)**:
  - **Siswa (`student`)**: Fokus belajar penuh (baca materi, coba visualisasi, jalankan Lab SQL, tonton video, kerjakan kuis, tulis catatan pribadi, dan simpan progres belajarnya sendiri). **Tidak memiliki akses** ke halaman admin maupun tombol edit/hapus materi & video.
  - **Admin (`admin`)**: Memiliki akses penuh ke **Dashboard Admin** untuk melakukan **CRUD (Create, Read, Update, Delete)** terhadap Bab, Sub-Materi, Latihan Wajib, Soal Kuis, dan Video YouTube, serta tetap dapat meninjau tampilan belajar seperti siswa.
- **Gaya Visual & Bahasa**: Tetap hangat, ramah pemula, dan *playful* dengan ilustrasi bersahabat; penyampaian materi menggunakan Bahasa Indonesia santai dengan istilah teknis Inggris standar industri.
- **Lab SQL Terisolasi**: Sandbox SQL tetap berjalan aman di browser pengguna via SQLite WebAssembly (`sql.js`) sehingga Siswa bebas bereksperimen query tanpa menyentuh database aplikasi utama.

---

## 1. Overview & Core Concept

- **What It Does**: Menghadirkan ruang belajar database interaktif 7 bab lengkap untuk Siswa, sekaligus ruang manajemen konten (CMS Kurikulum & Video) yang aman bagi Admin.
- **Target Audience / Persona**:
  1. **Siswa / Pembelajar Pemula**: Mempelajari konsep database dari nol secara terstruktur, interaktif, dan terukur progresnya per akun.
  2. **Admin / Pengajar**: Mengelola kurikulum, memperbarui materi teks/contoh SQL, menambah atau mengganti video YouTube beserta *timestamps*-nya tanpa perlu menyentuh kode program.
- **Key Value**: Perubahan materi atau video oleh Admin di website langsung tersinkron ke seluruh Siswa dengan batasan keamanan yang ditegakkan baik di antarmuka maupun di aturan server database.

---

## 2. Sistem Login, Penentuan Peran & Batasan Admin vs Siswa

### A. Cara Kerja Halaman Login (`/login`)

```
┌─────────────────────────────────────────────────────────────────────────┐
│  HALAMAN LOGIN DATAKITA                                                 │
│                                                                         │
│  • Penjelasan ringkas peran: Akun Siswa vs Akun Pengelola (Admin)       │
│  • Tombol Utama: [ Masuk dengan Google ] (Firebase signInWithPopup)     │
└───────────────────────────────┬─────────────────────────────────────────┘
                                │ Login Berhasil (Token Terverifikasi)
                                ▼
┌─────────────────────────────────────────────────────────────────────────┐
│  PENGECEKAN PROFIL & PERAN DI FIRESTORE (/users/{uid})                  │
│                                                                         │
│  • Email pemilik utama (arwana109244@gmail.com) atau email yang         │
│    didaftarkan Admin  ──▶ Role: "admin"  ──▶ Arahkan ke Pilihan Mode /  │
│                                              Dashboard Admin            │
│  • Pengguna baru lainnya ──▶ Role: "student" ──▶ Arahkan ke Ruang       │
│                                                  Belajar Siswa          │
└─────────────────────────────────────────────────────────────────────────┘
```

1. **Alur Masuk Aman (Google Sign-In)**: Pengguna menekan tombol **Masuk dengan Google** pada halaman Login. Sistem menggunakan `signInWithPopup` dari Firebase Authentication (tidak ada penyimpanan kata sandi mentah di klien atau `localStorage`).
2. **Pembuatan Profil & Penentuan Peran Otomatis**:
   - Saat login pertama kali, sistem memeriksa dokumen profil di Firestore (`users/{uid}`).
   - Akun email pemilik utama aplikasi secara otomatis dikenali sebagai **Admin awal** (dan dapat ditetapkan perannya melalui aturan keamanan Firestore).
   - Setiap pengguna lain yang mendaftar secara otomatis dibuatkan profil dengan peran **`student` (Siswa)**—aturan keamanan server menolak segala upaya akun baru untuk mengisi `role: "admin"` sendiri.
3. **Pemisahan Sesi & Tampilan Pasca-Login**:
   - Pengguna dengan peran **`student`** hanya melihat navigasi belajar Siswa dan diarahkan langsung ke peta kurikulum / bab terakhir yang dipelajari.
   - Pengguna dengan peran **`admin`** melihat tautan tambahan **Kelola Konten (Admin)** di navigasi untuk masuk ke Dashboard CRUD Materi & Video, dan juga dapat berpindah ke mode pratinjau belajar.
4. **Penjagaan Akses Tamu (Belum Login)**: Pengunjung yang belum login melihat halaman Beranda pengenalan kurikulum dan tombol menuju **Halaman Login** (atau pratinjau terbatas Bab 1 secara *read-only* dengan ajakan masuk untuk menyimpan progres & mengakses seluruh bab/lab).

### B. Matriks Batasan Hak Akses (RBAC)

| Kemampuan / Fitur | Pengunjung (Belum Login) | Siswa (`student`) | Admin (`admin`) |
| :--- | :--- | :--- | :--- |
| Lihat Halaman Depan & Login | Ya | Ya | Ya |
| Baca Materi Bab 1–7 & Tonton Video | Pratinjau Terbatas | Penuh (Live dari Firestore) | Penuh |
| Gunakan Lab SQL, Visualisasi & Kuis | Terbatas / Tidak Tersimpan | Penuh & Tersimpan per Akun | Penuh |
| Tulis Catatan Pribadi & Checklist Latihan | Tidak | Ya (Hanya Milik Sendiri) | Ya (Milik Sendiri) |
| Lihat Progres / Catatan Siswa Lain | Tidak | Tidak (Ditolak Server) | Tidak (Privasi Siswa Terjaga) |
| Akses Halaman Dashboard Admin | Tidak (Diblokir) | Tidak (Diblokir Rute & UI) | Ya |
| **CRUD Materi** (Tambah/Edit/Hapus Bab & Sub-Materi) | Tidak (Ditolak Rules) | Tidak (Ditolak Rules) | **Ya (Penuh)** |
| **CRUD Video YouTube** (Tambah/Edit/Hapus Video & Timestamps) | Tidak (Diblokir Rules) | Tidak (Ditolak Rules) | **Ya (Penuh)** |
| **Kelola Soal Kuis** (Tambah/Ubah/Hapus Pertanyaan) | Tidak | Tidak | **Ya (Penuh)** |

---

## 3. User Experience, App Flow, Wireframe & Panel CRUD Admin

### A. Alur Pengguna & Navigasi Utama

```
┌──────────────────┐     Login Siswa     ┌───────────────────────────────┐
│  Beranda &       │ ──────────────────▶ │  Ruang Belajar Siswa          │
│  Halaman Login   │                     │  (7 Bab, Visualisasi, Lab SQL,│
│  (/ & /login)    │                     │   Video YouTube, Kuis, Progres│
└────────┬─────────┘                     └───────────────────────────────┘
         │
         │ Login Admin
         ▼
┌────────────────────────────────────────────────────────────────────────┐
│  Dashboard Admin (/admin) — Manajemen Kurikulum & Video                │
│  ├─ Tab 1: Kelola Bab & Materi (Create / Edit / Delete / Urutkan)      │
│  ├─ Tab 2: Kelola Video YouTube (Create / Edit / Delete + Timestamps)  │
│  ├─ Tab 3: Kelola Soal Kuis per Bab                                    │
│  └─ Tombol Aksi: Sinkronisasi Kurikulum Awal (7 Bab Standar)           │
└────────────────────────────────────────────────────────────────────────┘
```

- **Top Bar 3-Zona**:
  1. *Kiri*: Wordmark `DataKita`.
  2. *Tengah*: Navigasi kontekstual sesuai peran:
     - Untuk Siswa: `Kurikulum`, `Lab SQL`, `Peta Visual`, `Progres Saya`.
     - Untuk Admin: `Kurikulum`, `Lab SQL`, `Panel Admin`, `Progres Saya`.
  3. *Kanan*: 1 tombol aksi utama (`Masuk` saat belum login; tombol akun/Keluar atau aksi cepat saat sudah login).

### B. Wireframe Panel CRUD Admin & Ruang Belajar Siswa

```
PANEL ADMIN (KHUSUS ROLE === "admin"):
+-------------------------------------------------------------------------+
| DataKita          Kurikulum   Lab SQL   Panel Admin   Progres   [Keluar]|
+-------------------+-----------------------------------------------------+
| KELOLA KONTEN     | Dashboard Admin · Manajemen Materi & Video          |
|                   | [Bab & Materi]  [Video YouTube]  [Kuis]             |
| + Tambah Bab Baru +-----------------------------------------------------+
|                   | DAFTAR BAB / VIDEO       | EDITOR FORM CRUD         |
| 01. Fondasi Data  | • Bab 1: Fondasi... [E][H]| Judul Bab: [__________] |
| 02. Desain & ERD  | • Bab 2: Anatomi... [E][H]| Minggu   : [__________] |
| 03. Instalasi     | • Video: Basis Data [E][H]| URL/ID YT: [__________] |
| ...               |                          | Isi Materi / Sub-Bab:    |
|                   | [Inisialisasi 7 Bab Awal]| [______________________] |
|                   |                          | [Simpan Perubahan]       |
+-------------------+--------------------------+--------------------------+
```

### C. Fitur CRUD Lengkap di Panel Admin
1. **CRUD Bab & Sub-Materi (`chapters` & `lessons`)**:
   - **Create**: Tambah bab baru atau sub-materi baru di dalam bab tertentu (judul, target belajar, rentang minggu, isi penjelasan, contoh sintaks SQL, dan poin Latihan Wajib).
   - **Read**: Lihat daftar seluruh bab beserta jumlah sub-materi, video, dan soal kuis dalam tabel rapi (`tabular-nums`).
   - **Update**: Ubah teks materi, perbaiki contoh SQL, atau susun ulang urutan bab/sub-materi langsung lewat form editor yang nyaman.
   - **Delete**: Hapus sub-materi, video, atau bab dengan dialog konfirmasi pengaman sebelum eksekusi.
2. **CRUD Video YouTube (`videos`)**:
   - **Create & Update**: Masukkan tautan atau ID video YouTube (sistem otomatis mengekstrak & memvalidasi ID 11 karakter agar hanya mengarah ke `youtube-nocookie.com/embed/<ID>`), isi judul video, nama channel, durasi, pilih terhubung ke Bab mana, serta tambah/edit daftar *chapter timestamps* (misalnya `01:25 - Basis Data`).
   - **Preview Langsung**: Admin langsung melihat pratinjau pemutar video YouTube di panel editor sebelum menyimpan agar yakin video bisa diputar dengan baik.
   - **Delete**: Lepas atau hapus video dari daftar modul kapan saja.
3. **Inisialisasi Kurikulum 7 Bab Lengkap**: Tersedia tombol satu-klik di Panel Admin untuk mengisi database Firestore dengan materi lengkap 7 Bab kurikulum awal (Fondasi Data, ERD & Normalisasi, Instalasi DBMS & DBeaver, Bahasa SQL Lengkap, B-Tree Index & ACID & Keamanan, Integrasi REST API & ORM, serta 3 Jalur Spesialisasi Backend/DBA/Data Engineer) + video YouTube terkurasi, yang selanjutnya bebas diedit atau ditambah oleh Admin.

### D. Identitas Visual, Warna & Tipografi
- **Aesthetic Direction**: Hangat, ramah, dan editorial-playful seperti buku panduan interaktif modern—tanpa *pill badge* berlebihan, tanpa garis aksen kiri tebal, dan konsisten antara mode Siswa maupun mode Admin.
- **Palet Warna (60-30-10)**: Kanvas putih gading hangat (`#FAFAF9` / `#FFFFFF`), permukaan struktural halus (`#F4F4F5` dengan garis tipis `#E4E4E7`), serta aksen Kobalt (`#2563EB`), Zamrud (`#059669`), Marigold (`#D97706`), dan Koral (`#DC2626`) yang selalu disertai label teks/ikon.
- **Tipografi**: `Bricolage Grotesque` (judul) + `Plus Jakarta Sans` (isi materi) + `JetBrains Mono` (`tabular-nums` untuk SQL, tabel hasil, dan statistik).

---

## 4. Rancangan Materi Lengkap, Visualisasi & Fitur Interaktif Per Bab

Kurikulum inti 7 bab tetap dipertahankan lengkap dan kini dinamis mengikuti pembaruan CRUD Admin:

| Bab | Topik & Materi Inti | Visualisasi & Simulator Interaktif | Latihan Wajib & Video YouTube |
| :--- | :--- | :--- | :--- |
| **Bab 1** | **Fondasi Komputasi & Konsep Data**: Data vs Informasi, Bit/Byte & Media Simpan (HDD/SSD/Cloud), Sejarah & Peran DBMS vs Excel, Peta SQL vs NoSQL (Dokumen, Key-Value, Grafik, Kolom Lebar). | **Simulator Bit-to-Text & Pemilih Database** | Checklist perbandingan 3 aplikasi + Video *Belajar Basis Data untuk Pemula*. |
| **Bab 2** | **Anatomi & Perancangan Database**: Hierarki Karakter→Database, Tipe Data & Constraints, Primary Key & Foreign Key (`CASCADE`/`RESTRICT`), Kardinalitas (1:1, 1:N, M:N), Normalisasi (1NF, 2NF, 3NF). | **Stepper Normalisasi & ERD Minimarket Interaktif** (`users`, `produk`, `transaksi`, `detail_transaksi`) | Checklist ERD di `dbdiagram.io` + Video bagian ERD & Normalisasi. |
| **Bab 3** | **Instalasi Lingkungan Kerja**: Setup PostgreSQL / MySQL (Laragon/XAMPP) / SQLite + DBeaver GUI Client. | **Asisten Rekomendasi Setup & Simulator Koneksi DBeaver** | Checklist `db_latihan` di DBeaver + Video instalasi MySQL/PostgreSQL. |
| **Bab 4** | **Penguasaan Bahasa SQL**: DDL, DML (wajib `WHERE`), DQL, Agregasi (`GROUP BY`, `HAVING`), Joins (`INNER`, `LEFT`, `RIGHT`, `FULL`, `SELF`), SQL Menengah (Subquery, Views, CTE `WITH`, Window Functions `ROW_NUMBER`, `RANK`, `PARTITION BY`). | **Lab SQL Sandbox Nyata (`sql.js` WASM)** dengan skema Minimarket (>20 data dummy) & reset database | Tantangan SQL "3 Produk Paling Laris Bulan Ini" + Video Tutorial SQL. |
| **Bab 5** | **Kecepatan, Transaksi & Keamanan**: B-Tree Indexing, `EXPLAIN / EXPLAIN ANALYZE`, ACID (`BEGIN`, `COMMIT`, `ROLLBACK`), Manajemen Hak Akses (`CREATE USER`, `GRANT`, `REVOKE`), SQL Injection & Prepared Statements, Backup/Restore (`pg_dump`/`mysqldump`). | **Simulator B-Tree Index, Lab Transfer Saldo ACID, & Demo SQL Injection** | Simulasi transfer saldo gagal + Video PostgreSQL & Connection/Indexing. |
| **Bab 6** | **Integrasi Aplikasi, Server & API**: Client ↔ REST API (JSON) ↔ Backend ↔ DB, Koneksi Node.js/Python/PHP, ORM (Prisma/Sequelize/SQLAlchemy) vs Raw SQL. | **Visualizer Alur Request Client–Server & Perbandingan Raw SQL vs ORM** | Panduan proyek CRUD + Video *Tutorial NodeJS RESTful API*. |
| **Bab 7** | **Jalur Spesialisasi Profesi & Portofolio**: Pilihan fokus karier **Jalur A (Backend: JWT, Redis, MongoDB, Tiket Bioskop)**, **Jalur B (DBA: Linux, Memori, Partitioning, Replikasi Master-Replica, Auto Backup)**, dan **Jalur C (Data Engineer: Python Pandas, OLTP vs OLAP, ETL/ELT)**. | **Explorer Arsitektur 3 Jalur & Simulator Skenario** | Checklist Portofolio CV/GitHub per jalur + Video kurasi Redis, MongoDB, Docker, Python. |

---

## 5. Keamanan Sistem, Teknologi & Arsitektur Data

### Pemilihan Teknologi
- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, `lucide-react`, `motion`.
- **Autentikasi & Database Aplikasi**: **Firebase Authentication (Google Sign-In)** + **Cloud Firestore** untuk penyimpanan terpusat materi, video, kuis, profil peran, dan progres belajar tiap Siswa.
- **SQL Sandbox**: **`sql.js` (SQLite WebAssembly)** terisolasi penuh di browser untuk praktik query SQL Siswa.

### Lapisan Keamanan Sistem
1. **Otorisasi Berbasis Peran di Server (`firestore.rules`)**:
   - *Koleksi Publik / Terotentikasi Read-Only (`chapters`, `videos`)*: Dapat dibaca oleh pengguna terautentikasi, namun **hanya `isAdmin()`** yang diizinkan membuat, mengubah, atau menghapus dokumen (`allow create, update, delete: if isAdmin()`).
   - *Koleksi Privat Pengguna (`users/{userId}` & subkoleksi `progress`)*: Hanya pemilik akun (`request.auth.uid == userId`) yang boleh membaca dan menulis progres/catatan miliknya sendiri. Field `role` pada profil pengguna dilindungi agar pengguna biasa tidak bisa menaikkan hak akses dirinya menjadi `admin` (`immutable` untuk non-admin).
   - *Validasi Skema Ketat (`firebase-blueprint.json`)*: Setiap penulisan dokumen dari Admin maupun Siswa divalidasi tipe data, panjang teks maksimum, dan daftar field yang diperbolehkan langsung di Firestore Rules.
2. **Validasi URL YouTube & Perlindungan XSS**: Input tautan/ID video dari Admin divalidasi dengan pola regex ID YouTube standar (11 karakter alfanumerik/`_`/`-`) dan selalu dirender ke URL aman `https://www.youtube-nocookie.com/embed/<ID>`. Seluruh konten teks dan catatan dirender lewat React binding tanpa HTML mentah (`dangerouslySetInnerHTML`).
3. **Isolasi Lab SQL**: Query praktik Siswa dieksekusi di memori browser via WebAssembly (`sql.js`), terpisah sepenuhnya dari Firestore dan tidak pernah menyentuh backend server.

### Diagram Arsitektur & Model Data Firestore

```
┌─────────────────────────────────────────────────────────────────────────┐
│  FIREBASE AUTHENTICATION (Google Sign-In)                               │
│  • Verifikasi Identitas ──▶ Menghasilkan UID & Email Terverifikasi      │
└───────────────────────────────┬─────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────────────┐
│  CLOUD FIRESTORE (Ditegakkan oleh firestore.rules)                      │
│  ├─ /users/{uid}              (Profil: nama, email, role: admin|student)│
│  │   └─ /progress/{chapterId} (Materi dibaca, checklist, skor kuis,     │
│  │                             catatan pribadi, skrip SQL, jalur Bab 7) │
│  ├─ /chapters/{chapterId}     (Judul, minggu, target, sub-materi, kuis) │
│  └─ /videos/{videoId}         (YouTube ID, judul, channel, babId,       │
│                                daftar timestamps)                       │
└───────────────────────────────┬─────────────────────────────────────────┘
                                │ Baca / Tulis Sesuai Role
           ┌────────────────────┴────────────────────┐
           ▼                                         ▼
┌──────────────────────────────┐     ┌────────────────────────────────────┐
│  ANTARMUKA SISWA             │     │  DASHBOARD ADMIN (/admin)          │
│  • Hanya baca chapters/videos│     │  • Guard UI + Guard Rules isAdmin()│
│  • Tulis progress milik sendiri    │  • CRUD penuh chapters & videos    │
│  • Lab SQL WASM lokal        │     │  • Preview video & inisialisasi    │
└──────────────────────────────┘     └────────────────────────────────────┘
```
