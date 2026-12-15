import { ChapterData, VideoResource } from '../types';
import { CHAPTERS_PART_1 } from './curriculumSeedPart1';
import { CHAPTERS_PART_2, DEFAULT_VIDEOS } from './curriculumSeedPart2';

export const DEFAULT_CHAPTERS: ChapterData[] = [...CHAPTERS_PART_1, ...CHAPTERS_PART_2];
export { DEFAULT_VIDEOS };

export const INITIAL_MINIMARKET_SQL = `-- Skema Sistem Kasir Minimarket (Hasil Normalisasi Bab 2)
DROP TABLE IF EXISTS detail_transaksi;
DROP TABLE IF EXISTS transaksi;
DROP TABLE IF EXISTS produk;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id INTEGER PRIMARY KEY,
  nama TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  peran TEXT NOT NULL CHECK (peran IN ('kasir', 'pelanggan', 'manajer'))
);

CREATE TABLE produk (
  id INTEGER PRIMARY KEY,
  sku TEXT UNIQUE NOT NULL,
  nama TEXT NOT NULL,
  kategori TEXT NOT NULL,
  harga INTEGER NOT NULL CHECK (harga >= 0),
  stok INTEGER NOT NULL CHECK (stok >= 0)
);

CREATE TABLE transaksi (
  id INTEGER PRIMARY KEY,
  user_id INTEGER NOT NULL,
  tanggal TEXT NOT NULL,
  total INTEGER NOT NULL CHECK (total >= 0),
  status TEXT NOT NULL DEFAULT 'LUNAS',
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT
);

CREATE TABLE detail_transaksi (
  id INTEGER PRIMARY KEY,
  transaksi_id INTEGER NOT NULL,
  produk_id INTEGER NOT NULL,
  qty INTEGER NOT NULL CHECK (qty > 0),
  harga_satuan INTEGER NOT NULL,
  subtotal INTEGER NOT NULL,
  FOREIGN KEY (transaksi_id) REFERENCES transaksi(id) ON DELETE CASCADE,
  FOREIGN KEY (produk_id) REFERENCES produk(id) ON DELETE RESTRICT
);

INSERT INTO users (id, nama, email, peran) VALUES
  (1, 'Rina Kartika', 'rina@minimarket.id', 'kasir'),
  (2, 'Bagas Pratama', 'bagas@minimarket.id', 'kasir'),
  (3, 'Dina Lestari', 'dina@email.com', 'pelanggan'),
  (4, 'Fajar Nugroho', 'fajar@email.com', 'pelanggan'),
  (5, 'Siti Rahma', 'siti@email.com', 'pelanggan');

INSERT INTO produk (id, sku, nama, kategori, harga, stok) VALUES
  (1, 'MIN-001', 'Kopi Susu Gula Aren', 'Minuman', 18000, 45),
  (2, 'MIN-002', 'Air Mineral 600ml', 'Minuman', 4500, 120),
  (3, 'MIN-003', 'Teh Melati Dingin', 'Minuman', 6500, 80),
  (4, 'SNK-001', 'Roti Tawar Gandum', 'Roti & Kue', 16500, 30),
  (5, 'SNK-002', 'Keripik Kentang Keju', 'Snack', 12000, 60),
  (6, 'SNK-003', 'Cokelat Batang Kacang', 'Snack', 14500, 50),
  (7, 'SEM-001', 'Beras Premium 5kg', 'Sembako', 74000, 25),
  (8, 'SEM-002', 'Minyak Goreng 1L', 'Sembako', 19500, 40);

INSERT INTO transaksi (id, user_id, tanggal, total, status) VALUES
  (101, 3, '2026-12-02', 40500, 'LUNAS'),
  (102, 4, '2026-12-03', 36000, 'LUNAS'),
  (103, 5, '2026-12-04', 93500, 'LUNAS'),
  (104, 3, '2026-12-06', 31000, 'LUNAS'),
  (105, 4, '2026-12-08', 54000, 'LUNAS'),
  (106, 5, '2026-12-10', 27000, 'LUNAS'),
  (107, 3, '2026-12-11', 38500, 'LUNAS'),
  (108, 4, '2026-12-12', 49500, 'LUNAS');

INSERT INTO detail_transaksi (id, transaksi_id, produk_id, qty, harga_satuan, subtotal) VALUES
  (1, 101, 1, 2, 18000, 36000),
  (2, 101, 2, 1, 4500, 4500),
  (3, 102, 1, 2, 18000, 36000),
  (4, 103, 7, 1, 74000, 74000),
  (5, 103, 8, 1, 19500, 19500),
  (6, 104, 4, 1, 16500, 16500),
  (7, 104, 6, 1, 14500, 14500),
  (8, 105, 1, 3, 18000, 54000),
  (9, 106, 2, 6, 4500, 27000),
  (10, 107, 5, 2, 12000, 24000),
  (11, 107, 6, 1, 14500, 14500),
  (12, 108, 2, 5, 4500, 22500),
  (13, 108, 3, 2, 6500, 13000),
  (14, 108, 5, 1, 12000, 12000),
  (15, 101, 3, 2, 6500, 13000),
  (16, 102, 2, 4, 4500, 18000),
  (17, 103, 1, 2, 18000, 36000),
  (18, 104, 2, 3, 4500, 13500),
  (19, 105, 5, 2, 12000, 24000),
  (20, 106, 1, 2, 18000, 36000),
  (21, 107, 2, 3, 4500, 13500),
  (22, 108, 1, 1, 18000, 18000);
`;

export const SQL_PRESETS = [
  {
    label: 'Lihat Semua Produk',
    sql: `SELECT id, sku, nama, kategori, harga, stok
FROM produk
ORDER BY harga DESC;`,
  },
  {
    label: 'JOIN Struk Transaksi',
    sql: `SELECT t.id AS id_transaksi,
       u.nama AS pelanggan,
       p.nama AS produk,
       dt.qty,
       dt.subtotal
FROM detail_transaksi dt
INNER JOIN transaksi t ON t.id = dt.transaksi_id
INNER JOIN users u ON u.id = t.user_id
INNER JOIN produk p ON p.id = dt.produk_id
ORDER BY t.id ASC
LIMIT 12;`,
  },
  {
    label: 'Tantangan Bab 4: Top 3 Terlaris',
    sql: `SELECT p.nama AS nama_produk,
       p.kategori,
       SUM(dt.qty) AS total_terjual,
       SUM(dt.subtotal) AS total_omzet
FROM detail_transaksi dt
INNER JOIN produk p ON p.id = dt.produk_id
GROUP BY p.id, p.nama, p.kategori
ORDER BY total_terjual DESC
LIMIT 3;`,
  },
  {
    label: 'CTE & Window Function (RANK)',
    sql: `WITH rekap AS (
  SELECT p.kategori,
         p.nama,
         SUM(dt.qty) AS terjual
  FROM detail_transaksi dt
  JOIN produk p ON p.id = dt.produk_id
  GROUP BY p.id, p.kategori, p.nama
)
SELECT kategori,
       nama,
       terjual,
       RANK() OVER (PARTITION BY kategori ORDER BY terjual DESC) AS peringkat
FROM rekap;`,
  },
  {
    label: 'Cek Rencana Query (EXPLAIN)',
    sql: `EXPLAIN QUERY PLAN
SELECT * FROM detail_transaksi
WHERE produk_id = 1;`,
  },
];
