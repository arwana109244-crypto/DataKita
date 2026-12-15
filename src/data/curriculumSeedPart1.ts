import { ChapterData } from '../types';

export const CHAPTERS_PART_1: ChapterData[] = [
  {
    id: 'bab-1',
    order: 1,
    title: 'Fondasi Komputasi & Konsep Data',
    weekLabel: 'Minggu 1',
    target: 'Memahami bagaimana mesin menyimpan data dan mengapa database dibutuhkan dalam sistem modern.',
    summary: 'Bedah perbedaan data mentah vs informasi, cara kerja bit dan media penyimpanan modern, alasan spreadsheet gagal di skala besar, serta peta SQL vs NoSQL.',
    visualizerType: 'binary-sql',
    isPublished: true,
    lessons: [
      {
        id: 'bab-1-1',
        title: '1. Data vs Informasi: Fakta Mentah vs Nilai Keputusan',
        content:
          'Data adalah fakta mentah yang belum diolah—seperti angka 15000, teks "Kopi Susu", atau jam "08:15". Sendirian, fakta itu belum memberi arahan. Informasi muncul ketika data disusun, dihubungkan, dan dihitung menjadi konteks bermakna, misalnya: "Penjualan Kopi Susu naik 35% setiap pukul 08:00–09:00 pagi."',
        analogy:
          'Bayangkan bahan masakan di meja dapur: tepung, telur, dan gula adalah DATA. Ketika ditakar dan dipanggang menjadi kue yang siap disajikan, itulah INFORMASI yang bisa langsung dinikmati dan dinilai rasanya.',
        keyTakeaway:
          'Database bertugas menyimpan Data mentah secara rapi dan konsisten agar aplikasi dapat mengolahnya menjadi Informasi cepat dan akurat.',
        codeExample: `-- Data mentah dalam baris transaksi:
-- ('Kopi Susu', 18000, '2026-03-01')
-- ('Kopi Susu', 18000, '2026-03-01')

-- Diolah menjadi Informasi bisnis:
SELECT nama_produk, COUNT(*) AS terjual, SUM(harga) AS omzet
FROM penjualan
GROUP BY nama_produk;`,
        codeLanguage: 'sql',
      },
      {
        id: 'bab-1-2',
        title: '2. Penyimpanan Fisik & Biner (Bit, Byte, HDD, SSD, Cloud)',
        content:
          'Komputer hanya mengerti dua kondisi listrik/sinyal: 0 (mati) dan 1 (nyala) yang disebut Bit. Delapan bit digabung menjadi 1 Byte yang mampu mewakili satu karakter teks (misalnya huruf "A" bernilai 65 atau 01000001 dalam standar ASCII/UTF-8). Untuk menyimpan jutaan byte secara permanen, sistem berevolusi dari piringan magnetik berputar (HDD), chip memori flash super cepat tanpa komponen bergerak (SSD/NVMe), hingga jaringan penyimpanan terdistribusi di pusat data (Cloud Storage).',
        analogy:
          'Bit ibarat saklar lampu tunggal (mati/nyala). Byte adalah satu rak berisi 8 saklar yang kombinasi nyalanya membentuk satu huruf. HDD seperti memutar piringan hitam untuk mencari lagu, sedangkan SSD seperti langsung membuka halaman buku yang sudah ditandai.',
        keyTakeaway:
          'Database modern sangat bergantung pada kecepatan baca-tulis SSD/NVMe dan keandalan Cloud Storage agar jutaan transaksi tersimpan tanpa korup.',
      },
      {
        id: 'bab-1-3',
        title: '3. Sejarah & Peran DBMS: Mengapa File Teks & Excel Gagal',
        content:
          'Menyimpan daftar pelanggan di file CSV atau Excel terlihat mudah saat datanya 500 baris. Namun ketika aplikasi dipakai 1.000 pengguna bersamaan dengan jutaan transaksi, file biasa hancur: lambat dibuka, muncul duplikasi, sulit membatasi siapa boleh mengedit apa, dan berisiko rusak jika dua orang menyimpan file bersamaan. Di sinilah DBMS (Database Management System) hadir sebagai mesin pengatur penyimpanan, pencarian cepat, keamanan akses, dan transaksi serentak.',
        analogy:
          'Excel itu seperti buku catatan meja kasir warung yang hanya bisa ditulis satu orang bergantian. DBMS seperti gudang logistik otomatis lengkap dengan nomor rak, satpam pengawas akses, dan ratusan kasir yang bisa mencatat bersamaan tanpa tabrakan.',
        keyTakeaway:
          'DBMS menjamin integritas, kecepatan pencarian, dan akses multi-user serentak yang mustahil ditangani spreadsheet biasa.',
      },
      {
        id: 'bab-1-4',
        title: '4. Peta Jenis Database: Relasional (SQL) vs Non-Relasional (NoSQL)',
        content:
          'Secara garis besar, database dibagi dua kubu besar. Pertama, Relasional (SQL) seperti PostgreSQL, MySQL, dan SQLite yang menyimpan data dalam tabel kaku berkolom jelas dan saling terhubung—sangat cocok untuk transaksi keuangan, e-commerce, dan sistem akun. Kedua, Non-Relasional (NoSQL) yang fleksibel untuk kebutuhan spesifik: Document Store (MongoDB) menyimpan objek mirip JSON, Key-Value Store (Redis) untuk cache kilat di RAM, Graph Database (Neo4j) untuk jejaring pertemanan/rekomendasi, dan Wide-Column (Cassandra) untuk data sensor atau log raksasa.',
        analogy:
          'SQL seperti lemari arsip formulir resmi yang kolomnya seragam dan rapi. NoSQL seperti kotak penyimpanan serbaguna: MongoDB menyimpan map berisi dokumen bebas bentuk, Redis seperti papan tempel cepat di meja kerja, dan Neo4j seperti peta benang merah hubungan antar orang.',
        keyTakeaway:
          'Tidak ada satu database paling hebat untuk semua kasus; pilih SQL saat butuh relasi kuat & konsistensi transaksi, atau NoSQL saat butuh fleksibilitas skema maupun kecepatan cache ekstrem.',
        codeExample: `// Contoh dokumen NoSQL (MongoDB) — fleksibel tanpa skema tabel kaku
{
  "_id": "usr_901",
  "nama": "Raka Pratama",
  "minat": ["SQL", "Backend"],
  "profilSosial": { "github": "rakadev" }
}`,
        codeLanguage: 'json',
      },
    ],
    exerciseTitle: 'Latihan Wajib Bab 1: Matriks Keputusan SQL vs NoSQL',
    exerciseDescription:
      'Buat catatan perbandingan untuk menentukan kapan memilih SQL dan kapan memilih NoSQL pada 3 contoh aplikasi nyata berikut: (1) Aplikasi Kasir & Akuntansi Toko, (2) Sistem Caching Sesi Login & Antrean Real-time, serta (3) Katalog Produk Marketplace dengan Spesifikasi Beragam.',
    exerciseChecklist: [
      'Bedakan contoh Data mentah dan Informasi siap keputusan pada 1 kasus bisnis.',
      'Uji konversi teks ke Biner 8-bit pada simulator visual Bab 1.',
      'Susun perbandingan pilihan SQL vs NoSQL beserta alasannya untuk 3 jenis aplikasi.',
    ],
    quizQuestions: [
      {
        id: 'q1-1',
        category: 'konsep',
        question: 'Manakah pernyataan yang paling tepat menggambarkan perbedaan antara Data dan Informasi?',
        options: [
          'Data adalah hasil laporan grafik, sedangkan Informasi adalah angka mentah di sensor',
          'Data adalah fakta mentah yang belum diolah, sedangkan Informasi adalah data yang telah diproses sehingga bernilai untuk pengambilan keputusan',
          'Data hanya berbentuk teks, sedangkan Informasi selalu berbentuk angka desimal',
          'Data dan Informasi memiliki arti yang sama persis di dalam DBMS',
        ],
        correctIndex: 1,
        explanation: 'Data berupa fakta mentah (seperti harga satuan atau tanggal), sedangkan Informasi lahir setelah data diolah, dihitung, atau dirangkum sehingga memberi makna bagi keputusan.',
      },
      {
        id: 'q1-2',
        category: 'konsep',
        question: 'Berapa jumlah Bit yang dibutuhkan untuk membentuk 1 Byte guna menyimpan satu karakter standar ASCII seperti huruf "D"?',
        options: ['4 Bit', '8 Bit', '16 Bit', '64 Bit'],
        correctIndex: 1,
        explanation: '1 Byte terdiri dari tepat 8 Bit (kombinasi angka 0 dan 1), yang dapat merepresentasikan 256 variasi nilai termasuk huruf standar ASCII.',
      },
      {
        id: 'q1-3',
        category: 'studi-kasus',
        question: 'Mengapa menyimpan transaksi jutaan pengguna di file Excel atau CSV bersama tidak disarankan untuk aplikasi web aktif?',
        options: [
          'Excel tidak bisa menyimpan angka pecahan desimal',
          'File biasa tidak mendukung ribuan penulisan serentak yang aman, lambat saat mencari jutaan baris, dan tidak memiliki kontrol transaksi ACID',
          'File CSV hanya bisa dibuka di sistem operasi Linux',
          'Excel otomatis menghapus baris setelah melewati 100 data',
        ],
        correctIndex: 1,
        explanation: 'Spreadsheet/file teks rawan korup atau konflik saat diakses banyak pengguna bersamaan, lambat memindai jutaan baris, dan tidak menyediakan mekanisme locking maupun transaksi seperti DBMS.',
      },
      {
        id: 'q1-4',
        category: 'studi-kasus',
        question: 'Sebuah tim membangun fitur penyimpanan sesi login sementara dan papan skor real-time yang harus merespons dalam hitungan sub-milidetik di memori RAM. Jenis database mana yang paling cocok?',
        options: [
          'Key-Value Store seperti Redis',
          'Graph Database seperti Neo4j',
          'File teks CSV biasa',
          'Spreadsheet lokal',
        ],
        correctIndex: 0,
        explanation: 'Redis menyimpan pasangan Key-Value langsung di memori (in-memory) sehingga sangat cepat untuk cache, session token, dan leaderboard real-time.',
      },
      {
        id: 'q1-5',
        category: 'produksi',
        question: 'Jika Anda merancang sistem perbankan atau kasir minimarket yang membutuhkan relasi ketat antara akun, saldo, dan riwayat pembayaran, pilihan utama yang paling aman adalah...',
        options: [
          'Database Relasional (SQL) seperti PostgreSQL atau MySQL',
          'Key-Value cache tanpa penyimpanan permanen',
          'Folder berisi file JSON per transaksi',
          'Hanya menggunakan Graph Database untuk menghitung penjumlahan saldo',
        ],
        correctIndex: 0,
        explanation: 'Database relasional (SQL) dirancang dengan skema jelas, Foreign Key, dan jaminan transaksi ACID agar data keuangan selalu konsisten dan tidak pernah hilang setengah jalan.',
      },
    ],
  },
  {
    id: 'bab-2',
    order: 2,
    title: 'Anatomi & Perancangan Database',
    weekLabel: 'Minggu 2–3',
    target: 'Mampu merancang struktur tabel yang bebas duplikasi sebelum menulis satu baris kode pun.',
    summary: 'Pahami hierarki struktur tabel, tipe data dan constraints, Primary Key vs Foreign Key, kardinalitas ERD, hingga Normalisasi 1NF, 2NF, dan 3NF.',
    visualizerType: 'erd-norm',
    isPublished: true,
    lessons: [
      {
        id: 'bab-2-1',
        title: '1. Hierarki Struktur: Karakter → Field → Record → Tabel → Database',
        content:
          'Struktur database tersusun rapi dari unit terkecil hingga terbesar: Karakter (huruf/angka tunggal) membentuk Nilai pada sebuah Field/Kolom (misalnya kolom "nama_produk"). Kumpulan kolom dalam satu kesatuan entitas membentuk Record/Baris (misalnya data lengkap 1 barang). Sekumpulan baris sejenis disimpan di dalam Tabel, dan kumpulan tabel yang saling terkait membentuk satu Database utuh.',
        analogy:
          'Karakter adalah huruf, Field adalah kolom isian formulir ("Nama", "Harga"), Record adalah satu lembar formulir terisi milik seorang pelanggan, Tabel adalah satu map khusus berisi formulir pelanggan, dan Database adalah satu lemari arsip seluruh toko.',
        keyTakeaway:
          'Memahami istilah Field (kolom) dan Record (baris) memudahkan kamu berkomunikasi saat merancang tabel maupun membaca hasil query.',
      },
      {
        id: 'bab-2-2',
        title: '2. Tipe Data & Validasi (Constraints)',
        content:
          'Memilih tipe data yang tepat menghemat penyimpanan dan menjaga ketelitian hitungan: INT/BIGINT untuk bilangan bulat (ID, stok), DECIMAL(12,2) untuk uang agar tidak meleset pembulatan seperti FLOAT, VARCHAR(n) untuk teks pendek berbatas, TEXT untuk deskripsi panjang, DATE/TIMESTAMP untuk tanggal-waktu, serta BOOLEAN untuk benar/salah. Tambahkan Constraints sebagai pagar aturan: NOT NULL (wajib diisi), UNIQUE (tidak boleh kembar, misal email), DEFAULT (nilai bawaan), dan CHECK (misal harga >= 0).',
        analogy:
          'Constraints ibarat aturan formulir pendaftaran online yang otomatis menolak jika kolom email dikosongkan, sudah dipakai orang lain, atau jika seseorang mengetik stok bernilai -5.',
        keyTakeaway:
          'Gunakan DECIMAL (bukan FLOAT) untuk data uang dan pasang Constraints langsung di database sebagai benteng terakhir integritas data.',
        codeExample: `CREATE TABLE produk (
  id INTEGER PRIMARY KEY,
  sku VARCHAR(30) UNIQUE NOT NULL,
  nama VARCHAR(120) NOT NULL,
  harga DECIMAL(12, 2) NOT NULL CHECK (harga >= 0),
  stok INTEGER NOT NULL DEFAULT 0 CHECK (stok >= 0),
  aktif BOOLEAN NOT NULL DEFAULT TRUE
);`,
        codeLanguage: 'sql',
      },
      {
        id: 'bab-2-3',
        title: '3. Kunci Relasi: Primary Key & Foreign Key',
        content:
          'PRIMARY KEY adalah identitas tunggal pembeda setiap baris agar tidak ada dua baris identik yang membingungkan—umumnya berupa angka Auto-Increment (1, 2, 3...) atau UUID acak unik (aman untuk sistem terdistribusi). FOREIGN KEY adalah kolom di tabel anak yang menunjuk ke Primary Key tabel induk untuk mengikat relasi. Kamu juga dapat mengatur perilaku penghapusan: ON DELETE RESTRICT (tolak hapus induk jika masih ada anak) atau ON DELETE CASCADE (hapus otomatis data anak saat induk dihapus).',
        analogy:
          'Primary Key seperti NIK KTP yang unik untuk satu warga. Foreign Key seperti kolom "NIK Pemilik" di STNK motor yang selalu merujuk ke KTP yang sah—tidak boleh mengarang NIK fiktif.',
        keyTakeaway:
          'Foreign Key mencegah data yatim (orphan records), misalnya detail transaksi yang merujuk ke produk yang tidak pernah ada.',
      },
      {
        id: 'bab-2-4',
        title: '4. Kardinalitas & ERD (1:1, 1:N, M:N Junction Table)',
        content:
          'ERD (Entity Relationship Diagram) memetakan hubungan antar tabel sebelum coding dimulai. Ada tiga kardinalitas utama: One-to-One (1:1, misal 1 user memiliki 1 kartu profil detail), One-to-Many (1:N, misal 1 user/kasir mencatat banyak transaksi), dan Many-to-Many (M:N, misal 1 transaksi memuat banyak produk, dan 1 produk bisa muncul di banyak transaksi). Relasi M:N tidak boleh digabung dalam satu kolom koma; ia wajib dipecah menggunakan Junction Table (tabel perantara seperti detail_transaksi).',
        analogy:
          'Junction table ibarat daftar struk belanja (detail_transaksi): menghubungkan satu nomor struk (transaksi) dengan banyak kode barang (produk) beserta jumlah dan harga saat transaksi itu terjadi.',
        keyTakeaway:
          'Setiap menemukan hubungan Many-to-Many (M:N), selalu sisipkan tabel perantara (Junction Table) di tengahnya.',
      },
      {
        id: 'bab-2-5',
        title: '5. Normalisasi (1NF, 2NF, 3NF): Memecah Tabel Berantakan',
        content:
          'Normalisasi adalah teknik membersihkan tabel raksasa yang penuh pengulangan agar bebas anomali update/hapus. (1) 1NF: Setiap sel hanya menyimpan satu nilai atomik—dilarang menumpuk "Kopi, Roti" dalam satu sel—dan setiap baris punya Primary Key. (2) 2NF: Sudah 1NF, dan semua kolom non-kunci bergantung penuh pada seluruh Primary Key (hapus ketergantungan parsial pada composite key). (3) 3NF: Sudah 2NF, dan kolom non-kunci tidak boleh bergantung pada kolom non-kunci lain (hapus ketergantungan transitif, misal kota_cabang bergantung pada kode_cabang, bukan langsung ke transaksi).',
        analogy:
          'Jika alamat dan nama supplier ditulis ulang di 10.000 baris penjualan barang, lalu nomor telepon supplier berubah, kamu harus mengubah 10.000 baris! Normalisasi memindahkan data supplier ke tabelnya sendiri agar cukup diubah di 1 baris saja.',
        keyTakeaway:
          'Mencapai 3NF sudah menjadi standar emas perancangan database relasional yang bersih, hemat ruang, dan mudah dirawat.',
      },
    ],
    exerciseTitle: 'Latihan Wajib Bab 2: Merancang ERD Sistem Kasir Minimarket',
    exerciseDescription:
      'Gunakan simulator ERD & Normalisasi di tab Visualisasi, lalu gambar rancangan ERD Sistem Kasir Minimarket di situs gratis dbdiagram.io dengan minimal 4 tabel terhubung: users, produk, transaksi, dan detail_transaksi.',
    exerciseChecklist: [
      'Jalankan stepper Normalisasi UNF → 1NF → 2NF → 3NF pada tab Visualisasi Bab 2.',
      'Pastikan tabel detail_transaksi berfungsi sebagai junction table antara transaksi dan produk.',
      'Buat diagram 4 tabel (users, produk, transaksi, detail_transaksi) lengkap dengan PK dan FK di dbdiagram.io.',
    ],
    quizQuestions: [
      {
        id: 'q2-1',
        category: 'konsep',
        question: 'Tipe data SQL manakah yang paling tepat untuk menyimpan kolom harga barang dan total pembayaran uang agar tidak terjadi galat pembulatan?',
        options: ['FLOAT', 'VARCHAR(50)', 'DECIMAL(12, 2)', 'BOOLEAN'],
        correctIndex: 2,
        explanation: 'DECIMAL menyimpan angka desimal eksak berbasis presisi tetap, sedangkan FLOAT menggunakan pendekatan biner yang dapat menimbulkan selisih pecahan kecil pada perhitungan uang.',
      },
      {
        id: 'q2-2',
        category: 'studi-kasus',
        question: 'Sebuah tabel transaksi menyimpan kolom daftar_produk berisi "Roti, Susu, Kopi" dalam satu sel. Aturan normalisasi tahap manakah yang dilanggar?',
        options: [
          '1NF (First Normal Form) karena nilai sel tidak atomik',
          '2NF karena menggunakan UUID',
          '3NF karena tidak ada indeks B-Tree',
          'Tidak ada aturan yang dilanggar',
        ],
        correctIndex: 0,
        explanation: 'Syarat mutlak 1NF adalah setiap kolom/sel hanya menyimpan satu nilai tunggal (atomik), tidak boleh berupa daftar dipisahkan koma.',
      },
      {
        id: 'q2-3',
        category: 'studi-kasus',
        question: 'Dalam sistem kasir minimarket, satu struk transaksi dapat berisi banyak produk, dan satu produk dapat dibeli di banyak transaksi. Bagaimana cara memodelkan relasi Many-to-Many (M:N) ini?',
        options: [
          'Membuat kolom produk_1, produk_2, produk_3 di tabel transaksi',
          'Menambahkan Junction Table bernama detail_transaksi yang menyimpan transaksi_id dan produk_id sebagai Foreign Key',
          'Menggabungkan seluruh data pengguna dan produk menjadi 1 tabel besar',
          'Menghapus Primary Key di tabel produk',
        ],
        correctIndex: 1,
        explanation: 'Relasi Many-to-Many selalu dipecah menggunakan Junction Table (detail_transaksi) yang memiliki Foreign Key ke kedua tabel induk serta atribut transaksi seperti qty dan harga_satuan.',
      },
      {
        id: 'q2-4',
        category: 'debug-sql',
        question: 'Apa fungsi aturan ON DELETE RESTRICT pada sebuah Foreign Key antara tabel produk dan detail_transaksi?',
        options: [
          'Menghapus seluruh riwayat transaksi secara otomatis jika produk dihapus',
          'Mencegah penghapusan baris produk jika masih ada data detail_transaksi yang merujuk ke produk tersebut',
          'Mengizinkan nilai NULL masuk ke kolom Primary Key',
          'Mengubah tipe data kolom menjadi TEXT',
        ],
        correctIndex: 1,
        explanation: 'ON DELETE RESTRICT menjaga integritas riwayat penjualan dengan menolak penghapusan data induk selama masih direferensikan oleh tabel anak.',
      },
      {
        id: 'q2-5',
        category: 'konsep',
        question: 'Aturan Normalisasi 3NF melarang adanya "ketergantungan transitif". Manakah contoh ketergantungan transitif pada tabel karyawan(id_karyawan, nama, id_divisi, nama_divisi)?',
        options: [
          'Kolom nama bergantung pada id_karyawan',
          'Kolom nama_divisi bergantung pada id_divisi (sesama kolom non-kunci), bukan langsung pada id_karyawan',
          'Kolom id_karyawan bertipe INTEGER',
          'Setiap karyawan hanya memiliki satu nama',
        ],
        correctIndex: 1,
        explanation: 'nama_divisi bergantung pada id_divisi yang bukan Primary Key tabel karyawan. Solusi 3NF adalah memisahkan tabel divisi(id_divisi, nama_divisi).',
      },
    ],
  },
  {
    id: 'bab-3',
    order: 3,
    title: 'Instalasi Lingkungan Kerja',
    weekLabel: 'Minggu 4 · Hari 1–2',
    target: 'Memiliki mesin database dan aplikasi visual yang berjalan lancar di perangkatmu.',
    summary: 'Panduan memilih dan memasang PostgreSQL, MySQL (Laragon/XAMPP), atau SQLite sesuai spesifikasi laptop, serta menyiapkan DBeaver sebagai GUI Client.',
    visualizerType: 'setup-wizard',
    isPublished: true,
    lessons: [
      {
        id: 'bab-3-1',
        title: '1. Memilih & Memasang DBMS (PostgreSQL, MySQL, atau SQLite)',
        content:
          'Untuk belajar serius dengan fitur standar industri (CTE, Window Functions, JSONB, Transaksi ketat), PostgreSQL adalah pilihan utama. Jika kamu terbiasa mengembangkan web PHP/Laravel di Windows, Laragon atau XAMPP menyediakan MySQL/MariaDB dalam satu klik. Sedangkan jika RAM perangkat terbatas (misal 4 GB) atau ingin praktis tanpa menjalankan server latar belakang, SQLite menyimpan seluruh database dalam satu file tunggal (.db) namun tetap mendukung sintaks SQL standar.',
        analogy:
          'PostgreSQL & MySQL ibarat membuka dapur restoran lengkap dengan server aktif di latar belakang. SQLite seperti kotak bekal praktis: tinggal bawa satu file .db tanpa perlu menyalakan kompor server.',
        keyTakeaway:
          'Jangan terhambat spesifikasi laptop; pilih DBMS yang paling ringan dan stabil berjalan di perangkatmu karena fondasi bahasa SQL-nya sangat mirip.',
        codeExample: `-- Cek koneksi & versi PostgreSQL dari terminal psql:
SELECT version();

-- Membuat database latihan pertama:
CREATE DATABASE db_latihan;`,
        codeLanguage: 'sql',
      },
      {
        id: 'bab-3-2',
        title: '2. Memasang & Menghubungkan GUI Client (DBeaver)',
        content:
          'Mengetik query di terminal hitam kadang melelahkan saat baru mulai. DBeaver Community Edition adalah aplikasi GUI gratis lintas sistem operasi (Windows, macOS, Linux) yang mendukung hampir semua DBMS (PostgreSQL, MySQL, SQLite, dll.). Melalui DBeaver, kamu bisa membuat koneksi ke localhost, melihat diagram relasi tabel secara otomatis, menulis query dengan auto-complete, hingga mengekspor hasil ke CSV atau Excel.',
        analogy:
          'Jika mesin database (PostgreSQL/MySQL) adalah mesin mobil di balik kap, maka DBeaver adalah dashboard setir, speedometer, dan layar navigasi yang membuatmu nyaman mengendalikannya.',
        keyTakeaway:
          'Pastikan server database (service) sudah berstatus Running dan port-nya cocok (PostgreSQL: 5432, MySQL: 3306) sebelum menekan Test Connection di DBeaver.',
      },
    ],
    exerciseTitle: 'Latihan Wajib Bab 3: Koneksi db_latihan di DBeaver',
    exerciseDescription:
      'Gunakan Asisten Rekomendasi Setup di tab Visualisasi untuk menyesuaikan pilihan DBMS dengan perangkatmu, buat database kosong bernama db_latihan, lalu pastikan DBeaver berhasil terhubung (Test Connection sukses).',
    exerciseChecklist: [
      'Jalankan wizard rekomendasi DBMS sesuai OS dan kapasitas RAM perangkat.',
      'Nyalakan service database lokal dan buat database bernama db_latihan.',
      'Uji koneksi di simulator & DBeaver hingga status tersambung (Connected).',
    ],
    quizQuestions: [
      {
        id: 'q3-1',
        category: 'konsep',
        question: 'Apa perbedaan utama antara DBMS (seperti PostgreSQL/MySQL) dan GUI Client (seperti DBeaver)?',
        options: [
          'DBeaver adalah mesin penyimpan datanya, sedangkan PostgreSQL hanya untuk menggambar grafik',
          'DBMS adalah mesin server yang menyimpan & memproses data, sedangkan DBeaver adalah aplikasi antarmuka visual untuk terhubung dan menjalankan query ke DBMS',
          'Keduanya hanya bisa digunakan jika komputer terhubung ke internet',
          'DBeaver hanya mendukung database NoSQL',
        ],
        correctIndex: 1,
        explanation: 'DBMS bertugas menyimpan dan mengeksekusi query secara nyata di server/file, sementara DBeaver bertindak sebagai klien visual yang mengirimkan perintah SQL dan menampilkan hasilnya.',
      },
      {
        id: 'q3-2',
        category: 'studi-kasus',
        question: 'Jika laptop kamu memiliki RAM terbatas (4 GB) dan ingin langsung praktik membuat tabel serta query SQL tanpa menginstal service server yang berat, DBMS mana yang paling praktis?',
        options: ['SQLite', 'Cluster PostgreSQL Multi-Node', 'Apache Cassandra', 'Oracle Enterprise'],
        correctIndex: 0,
        explanation: 'SQLite bersifat serverless (tanpa proses daemon latar belakang) dan menyimpan seluruh database dalam satu file ringan.',
      },
      {
        id: 'q3-3',
        category: 'produksi',
        question: 'Saat menguji koneksi DBeaver ke PostgreSQL lokal, muncul pesan "Connection refused: localhost:5432". Penyebab paling umum dari galat ini adalah...',
        options: [
          'Kabel monitor terlepas',
          'Layanan (service) server PostgreSQL belum menyala atau berjalan di port berbeda',
          'Nama tabel terlalu pendek',
          'DBeaver tidak mendukung query SELECT',
        ],
        correctIndex: 1,
        explanation: '"Connection refused" pada localhost:5432 hampir selalu menandakan server PostgreSQL belum aktif/running atau mendengarkan di port lain.',
      },
      {
        id: 'q3-4',
        category: 'konsep',
        question: 'Port jaringan bawaan (default) untuk layanan MySQL dan PostgreSQL berturut-turut adalah...',
        options: ['80 dan 443', '3306 dan 5432', '22 dan 21', '6379 dan 27017'],
        correctIndex: 1,
        explanation: 'Secara standar industri, MySQL/MariaDB menggunakan port 3306 dan PostgreSQL menggunakan port 5432.',
      },
    ],
  },
  {
    id: 'bab-4',
    order: 4,
    title: 'Penguasaan Bahasa SQL',
    weekLabel: 'Minggu 4–7',
    target: 'Mahir memanipulasi struktur dan isi data, serta mampu menjawab pertanyaan kompleks dari gabungan banyak tabel.',
    summary: 'Kuasai seluruh pilar SQL dari DDL, DML, DQL, Agregasi (GROUP BY/HAVING), Multi-Tabel Joins, hingga Subquery, Views, CTE (WITH), dan Window Functions.',
    visualizerType: 'sql-sandbox',
    isPublished: true,
    lessons: [
      {
        id: 'bab-4-1',
        title: '1. DDL (Struktur Tabel): CREATE, ALTER, DROP, TRUNCATE',
        content:
          'DDL (Data Definition Language) mengatur kerangka bangunan database: CREATE TABLE membuat tabel baru lengkap dengan kolom dan constraints; ALTER TABLE menambah atau mengubah kolom pada tabel yang sudah ada; TRUNCATE mengosongkan seluruh isi baris dengan cepat sambil mempertahankan struktur tabel; sedangkan DROP TABLE menghapus tabel beserta isinya secara permanen.',
        analogy:
          'DDL ibarat pekerjaan arsitek dan tukang bangunan: membangun ruangan (CREATE), merenovasi pintu baru (ALTER), mengosongkan isi perabotan (TRUNCATE), atau merobohkan bangunan (DROP).',
        keyTakeaway:
          'Berhati-hatilah sebelum menjalankan DROP TABLE atau TRUNCATE di lingkungan produksi karena perubahan struktur umumnya tidak bisa dibatalkan begitu saja.',
        codeExample: `CREATE TABLE kategori (
  id INTEGER PRIMARY KEY,
  nama VARCHAR(80) NOT NULL UNIQUE
);

ALTER TABLE kategori ADD COLUMN deskripsi TEXT;`,
        codeLanguage: 'sql',
      },
      {
        id: 'bab-4-2',
        title: '2. DML (Manipulasi Isi): INSERT INTO, UPDATE, DELETE',
        content:
          'DML (Data Manipulation Language) mengelola baris data di dalam tabel. Gunakan INSERT INTO untuk menambah baris baru, UPDATE ... SET untuk memperbarui nilai, dan DELETE FROM untuk menghapus baris. Aturan emas keselamatan engineer: SELALU sertakan klausa WHERE pada UPDATE dan DELETE—tanpa WHERE, seluruh baris dalam tabel akan tertimpa atau terhapus seketika!',
        analogy:
          'Menulis DELETE FROM produk tanpa WHERE seperti menekan tombol "Hapus Semua" di gudang padahal maksudmu hanya ingin membuang satu barang kedaluwarsa.',
        keyTakeaway:
          'Selalu biasakan menulis SELECT dengan kondisi WHERE yang sama terlebih dahulu untuk memeriksa baris target sebelum menjalankan UPDATE atau DELETE.',
        codeExample: `INSERT INTO produk (id, nama, kategori, harga, stok)
VALUES (21, 'Teh Melati Botol', 'Minuman', 6500, 40);

-- WAJIB pakai WHERE agar hanya produk id=21 yang berubah!
UPDATE produk SET harga = 7000, stok = 35 WHERE id = 21;
DELETE FROM produk WHERE id = 21;`,
        codeLanguage: 'sql',
      },
      {
        id: 'bab-4-3',
        title: '3. DQL Dasar: SELECT, DISTINCT, WHERE, LIKE, IN, BETWEEN, ORDER BY, LIMIT',
        content:
          'DQL (Data Query Language) adalah senjata sehari-hari untuk mencari data. SELECT memilih kolom, DISTINCT menghilangkan duplikat tampilan, WHERE menyaring baris dengan operator logika (AND, OR, NOT), LIKE mencari pola teks ("%Kopi%"), IN mencocokkan daftar nilai, BETWEEN menyaring rentang angka/tanggal, ORDER BY mengurutkan (ASC/DESC), dan LIMIT/OFFSET membatasi jumlah hasil untuk pagination.',
        analogy:
          'SELECT seperti memesan di kafe: kamu pilih menu tertentu (kolom), filter tanpa gula (WHERE), urutkan dari harga termurah (ORDER BY), dan tampilkan 5 rekomendasi teratas (LIMIT).',
        keyTakeaway:
          'Jangan selalu menulis SELECT * di aplikasi produksi; sebutkan nama kolom spesifik yang memang dibutuhkan.',
        codeExample: `SELECT nama, kategori, harga
FROM produk
WHERE kategori IN ('Minuman', 'Snack')
  AND harga BETWEEN 5000 AND 25000
  AND nama LIKE '%Kopi%'
ORDER BY harga ASC
LIMIT 5 OFFSET 0;`,
        codeLanguage: 'sql',
      },
      {
        id: 'bab-4-4',
        title: '4. Fungsi Agregasi & Pengelompokan: COUNT, SUM, AVG, MIN, MAX, GROUP BY, HAVING',
        content:
          'Saat ingin meringkas ribuan baris menjadi laporan, gunakan fungsi agregasi: COUNT (hitung jumlah baris), SUM (total nilai), AVG (rata-rata), MIN (terkecil), dan MAX (terbesar). Padukan dengan GROUP BY untuk mengelompokkan berdasarkan kategori/kasir/produk. Perbedaan krusial: WHERE menyaring baris mentah SEBELUM dikelompokkan, sedangkan HAVING menyaring hasil kelompok SETELAH GROUP BY.',
        analogy:
          'WHERE menyortir buah sebelum dimasukkan ke keranjang berdasarkan jenisnya. HAVING memilih keranjang mana yang total beratnya di atas 10 kg setelah semua buah ditimbang per keranjang.',
        keyTakeaway:
          'Ingat urutan eksekusi logis SQL: FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT.',
        codeExample: `SELECT kategori,
       COUNT(*) AS jumlah_item,
       ROUND(AVG(harga), 0) AS rata_harga
FROM produk
GROUP BY kategori
HAVING COUNT(*) >= 3
ORDER BY jumlah_item DESC;`,
        codeLanguage: 'sql',
      },
      {
        id: 'bab-4-5',
        title: '5. Relasi Multi-Tabel (Joins): INNER, LEFT, RIGHT, FULL OUTER, SELF JOIN',
        content:
          'Karena data terpecah rapi ke banyak tabel (hasil normalisasi), kita menyatukannya kembali saat membaca dengan JOIN: INNER JOIN hanya mengambil baris yang cocok di kedua tabel; LEFT JOIN mengambil seluruh baris tabel kiri meski belum ada pasangan di kanan (muncul NULL); RIGHT JOIN kebalikannya; FULL OUTER JOIN mengambil semua dari kedua sisi; dan SELF JOIN menggabungkan tabel dengan dirinya sendiri (misal struktur karyawan dan atasan).',
        analogy:
          'INNER JOIN seperti daftar siswa yang SUDAH membayar SPP (hanya yang cocok di daftar siswa & daftar pembayaran). LEFT JOIN seperti daftar SELURUH siswa beserta status bayarnya (yang belum bayar tetap muncul dengan keterangan NULL).',
        keyTakeaway:
          'INNER JOIN dan LEFT JOIN mencakup 90% kebutuhan query harian; selalu pastikan kondisi ON mencocokkan Foreign Key dengan Primary Key.',
        codeExample: `SELECT t.id AS id_transaksi,
       u.nama AS nama_kasir,
       p.nama AS nama_produk,
       dt.qty,
       dt.subtotal
FROM detail_transaksi dt
INNER JOIN transaksi t ON t.id = dt.transaksi_id
INNER JOIN users u ON u.id = t.user_id
INNER JOIN produk p ON p.id = dt.produk_id;`,
        codeLanguage: 'sql',
      },
      {
        id: 'bab-4-6',
        title: '6. SQL Tingkat Menengah: Subquery, Views, CTE (WITH), & Window Functions',
        content:
          'Untuk analisis bisnis tingkat lanjut, SQL menyediakan empat fitur penting: (1) Subquery (query bersarang di dalam SELECT/WHERE), (2) Views (menyimpan query kompleks sebagai tabel virtual yang mudah dipanggil ulang), (3) CTE / Common Table Expression (WITH ... AS) agar logika bertahap rapi dan mudah dibaca manusia, serta (4) Window Functions (ROW_NUMBER(), RANK(), SUM() OVER (PARTITION BY ...)) yang memberi peringkat atau akumulasi tanpa menggabungkan/menghilangkan baris detail.',
        analogy:
          'CTE (WITH) seperti membagi resep masakan panjang menjadi "Langkah 1: Siapkan Bumbu", "Langkah 2: Masak Kuah" agar mudah diikuti. Window Function seperti menambahkan nomor peringkat di samping rapor tiap siswa tanpa melebur daftar siswanya.',
        keyTakeaway:
          'Gunakan CTE daripada subquery bertingkat yang memusingkan, dan pakai Window Functions untuk menghitung peringkat per kategori secara elegan.',
        codeExample: `WITH ringkasan_kategori AS (
  SELECT p.kategori,
         p.nama,
         SUM(dt.qty) AS total_terjual
  FROM detail_transaksi dt
  JOIN produk p ON p.id = dt.produk_id
  GROUP BY p.id, p.kategori, p.nama
)
SELECT kategori,
       nama,
       total_terjual,
       RANK() OVER (PARTITION BY kategori ORDER BY total_terjual DESC) AS peringkat
FROM ringkasan_kategori;`,
        codeLanguage: 'sql',
      },
    ],
    exerciseTitle: 'Latihan Wajib Bab 4: 3 Produk Paling Laris Bulan Ini (Lab SQL Nyata)',
    exerciseDescription:
      'Buka tab Lab SQL Sandbox yang sudah terisi skema Minimarket (users, produk, transaksi, detail_transaksi dengan lebih dari 20 data transaksi). Tulis query SQL untuk mencari "3 produk paling laris bulan ini" berdasarkan total qty terjual, lalu klik Verifikasi Tantangan!',
    exerciseChecklist: [
      'Jalankan query SELECT dan JOIN sederhana di tab Lab SQL Sandbox.',
      'Kelompokkan penjualan produk menggunakan GROUP BY dan SUM(qty).',
      'Selesaikan tantangan "3 Produk Paling Laris Bulan Ini" (urutkan DESC dan LIMIT 3) hingga verifikasi lulus.',
    ],
    quizQuestions: [
      {
        id: 'q4-1',
        category: 'debug-sql',
        question: 'Perhatikan perintah SQL berikut. Risiko fatal apa yang akan terjadi jika dijalankan?',
        codeSnippet: `UPDATE produk SET harga = 0;`,
        options: [
          'Database otomatis menolak karena tidak ada kata kunci LIMIT',
          'Seluruh baris di tabel produk akan berubah harganya menjadi 0 karena tidak ada klausa WHERE',
          'Hanya baris pertama yang harganya berubah menjadi 0',
          'Tabel produk akan langsung terhapus permanen',
        ],
        correctIndex: 1,
        explanation: 'UPDATE atau DELETE tanpa klausa WHERE berlaku untuk SELURUH baris di tabel tersebut. Selalu tambahkan WHERE untuk membatasi target.',
      },
      {
        id: 'q4-2',
        category: 'konsep',
        question: 'Kapan kita harus menggunakan klausa HAVING alih-alih WHERE?',
        options: [
          'Saat menyaring baris individual sebelum dikelompokkan',
          'Saat menyaring hasil kelompok setelah fungsi agregasi seperti SUM() atau COUNT() dengan GROUP BY',
          'Saat ingin mengurutkan hasil secara menurun',
          'Saat membuat tabel baru dengan CREATE TABLE',
        ],
        correctIndex: 1,
        explanation: 'WHERE menyaring baris mentah sebelum pengelompokan, sedangkan HAVING dipakai untuk menyaring hasil kelompok agregasi (misal HAVING SUM(qty) > 10).',
      },
      {
        id: 'q4-3',
        category: 'studi-kasus',
        question: 'Anda ingin menampilkan SEMUA daftar produk di minimarket, termasuk produk yang belum pernah terjual satu kali pun (nilai terjual tampil NULL atau 0). Jenis JOIN apa yang tepat?',
        options: [
          'INNER JOIN dari produk ke detail_transaksi',
          'LEFT JOIN dari tabel produk ke detail_transaksi',
          'CROSS JOIN tanpa kondisi ON',
          'TRUNCATE JOIN',
        ],
        correctIndex: 1,
        explanation: 'LEFT JOIN mempertahankan semua baris dari tabel kiri (produk) meskipun tidak ada pasangan yang cocok di tabel kanan (detail_transaksi).',
      },
      {
        id: 'q4-4',
        category: 'debug-sql',
        question: 'Query berikut ingin menampilkan total penjualan per produk, tetapi gagal karena error SQL. Apa penyebabnya?',
        codeSnippet: `SELECT p.nama, SUM(dt.qty) AS total
FROM produk p
JOIN detail_transaksi dt ON dt.produk_id = p.id
ORDER BY total DESC;`,
        options: [
          'Klausa GROUP BY p.id, p.nama belum ditambahkan sebelum ORDER BY',
          'Alias AS total tidak diizinkan pada fungsi SUM',
          'JOIN tidak boleh menggunakan huruf singkatan p dan dt',
          'ORDER BY harus diletakkan sebelum FROM',
        ],
        correctIndex: 0,
        explanation: 'Saat mencampur kolom biasa (p.nama) dengan fungsi agregasi (SUM(dt.qty)), SQL mewajibkan klausa GROUP BY untuk kolom non-agregasi tersebut.',
      },
      {
        id: 'q4-5',
        category: 'konsep',
        question: 'Apa keunggulan utama menggunakan Window Function seperti RANK() OVER (PARTITION BY kategori ORDER BY total DESC) dibandingkan GROUP BY biasa?',
        options: [
          'Membuat file database menjadi dua kali lebih besar',
          'Dapat menghitung peringkat atau akumulasi per kelompok tanpa melebur/menghilangkan baris detailnya',
          'Menghapus otomatis data yang peringkatnya rendah',
          'Hanya bisa dipakai di database NoSQL',
        ],
        correctIndex: 1,
        explanation: 'Window Functions melakukan perhitungan melintasi jendela baris terkait (PARTITION BY) sambil tetap menjaga setiap baris individual tampil utuh.',
      },
    ],
  },
];
