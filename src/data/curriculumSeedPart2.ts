import { ChapterData, VideoResource } from '../types';

export const CHAPTERS_PART_2: ChapterData[] = [
  {
    id: 'bab-5',
    order: 5,
    title: 'Kecepatan, Transaksi & Keamanan',
    weekLabel: 'Minggu 8–9',
    target: 'Memahami standar produksi agar database tetap kencang saat datanya jutaan dan aman dari kerusakan.',
    summary: 'Pelajari B-Tree Indexing, cara membaca EXPLAIN ANALYZE, Transaksi & prinsip ACID (BEGIN/COMMIT/ROLLBACK), manajemen user, pencegahan SQL Injection, serta Backup/Restore.',
    visualizerType: 'acid-btree',
    isPublished: true,
    lessons: [
      {
        id: 'bab-5-1',
        title: '1. Optimasi Performa: Cara Kerja B-Tree Index & Trade-Off-nya',
        content:
          'Tanpa index, mencari 1 email di antara 10 juta baris memaksa database membaca dari baris pertama hingga terakhir (Full Table Scan). B-Tree Index menyusun nilai kolom ke dalam struktur pohon seimbang bertingkat sehingga pencarian langsung melompat dalam hitungan ~3–4 langkah saja! Namun index bukan sihir gratis: setiap kali kamu melakukan INSERT, UPDATE, atau DELETE, database juga harus memperbarui pohon index-nya—jadi pasang index hanya pada kolom yang sering dipakai di WHERE, JOIN, atau ORDER BY.',
        analogy:
          'Full Table Scan seperti membaca buku 1.000 halaman dari halaman 1 demi menemukan kata "Normalisasi". B-Tree Index seperti membuka daftar indeks di belakang buku: langsung lihat huruf N dan loncat tepat ke halaman 428.',
        keyTakeaway:
          'Index mempercepat baca (SELECT), tetapi sedikit memperlambat tulis (INSERT/UPDATE/DELETE) dan memakan ruang penyimpanan tambahan.',
        codeExample: `-- Membuat B-Tree index pada kolom email & kategori
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_produk_kategori ON produk(kategori);`,
        codeLanguage: 'sql',
      },
      {
        id: 'bab-5-2',
        title: '2. Membaca Rencana Eksekusi (EXPLAIN & EXPLAIN ANALYZE)',
        content:
          'Sebelum menebak-nebak kenapa sebuah query lambat, minta database menjelaskan rencananya menggunakan EXPLAIN (estimasi rencana) atau EXPLAIN ANALYZE (benar-benar menjalankan query lalu melaporkan waktu nyata & jumlah baris yang dipindai). Waspadai kata "Seq Scan" (Sequential / Full Table Scan) pada tabel jutaan baris dan ubah menjadi "Index Scan" dengan index yang tepat.',
        analogy:
          'EXPLAIN ANALYZE ibarat membuka Google Maps rute perjalanan sebelum dan sesudah macet: kamu bisa melihat persis di persimpangan mana waktu paling banyak habis.',
        keyTakeaway:
          'Selalu ukur performa query dengan EXPLAIN ANALYZE sebelum dan sesudah menambah index agar optimasimu berbasis bukti, bukan tebakan.',
        codeExample: `EXPLAIN ANALYZE
SELECT * FROM transaksi
WHERE user_id = 42 AND status = 'LUNAS';`,
        codeLanguage: 'sql',
      },
      {
        id: 'bab-5-3',
        title: '3. Transaksi & Prinsip ACID (BEGIN, COMMIT, ROLLBACK)',
        content:
          'Dalam transfer bank atau pemotongan stok kasir, beberapa query harus berjalan sebagai satu paket utuh: "semua berhasil, atau semua batal". Itulah prinsip ACID: Atomicity (tak terbagi: BEGIN → proses → COMMIT jika semua sukses, atau ROLLBACK jika gagal di tengah jalan), Consistency (aturan saldo/constraint tidak dilanggar), Isolation (dua transaksi paralel tidak saling merusak hitungan), dan Durability (setelah COMMIT, data aman meski server mati listrik).',
        analogy:
          'Saat transfer Rp100.000 dari Budi ke Ani: mengurangi saldo Budi dan menambah saldo Ani adalah satu paket. Jika listrik padam tepat setelah saldo Budi berkurang sebelum Ani menerima uang, ROLLBACK membatalkan potongan Budi agar uang tidak lenyap di udara.',
        keyTakeaway:
          'Bungkus operasi finansial dan pemotongan stok dengan BEGIN ... COMMIT / ROLLBACK agar data tidak pernah berada di kondisi setengah jadi.',
        codeExample: `BEGIN;
  UPDATE rekening SET saldo = saldo - 100000 WHERE id = 1;
  -- Jika langkah kedua gagal (misal rekening tujuan dibekukan):
  ROLLBACK; -- Saldo rekening 1 otomatis kembali utuh!
-- Jika semua langkah sukses:
COMMIT;`,
        codeLanguage: 'sql',
      },
      {
        id: 'bab-5-4',
        title: '4. Keamanan Akses, SQL Injection & Backup/Restore',
        content:
          'Keamanan produksi bertumpu pada tiga benteng: (1) Principle of Least Privilege: buat user khusus aplikasi (CREATE USER) dan berikan izin seperlunya saja (GRANT SELECT, INSERT, UPDATE—jangan pakai akun superuser/root di aplikasi, serta gunakan REVOKE jika mencabut hak). (2) Pencegahan SQL Injection: jangan pernah menggabungkan input teks pengguna langsung ke string query SQL! Gunakan Prepared Statements / Parameterized Queries ($1, ?) agar input pengguna selalu dianggap data murni, bukan perintah SQL. (3) Backup & Restore rutin menggunakan pg_dump atau mysqldump.',
        analogy:
          'SQL Injection seperti menulis kalimat di formulir izin masuk yang dibaca penjaga sebagai perintah baru ("Nama: Budi; buka semua brankas!"). Prepared Statement mengunci kotak isian nama agar selalu dibaca murni sebagai teks nama, bukan perintah.',
        keyTakeaway:
          'Prepared Statements menutup celah SQL Injection, sedangkan backup rutin (pg_dump/mysqldump) yang rutin diuji restore-nya adalah nyawa cadangan saat bencana.',
        codeExample: `-- Contoh SQL Injection berbahaya (JANGAN lakukan string concat):
-- "SELECT * FROM users WHERE email = '" + inputUser + "'"

-- Contoh aman dengan Prepared Statement:
SELECT id, nama, role FROM users WHERE email = $1;

-- Backup & Restore PostgreSQL di terminal:
-- pg_dump -U postgres -F c db_kasir > backup_kasir.dump
-- pg_restore -U postgres -d db_kasir backup_kasir.dump`,
        codeLanguage: 'sql',
      },
    ],
    exerciseTitle: 'Latihan Wajib Bab 5: Simulasi Transfer Saldo ACID (BEGIN & ROLLBACK)',
    exerciseDescription:
      'Buka tab Visualisasi Bab 5 untuk mensimulasikan transfer saldo antar dua rekening menggunakan BEGIN dan ROLLBACK saat terjadi kegagalan di tengah jalan—atau jalankan skenario transaksi di Lab SQL Sandbox—untuk membuktikan saldo pengirim tidak berkurang.',
    exerciseChecklist: [
      'Bandingkan jumlah baris dipindai pada Simulator B-Tree Index vs Full Table Scan.',
      'Jalankan skenario "Gagal di Tengah Jalan → ROLLBACK" pada Simulator Transfer Saldo ACID.',
      'Uji perbandingan query rentan SQL Injection vs Prepared Statement yang aman.',
    ],
    quizQuestions: [
      {
        id: 'q5-1',
        category: 'konsep',
        question: 'Apa trade-off (dampak samping) jika kita memasang B-Tree Index pada terlalu banyak kolom di sebuah tabel yang sangat sering menerima data baru?',
        options: [
          'Query SELECT menjadi semakin lambat',
          'Proses INSERT, UPDATE, dan DELETE melambat karena setiap pohon index harus ikut diperbarui serta memakan ruang disk lebih banyak',
          'Foreign Key tidak lagi berfungsi',
          'Data di dalam tabel otomatis terurut secara acak',
        ],
        correctIndex: 1,
        explanation: 'Index mempercepat pencarian (SELECT), namun setiap operasi tulis (INSERT/UPDATE/DELETE) harus memperbarui struktur B-Tree tambahan tersebut.',
      },
      {
        id: 'q5-2',
        category: 'produksi',
        question: 'Dalam transaksi transfer bank (potong saldo pengirim lalu tambah saldo penerima), terjadi galat jaringan tepat sebelum saldo penerima ditambahkan. Perintah apa yang memastikan saldo pengirim kembali utuh?',
        options: ['COMMIT', 'TRUNCATE', 'ROLLBACK', 'GRANT'],
        correctIndex: 2,
        explanation: 'ROLLBACK membatalkan seluruh perubahan sejak BEGIN dimulai sehingga database kembali ke keadaan konsisten sebelum transaksi.',
      },
      {
        id: 'q5-3',
        category: 'debug-sql',
        question: 'Mengapa kode berikut sangat rentan terhadap serangan SQL Injection?',
        codeSnippet: `const query = "SELECT * FROM users WHERE username = '" + req.body.user + "'";`,
        options: [
          'Karena memakai tanda kutip ganda',
          'Karena input pengguna digabung langsung ke teks SQL sehingga penyerang dapat menyisipkan sintaks seperti \' OR \'1\'=\'1',
          'Karena SELECT * terlalu panjang',
          'Karena tidak memakai ORDER BY',
        ],
        correctIndex: 1,
        explanation: 'Penggabungan string langsung membuat database mengeksekusi karakter SQL dari input pengguna. Solusi mutlaknya adalah Prepared Statements / Parameterized Queries.',
      },
      {
        id: 'q5-4',
        category: 'konsep',
        question: 'Huruf "A" (Atomicity) dalam prinsip ACID berarti...',
        options: [
          'Database selalu berjalan otomatis di cloud',
          'Seluruh rangkaian perintah dalam satu transaksi diperlakukan sebagai satu kesatuan tak terbagi: sukses semua atau batal semua',
          'Setiap kolom hanya boleh berisi angka',
          'Password pengguna dienkripsi otomatis',
        ],
        correctIndex: 1,
        explanation: 'Atomicity menjamin tidak ada transaksi yang tersimpan setengah jalan apabila terjadi kegagalan di tengah proses.',
      },
      {
        id: 'q5-5',
        category: 'produksi',
        question: 'Saat menganalisis query lambat dengan EXPLAIN ANALYZE pada tabel berisi 5 juta baris, Anda melihat "Seq Scan" (Sequential Scan) di kolom tanggal_transaksi. Langkah paling tepat adalah...',
        options: [
          'Menghapus setengah data pelanggan',
          'Membuat index pada kolom tanggal_transaksi (CREATE INDEX) lalu mengecek ulang dengan EXPLAIN ANALYZE',
          'Mengganti semua tipe data menjadi TEXT',
          'Menjalankan DROP TABLE lalu membuat ulang',
        ],
        correctIndex: 1,
        explanation: 'Seq Scan membaca seluruh 5 juta baris; membuat index pada kolom filter yang tepat memungkinkan database beralih ke Index Scan yang jauh lebih cepat.',
      },
    ],
  },
  {
    id: 'bab-6',
    order: 6,
    title: 'Integrasi Aplikasi, Server & API',
    weekLabel: 'Minggu 10',
    target: 'Memahami alur utuh bagaimana aplikasi web atau HP berkomunikasi dengan database.',
    summary: 'Pelajari arsitektur Client–Server (Frontend ↔ REST API JSON ↔ Backend ↔ Database), koneksi database lewat kode Node.js/Python, serta perbandingan ORM vs Raw SQL.',
    visualizerType: 'api-flow',
    isPublished: true,
    lessons: [
      {
        id: 'bab-6-1',
        title: '1. Arsitektur Client–Server: Frontend ↔ REST API (JSON) ↔ Backend ↔ Database',
        content:
          'Aplikasi browser atau HP (Frontend) TIDAK BOLEH terhubung langsung ke server database dengan password database tertanam di kode browser—itu sangat berbahaya karena siapa saja bisa membongkar kode klien! Sebagai gantinya, Frontend mengirim permintaan HTTP (GET, POST, PUT, DELETE) berformat JSON ke Backend Server melalui REST API. Backend memeriksa izin login, memvalidasi input, menjalankan query aman ke Database, lalu mengembalikan data JSON bersih ke Frontend.',
        analogy:
          'Frontend itu seperti pelanggan di meja restoran yang memesan lewat buku menu. Backend Server adalah pelayan yang mengecek ketersediaan & aturan, lalu meneruskan pesanan ke Dapur (Database) tanpa pernah membiarkan tamu masuk mengacak-acak dapur.',
        keyTakeaway:
          'Kredensial database dan validasi hak akses selalu hidup aman di Backend Server, tidak pernah di browser klien.',
      },
      {
        id: 'bab-6-2',
        title: '2. Menghubungkan Database via Kode (Node.js / Python / PHP)',
        content:
          'Di sisi Backend, aplikasi membuka koneksi terkelola melalui Connection Pool (agar koneksi tidak dibuka-tutup berulang kali secara boros) menggunakan driver resmi seperti pg (PostgreSQL untuk Node.js), mysql2, psycopg (Python), atau PDO (PHP). Setiap request API membaca parameter, memanggil parameterized query ke pool, lalu mengirim HTTP status code yang tepat (200 OK, 201 Created, 400 Bad Request, 404 Not Found).',
        analogy:
          'Connection Pool seperti armada kurir siaga di pos: daripada merekrut dan memecat kurir baru setiap ada 1 paket (boros waktu), backend meminjam kurir yang sudah siap lalu mengembalikannya ke pos setelah selesai.',
        keyTakeaway:
          'Selalu gunakan Connection Pool dan Parameterized Query saat menghubungkan backend Node.js/Python ke database.',
        codeExample: `// Contoh endpoint Express + PostgreSQL (Parameterized Query)
app.get('/api/produk', async (req, res) => {
  const { kategori } = req.query;
  const result = await pool.query(
    'SELECT id, nama, harga, stok FROM produk WHERE kategori = $1 ORDER BY nama',
    [kategori]
  );
  res.json({ data: result.rows });
});`,
        codeLanguage: 'typescript',
      },
      {
        id: 'bab-6-3',
        title: '3. Pengenalan ORM vs Raw SQL: Kapan Memakai Masing-Masing?',
        content:
          'ORM (Object-Relational Mapping) seperti Prisma, Drizzle, Sequelize (Node.js), atau SQLAlchemy (Python) memetakan tabel database menjadi objek/fungsi pemrograman yang ramah developer lengkap dengan tipe data aman (TypeScript autocomplete) dan migrasi skema. Namun untuk query laporan analitik rumit dengan banyak CTE dan Window Functions, Raw SQL murni sering lebih jelas, ringkas, dan cepat dioptimasi. Kabar baiknya: kamu bisa menggabungkan keduanya!',
        analogy:
          'ORM seperti transmisi mobil otomatis yang nyaman dan cepat untuk rute harian (CRUD standar). Raw SQL seperti transmisi manual penuh kontrol saat menanjak terjal (laporan analitik super kompleks).',
        keyTakeaway:
          'ORM mempercepat pengembangan CRUD harian dengan aman, tetapi penguasaan Raw SQL tetap wajib agar kamu paham query apa yang sebenarnya dijalankan ORM.',
        codeExample: `// Prisma ORM (Type-safe & ringkas)
const produkTersedia = await prisma.produk.findMany({
  where: { stok: { gt: 0 } },
  orderBy: { harga: 'asc' },
});`,
        codeLanguage: 'typescript',
      },
    ],
    exerciseTitle: 'Latihan Wajib Bab 6: Simulasi Request CRUD & Program API Sederhana',
    exerciseDescription:
      'Gunakan Visualizer Alur Request Client–Server di tab Visualisasi untuk mengamati paket JSON bergerak dari Frontend ke REST API hingga SQL Database pada keempat aksi CRUD, lalu rancang program sederhana Node.js atau Python untuk melakukan operasi CRUD ke database latihanmu.',
    exerciseChecklist: [
      'Jalankan keempat simulasi aksi CRUD (GET, POST, PUT, DELETE) di tab Visualisasi Bab 6.',
      'Bandingkan penulisan Raw SQL vs ORM (Prisma) pada panel perbandingan.',
      'Buat proyek backend mini Node.js/Python yang bisa melakukan Create, Read, Update, Delete ke tabel produk.',
    ],
    quizQuestions: [
      {
        id: 'q6-1',
        category: 'konsep',
        question: 'Mengapa aplikasi frontend (HTML/React di browser) tidak boleh menyimpan kredensial dan terhubung langsung ke server database PostgreSQL/MySQL?',
        options: [
          'Karena browser tidak mendukung format JSON',
          'Karena kode di browser bisa dilihat siapa saja sehingga password database bocor dan pengguna bebas mengirim perintah perusak seperti DROP TABLE',
          'Karena database hanya bisa menerima koneksi dari bahasa Python',
          'Karena REST API lebih lambat daripada browser',
        ],
        correctIndex: 1,
        explanation: 'Segala hal yang berjalan di browser dapat diinspeksi oleh pengguna. Backend API bertugas menyimpan rahasia koneksi, memverifikasi autentikasi, dan membatasi query yang boleh dijalankan.',
      },
      {
        id: 'q6-2',
        category: 'konsep',
        question: 'Format pertukaran data yang paling umum digunakan antara Frontend dan REST API Backend adalah...',
        options: ['Binary EXE', 'JSON (JavaScript Object Notation)', 'PSD', 'ZIP'],
        correctIndex: 1,
        explanation: 'JSON ringan, mudah dibaca manusia, dan didukung secara bawaan oleh hampir seluruh bahasa pemrograman modern.',
      },
      {
        id: 'q6-3',
        category: 'studi-kasus',
        question: 'Dalam proyek nyata, kapan sebaiknya developer tetap memilih menulis Raw SQL daripada bergantung 100% pada ORM?',
        options: [
          'Saat membuat operasi ambil 1 data berdasarkan ID',
          'Saat menyusun query laporan analitik kompleks dengan CTE, multi-join berat, atau Window Functions yang perlu di-tuning dengan EXPLAIN ANALYZE',
          'Saat ingin mengganti warna tombol frontend',
          'Saat belum menginstal browser',
        ],
        correctIndex: 1,
        explanation: 'ORM sangat praktis untuk CRUD harian, tetapi Raw SQL unggul untuk query laporan kompleks dan optimasi performa tingkat lanjut.',
      },
      {
        id: 'q6-4',
        category: 'produksi',
        question: 'Apa tujuan penggunaan Connection Pool pada server backend yang melayani ratusan pengguna sekaligus?',
        options: [
          'Mengurangi jumlah tabel di database',
          'Menggunakan ulang koneksi database yang sudah terbuka agar tidak boros waktu dan memori membuka koneksi baru di setiap request',
          'Menghapus data lama setiap malam',
          'Mengubah database SQL menjadi NoSQL otomatis',
        ],
        correctIndex: 1,
        explanation: 'Membuka koneksi TCP + autentikasi database dari nol itu mahal; Connection Pool menjaga sejumlah koneksi siap pakai untuk dipakai bergantian secara efisien.',
      },
    ],
  },
  {
    id: 'bab-7',
    order: 7,
    title: 'Jalur Spesialisasi Profesi & Portofolio',
    weekLabel: 'Minggu 11–12',
    target: 'Memilih satu fokus karier spesifik dan menyelesaikan proyek nyata untuk dilampirkan di CV/GitHub.',
    summary: 'Pilih jalur kariermu: Jalur A (Backend Developer), Jalur B (Database Administrator / DBA), atau Jalur C (Data Engineer) lengkap dengan proyek portofolio nyata.',
    visualizerType: 'career-tracks',
    isPublished: true,
    lessons: [
      {
        id: 'bab-7-1',
        title: 'Jalur A: Backend Developer (Fokus Aplikasi, API, JWT, Redis & MongoDB)',
        content:
          'Sebagai Backend Developer, kamu merancang tulang punggung aplikasi: membuat REST API lengkap dengan validasi ketat, mengamankan login memakai JWT (JSON Web Token) atau Session Cookie, mempercepat endpoint populer dengan caching di Redis (in-memory), serta memadukan database dokumen seperti MongoDB bila struktur data sangat dinamis. Proyek Akhir Jalur A: Membangun Backend API Sistem Pemesanan Tiket Bioskop/Event—termasuk fitur daftar akun, mekanisme penguncian kursi (row locking / transaction) agar 1 kursi tidak bentrok dipesan 2 orang bersamaan, dan riwayat pembayaran.',
        analogy:
          'Backend Developer seperti pengatur lalu lintas stasiun: memastikan penumpang punya tiket sah (JWT), memajang jadwal di papan cepat (Redis), dan memastikan satu nomor kursi tidak pernah terjual ke dua penumpang di detik yang sama.',
        keyTakeaway:
          'Kunci proyek pemesanan tiket adalah mengombinasikan Transaksi ACID + Row Locking (SELECT ... FOR UPDATE) agar bebas double-booking.',
        codeExample: `-- Mengunci baris kursi agar tidak bentrok dipesan 2 pengguna bersamaan:
BEGIN;
SELECT status FROM kursi_jadwal WHERE id = $1 FOR UPDATE;
-- Cek jika status == 'TERSEDIA', ubah jadi 'DIPESAN':
UPDATE kursi_jadwal SET status = 'DIPESAN', user_id = $2 WHERE id = $1;
COMMIT;`,
        codeLanguage: 'sql',
      },
      {
        id: 'bab-7-2',
        title: 'Jalur B: Database Administrator / DBA (Server, Partitioning, Replikasi & Backup)',
        content:
          'Database Administrator menjaga jantung data perusahaan tetap hidup 24/7 dengan performa puncak. Kamu mempelajari administrasi Linux CLI, tuning memori server database (shared_buffers, work_mem), Table Partitioning (memecah tabel miliaran baris per bulan/tahun agar query tetap ngebut), Replikasi Master–Replica untuk cadangan real-time sekaligus membagi beban baca, dan otomatisasi backup. Proyek Akhir Jalur B: Membangun dua server database Linux yang tersinkronisasi otomatis (Master–Replica), melakukan uji beban ribuan transaksi, serta mendokumentasikan skenario pemulihan (failover) saat server utama dimatikan.',
        analogy:
          'DBA seperti kepala insinyur mesin kapal pesiar besar: menjaga mesin utama tetap dingin, punya mesin cadangan yang menyala otomatis jika mesin utama rusak (Replikasi), dan punya sekoci penyelamat yang rutin dicek (Backup).',
        keyTakeaway:
          'Master menangani operasi tulis (INSERT/UPDATE), sementara Replica menyalin perubahan secara real-time dan siap mengambil alih atau melayani query baca berat.',
        codeExample: `-- Contoh Table Partitioning berdasarkan rentang tanggal transaksi:
CREATE TABLE transaksi_partisi (
  id BIGINT,
  tanggal DATE NOT NULL,
  total DECIMAL(12,2)
) PARTITION BY RANGE (tanggal);

CREATE TABLE transaksi_2026_01 PARTITION OF transaksi_partisi
  FOR VALUES FROM ('2026-01-01') TO ('2026-02-01');`,
        codeLanguage: 'sql',
      },
      {
        id: 'bab-7-3',
        title: 'Jalur C: Data Engineer (Python Pandas, OLTP vs OLAP, & Pipeline ETL/ELT)',
        content:
          'Data Engineer menjembatani data mentah operasional menuju wawasan analitik perusahaan. Kamu menguasai Python (Pandas) untuk mengolah data, memahami beda mendasar antara OLTP (database transaksi cepat harian seperti PostgreSQL) dan OLAP (Data Warehouse kolom seperti Google BigQuery atau Snowflake yang dioptimalkan untuk agregasi jutaan baris), serta membangun jalur pipa otomatis ETL/ELT (Extract, Transform, Load). Proyek Akhir Jalur C: Membuat skrip Python otomatis yang menarik data transaksi harian dari database operasional, membersihkan baris kosong/cacat, lalu memuatnya ke Data Warehouse siap laporan bisnis.',
        analogy:
          'OLTP seperti kasir supermarket yang gesit mencatat ratusan struk per menit. OLAP seperti ruang rapat direksi di akhir bulan yang menganalisis tren penjualan 5 tahun dari seluruh cabang sekaligus—dan ETL adalah truk pengangkut yang membersihkan serta mengantar data dari kasir ke ruang laporan.',
        keyTakeaway:
          'Jangan jalankan query analitik raksasa di database operasional (OLTP) yang sedang melayani pelanggan; alirkan datanya melalui pipeline ETL/ELT ke Data Warehouse (OLAP).',
        codeExample: `# Cuplikan Transformasi ETL sederhana dengan Python Pandas:
import pandas as pd

df = pd.read_sql("SELECT * FROM transaksi_harian", conn_oltp)
df_bersih = df.dropna(subset=["produk_id", "total"]).query("total > 0")
df_bersih.to_parquet("warehouse_transaksi_bersih.parquet", index=False)`,
        codeLanguage: 'python',
      },
    ],
    exerciseTitle: 'Latihan Wajib Bab 7: Pilih Jalur Karier & Rencanakan Proyek Portofolio',
    exerciseDescription:
      'Pilih salah satu jalur spesialisasi (Backend Developer, DBA, atau Data Engineer) pada tab Visualisasi Bab 7, simulasikan skenario teknisnya, lalu centang langkah kesiapan proyek portofolio GitHub/CV-mu.',
    exerciseChecklist: [
      'Eksplorasi ketiga jalur (Backend, DBA, Data Engineer) dan pilih fokus utamamu.',
      'Jalankan simulator skenario di tab Visualisasi (Anti-Bentrok Kursi / Failover / ETL Pipeline).',
      'Siapkan repositori GitHub proyek akhir lengkap dengan README dan diagram arsitektur.',
    ],
    quizQuestions: [
      {
        id: 'q7-1',
        category: 'studi-kasus',
        question: 'Pada sistem pemesanan tiket bioskop (Jalur A Backend), dua pengguna menekan tombol "Pesan Kursi A1" di milidetik yang persis sama. Teknik database apa yang mencegah kursi terjual ganda?',
        options: [
          'Mematikan Primary Key tabel kursi',
          'Menggunakan transaksi database dengan Row-Level Locking (SELECT ... FOR UPDATE) atau constraint unik pada jadwal+kursi',
          'Menyimpan data kursi di CSS browser',
          'Menghapus tabel pembayaran',
        ],
        correctIndex: 1,
        explanation: 'Transaksi dengan FOR UPDATE mengunci baris kursi tersebut sementara hingga transaksi pertama selesai COMMIT atau ROLLBACK, sehingga pengguna kedua tidak bisa memesan kursi yang sama.',
      },
      {
        id: 'q7-2',
        category: 'konsep',
        question: 'Apa fungsi utama Redis dalam arsitektur Backend Developer modern?',
        options: [
          'Menggantikan seluruh fungsi SSD jangka panjang untuk laporan pajak 10 tahun',
          'Sebagai caching in-memory berkecepatan tinggi untuk mengurangi beban query berulang ke database utama',
          'Untuk menggambar ERD secara otomatis',
          'Untuk mengompilasi kode Python menjadi HTML',
        ],
        correctIndex: 1,
        explanation: 'Redis menyimpan data yang sering dibaca langsung di RAM (in-memory) sehingga respons API sangat cepat dan beban database SQL utama berkurang drastis.',
      },
      {
        id: 'q7-3',
        category: 'produksi',
        question: 'Dalam arsitektur DBA Replikasi Master–Replica (Jalur B), ketika tabel transaksi sudah mencapai miliaran baris dan query hanya membaca data bulan terakhir, teknik apa yang paling membantu performa?',
        options: [
          'Table Partitioning (memecah tabel raksasa berdasarkan rentang tanggal/waktu) serta membagi query baca ke server Replica',
          'Menghapus semua index agar file lebih kecil',
          'Mengubah seluruh angka menjadi tipe teks panjang',
          'Menggabungkan semua tabel menjadi satu kolom JSON',
        ],
        correctIndex: 0,
        explanation: 'Table Partitioning membuat database hanya memindai partisi bulan terkait (partition pruning), dan Replikasi meringankan beban baca dari server Master.',
      },
      {
        id: 'q7-4',
        category: 'konsep',
        question: 'Apa perbedaan utama antara sistem OLTP dan OLAP dalam dunia Data Engineering (Jalur C)?',
        options: [
          'OLTP untuk transaksi operasional cepat harian (banyak INSERT/UPDATE kecil), sedangkan OLAP (Data Warehouse) untuk analisis/agregasi data historis skala besar',
          'OLTP hanya untuk Excel, sedangkan OLAP hanya untuk HP Android',
          'OLAP tidak boleh memiliki angka',
          'Keduanya istilah yang sama persis',
        ],
        correctIndex: 0,
        explanation: 'OLTP (seperti PostgreSQL aplikasi kasir) dioptimalkan untuk kecepatan transaksi harian, sedangkan OLAP (seperti BigQuery/Snowflake) dioptimalkan untuk query agregasi analitik jutaan hingga miliaran baris.',
      },
      {
        id: 'q7-5',
        category: 'studi-kasus',
        question: 'Urutan proses yang tepat pada sebuah jalur pipa ETL (Extract, Transform, Load) sebelum data masuk ke Data Warehouse adalah...',
        options: [
          'Hapus data → Bagikan ke publik → Ekstrak',
          'Tarik data dari sumber operasional (Extract) → Bersihkan nilai kosong & samakan format (Transform) → Muat ke Data Warehouse (Load)',
          'Muat ke Warehouse → Hapus semua tabel sumber → Simpan di PDF',
          'Tulis SQL tanpa koneksi ke sumber mana pun',
        ],
        correctIndex: 1,
        explanation: 'ETL mengekstrak data dari sistem sumber, membersihkan/mentransformasi anomali data (Transform), lalu memuat data bersih tersebut ke Data Warehouse (Load).',
      },
    ],
  },
];

export const DEFAULT_VIDEOS: VideoResource[] = [
  {
    id: 'vid-bab-1-dasar',
    chapterId: 'bab-1',
    youtubeId: 'S4igMZFCvh8',
    title: 'Belajar Basis Data untuk Pemula (Fondasi, Model Data & DBMS)',
    channelName: 'Programmer Zaman Now',
    durationLabel: '2 jam 55 menit',
    description: 'Penjelasan komprehensif konsep basis data dari nol: apa itu data, sistem basis data, hingga berbagai model data modern.',
    timestamps: [
      { label: 'Pendahuluan', seconds: 0 },
      { label: 'Apa itu Basis Data?', seconds: 85 },
      { label: 'Sistem Basis Data (DBMS)', seconds: 727 },
      { label: 'Model Data Relasional', seconds: 2616 },
      { label: 'Model Data Lainnya (NoSQL)', seconds: 4332 },
    ],
    order: 1,
    isPublished: true,
  },
  {
    id: 'vid-bab-2-erd',
    chapterId: 'bab-2',
    youtubeId: 'S4igMZFCvh8',
    title: 'Perancangan ERD, Keys & Normalisasi Data (1NF, 2NF, 3NF)',
    channelName: 'Programmer Zaman Now',
    durationLabel: 'Fokus Bagian ERD & Normalisasi',
    description: 'Langsung melompat ke bagian penting perancangan database: cara membuat ERD, Attribute Key, serta tahapan Normalisasi 1NF–3NF.',
    timestamps: [
      { label: 'Tahapan Membuat ERD', seconds: 2010 },
      { label: 'Implementasi Model Relasional', seconds: 3661 },
      { label: 'Pengantar Normalisasi Data', seconds: 6181 },
      { label: 'Attribute Key (PK & FK)', seconds: 7105 },
      { label: 'Bentuk Normal 1NF', seconds: 7450 },
      { label: 'Bentuk Normal 2NF', seconds: 7772 },
      { label: 'Bentuk Normal 3NF', seconds: 8162 },
    ],
    order: 1,
    isPublished: true,
  },
  {
    id: 'vid-bab-3-postgres',
    chapterId: 'bab-3',
    youtubeId: 'iEeveYoD0SA',
    title: 'Tutorial PostgreSQL Database (Instalasi, Koneksi & Dasar)',
    channelName: 'Programmer Zaman Now',
    durationLabel: 'Kelas Lengkap PostgreSQL',
    description: 'Panduan memasang dan menjalankan PostgreSQL dari awal serta memahami struktur database relasional modern.',
    timestamps: [{ label: 'Mulai Tutorial PostgreSQL', seconds: 0 }],
    order: 1,
    isPublished: true,
  },
  {
    id: 'vid-bab-4-sql',
    chapterId: 'bab-4',
    youtubeId: 'xYBclb-sYQ4',
    title: 'Tutorial MySQL Database Lengkap (DDL, DML, DQL, Agregasi & Joins)',
    channelName: 'Programmer Zaman Now',
    durationLabel: 'Kelas Lengkap SQL',
    description: 'Menguasai seluruh perintah bahasa SQL dari membuat tabel, CRUD, filter, pengelompokan, hingga penggabungan multi-tabel (JOIN).',
    timestamps: [{ label: 'Mulai Tutorial SQL Lengkap', seconds: 0 }],
    order: 1,
    isPublished: true,
  },
  {
    id: 'vid-bab-5-koneksi',
    chapterId: 'bab-5',
    youtubeId: 'TyB5cW8vOQU',
    title: 'Arsitektur Koneksi Database, Performa & Connection Pooling',
    channelName: 'Programmer Zaman Now',
    durationLabel: 'Deep Dive Performa DB',
    description: 'Memahami bagaimana mesin database seperti PostgreSQL & MySQL menangani koneksi, beban memori, dan optimasi produksi.',
    timestamps: [{ label: 'Mulai Pembahasan Arsitektur', seconds: 0 }],
    order: 1,
    isPublished: true,
  },
  {
    id: 'vid-bab-6-api',
    chapterId: 'bab-6',
    youtubeId: '6v8JXecArqE',
    title: 'Tutorial Node.js RESTful API dengan Database & ORM Prisma',
    channelName: 'Programmer Zaman Now',
    durationLabel: 'Studi Kasus REST API',
    description: 'Praktik menghubungkan backend Node.js & Express dengan database relasional menggunakan REST API JSON dan Prisma ORM.',
    timestamps: [{ label: 'Mulai Studi Kasus REST API', seconds: 0 }],
    order: 1,
    isPublished: true,
  },
  {
    id: 'vid-bab-7-redis',
    chapterId: 'bab-7',
    youtubeId: 'FjV4v8G00z8',
    title: 'Jalur A (Backend): Tutorial Redis Dasar untuk Caching Kilat',
    channelName: 'Programmer Zaman Now',
    durationLabel: 'Kelas Lengkap Redis',
    description: 'Materi inti Jalur Backend Developer: memahami Key-Value store Redis untuk mempercepat respon API dan sesi pengguna.',
    timestamps: [{ label: 'Mulai Tutorial Redis', seconds: 0 }],
    order: 1,
    isPublished: true,
  },
  {
    id: 'vid-bab-7-mongo',
    chapterId: 'bab-7',
    youtubeId: 'V5zDaQba2Bn',
    title: 'Jalur A (Backend): Tutorial MongoDB Database Dokumen NoSQL',
    channelName: 'Programmer Zaman Now',
    durationLabel: 'Kelas Lengkap MongoDB',
    description: 'Menguasai penyimpanan dokumen fleksibel JSON di MongoDB beserta query dan indexing-nya.',
    timestamps: [{ label: 'Mulai Tutorial MongoDB', seconds: 0 }],
    order: 2,
    isPublished: true,
  },
  {
    id: 'vid-bab-7-docker',
    chapterId: 'bab-7',
    youtubeId: 'Vw0CAlzKe5I',
    title: 'Jalur B (DBA): Tutorial Docker Dasar untuk Server & Replikasi',
    channelName: 'Programmer Zaman Now',
    durationLabel: 'Kelas Lengkap Docker',
    description: 'Bekal wajib DBA dan DevOps untuk menjalankan banyak container server database (Master–Replica) di Linux dengan rapi.',
    timestamps: [{ label: 'Mulai Tutorial Docker', seconds: 0 }],
    order: 3,
    isPublished: true,
  },
  {
    id: 'vid-bab-7-python',
    chapterId: 'bab-7',
    youtubeId: 'dIeKPJcI2NM',
    title: 'Jalur C (Data Engineer): Belajar Python Dasar untuk Pipeline Data',
    channelName: 'Programmer Zaman Now',
    durationLabel: 'Kelas Lengkap Python',
    description: 'Fondasi pemrograman Python sebelum masuk ke manipulasi data Pandas dan pipeline ETL/ELT ke Data Warehouse.',
    timestamps: [{ label: 'Mulai Tutorial Python', seconds: 0 }],
    order: 4,
    isPublished: true,
  },
];
