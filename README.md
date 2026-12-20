# Rute Tercepat Antarspot Kampus UPI Cibiru (Algoritma Dijkstra)

Program pendamping laporan **"Pemodelan Graf Berbobot dan Analisis Rute Tercepat
Antarfasilitas di Lingkungan Kampus UPI Cibiru Menggunakan Algoritma Dijkstra pada
Kondisi Renovasi Infrastruktur"** (Matematika Diskrit, Teknik Komputer UPI Kampus Cibiru).

Pengguna memilih **posisi awal** dan **tujuan**, lalu program menampilkan rute
tercepat beserta jaraknya, baik pada **kondisi normal** maupun **kondisi renovasi**.

## Cara menjalankan

Butuh Python 3.8+ saja. Tidak ada library tambahan yang perlu di-install.

```bash
python3 -m http.server 8000 --directory web  # aplikasi web Lengkah
python main.py                              # program interaktif terminal lama
python tes_laporan.py                       # cek hasil program sama dengan angka di laporan
```

Buka `http://127.0.0.1:8000` untuk memakai Lengkah. Lokasi awal dan tujuan dapat diketik berdasarkan nama atau nomor, dipilih dari saran datalist, dipilih lewat tombol dot pada form, atau dipilih langsung dengan mengklik simpul peta. Versi web bersifat statis: semua data dan perhitungan Dijkstra dijalankan di browser, tanpa API atau backend. Antarmuka web menyediakan pilihan lokasi awal, tujuan, kondisi normal/renovasi, rute tercepat, dan hingga tiga rute alternatif.

Peta pada versi ini masih berupa bentukan sementara. Letak simpul yang akhirnya sesuai dengan SVG Kampus dapat dipindahkan di objek `positions` pada `web/app.js`; garis jalurnya tetap berasal dari data graf pada `src/data_graf.py`.

Contoh tampilan:

```
Posisi anda dimana? (nomor): 18
Mau kemanakah anda? (nomor): 7

GateBall ke Gedung Baru
Rute tercepat: GateBall - Gedung Biru - Gedung Baru (120.1 m)
Alternatif lain (urut dari terdekat):
  1. GateBall - Lapangan Hitam - Gedung Biru - Gedung Baru (125.8 m)
  ...
```

Jika posisi awal sama dengan tujuan, program menampilkan "Anda sudah sampai di tempat!".
Jika spot tidak terhubung (Gerbang 2 dan Gerbang 3), program menampilkan bahwa tidak ada jalur.

Gerbang 2 dan Gerbang 3 memiliki posisi serta relasi yang disambungkan pada kondisi normal:
Gerbang 3 terhubung ke Masjid dan Kantin, sedangkan Gerbang 2 terhubung ke Gedung Biru dan Gedung Baru.

## Struktur folder

```
rute-kampus-upi-cibiru/
├── vercel.json          <- konfigurasi output statis untuk Vercel
├── README.md            <- file ini
├── main.py              <- program utama (tampilan terminal)
├── tes_laporan.py       <- pengujian: hasil program vs angka di laporan
├── web/                 <- aplikasi Lengkah yang siap deploy
│   ├── index.html
│   ├── styles.css
│   └── app.js
└── src/
    ├── data_graf.py     <- data simpul (Tabel 1) dan sisi (Tabel 2 & 3)
    └── dijkstra.py      <- logika algoritma (Dijkstra + rute alternatif)
```

## Hubungan dengan laporan

| Di laporan | Di program |
|---|---|
| Graf G = (V, E, w), tak berarah, berbobot | `buat_graf()` di `src/dijkstra.py` |
| Tabel 1: 22 simpul (V1-V22) | `SPOT` di `src/data_graf.py` |
| Tabel 2: 43 sisi kondisi normal | `SISI_NORMAL` di `src/data_graf.py` |
| Tabel 3: 35 sisi kondisi akses terbatas | `SISI_RENOVASI` (Tabel 2 tanpa sisi yang menyentuh Gerbang 2, Gerbang 3, dan Lapangan) |
| Algoritma Dijkstra (greedy, min-heap) | `dijkstra()` di `src/dijkstra.py` |
| Hasil dan Tabel 4 | `tes_laporan.py` |

Nomor spot saat memilih sama dengan kode simpul di laporan (misal 18 = V18 = GateBall).

## Dokumentasi `web/app.js`

- `spots`: daftar 22 lokasi beserta nama dan ID.
- `normalEdges` dan `restrictedSpots`: sumber graf normal serta spot yang ditutup saat akses terbatas.
- `positions`: koordinat tampilan node yang diturunkan dari KML ke viewBox SVG `1000x680`.
- `buildGraph()`: mengubah daftar sisi menjadi daftar tetangga tak berarah.
- `dijkstra()`: mencari rute terpendek dan menyusun jalur dari catatan simpul sebelumnya.
- `alternativeRoutes()`: mencari rute lain maksimal 30% dari jarak terpendek, lalu mengambil tiga teratas.
- `openLocationPicker()`, `renderPickerResults()`, dan `selectSpotFromPicker()`: mengelola pencarian lokasi melalui dialog desktop atau bottom sheet mobile.
- Picker mendukung pencarian nama/nomor, panah atas/bawah, Enter, klik, Escape, dan klik backdrop.
- Dot pada field awal/tujuan mengaktifkan `selectionMode`; klik simpul peta mengisi field yang dipilih.
- `form requestSubmit()`: pemicu utama untuk menghitung ulang garis rute dan hasil jarak.

## Cara kerja Dijkstra di program ini

1. Jarak ke titik awal = 0, jarak ke semua titik lain dianggap tak terhingga.
2. Ambil simpul yang jarak sementaranya paling kecil (dibantu `heapq`, yaitu min-heap).
3. Untuk setiap tetangganya, hitung jarak lewat simpul itu. Kalau lebih pendek dari
   catatan sebelumnya, perbarui jarak dan catat "datang dari mana".
4. Ulangi sampai tujuan terambil.
5. Rute disusun mundur dari tujuan memakai catatan "datang dari mana".

Syarat Dijkstra (bobot tidak negatif) terpenuhi karena semua bobot berupa jarak dalam meter.

**Rute alternatif** bukan hasil Dijkstra. Fungsi `rute_alternatif()` memakai DFS untuk
mengumpulkan rute lain yang panjangnya maksimal 30% di atas rute terpendek, lalu
mengurutkannya dari yang terdekat. Hanya 3 teratas yang ditampilkan.

## Asumsi model (sesuai bagian Metode laporan)

- Gerbang 2 dan Gerbang 3 terhubung langsung pada kondisi normal sesuai akses gerbang kampus.
- Pada kondisi akses terbatas, Gerbang 2, Gerbang 3, dan Lapangan tidak dilalui.
- Gerbang 2 bersifat dinamis: dapat dibuka atau ditutup sesuai kondisi akses saat itu.
- Jarak berupa jarak jalur pejalan kaki dalam meter, tanpa memperhitungkan kecepatan atau kemiringan.

## Hasil yang diverifikasi (Tabel 4 laporan)

| Asal -> Tujuan | Normal | Akses Terbatas | Selisih |
|---|---|---|---|
| GateBall -> Gedung Baru | V18-V8-V7 (120,1 m) | V18-V8-V7 (120,1 m) | 0,0 m |
| Masjid -> Gedung Baru | V5-V4-V7 (78,8 m) | V5-V6-V7 (88,4 m) | +9,6 m (+12,18%) |
| Masjid -> Gedung Biru | V5-V4-V7-V8 (133,0 m) | V5-V6-V7-V8 (142,6 m) | +9,6 m (+7,22%) |

Semuanya dicek otomatis oleh `python tes_laporan.py`.

## Mengubah atau menambah data

Buka `src/data_graf.py`. Untuk menambah jalur, tambahkan satu baris `(simpul_A, simpul_B, jarak_meter)`
ke `SISI_NORMAL`. Untuk menambah spot, tambahkan ke `SPOT`. Kondisi renovasi ikut menyesuaikan otomatis.
Untuk mengubah spot akses terbatas, ubah `SPOT_TERBATAS` di `src/data_graf.py` dan `restrictedSpots` di `web/app.js`.

## Cara presentasi demo

1. Jalankan `python3 -m http.server 8000 --directory web`.
2. Buka `http://127.0.0.1:8000`.
3. Demonstrasikan pencarian lokasi awal dan tujuan melalui ketikan nama.
4. Ubah kondisi menjadi akses terbatas untuk menutup Gerbang 2, Gerbang 3, dan Lapangan.
5. Klik dot awal/tujuan, lalu pilih simpul pada peta untuk demonstrasi interaktif.
6. Tampilkan rute tercepat, rute alternatif, dan jaraknya.

## File untuk presentasi

- `README.md`: dokumentasi logika, hasil, asumsi, dan cara menjalankan.
- `main.py`: versi terminal untuk membuktikan algoritma dapat berjalan tanpa web.
- `tes_laporan.py`: bukti pengujian rute dan perbandingan hasil laporan.
- `src/data_graf.py`: data 22 spot, 43 sisi normal, dan sisi akses terbatas.
- `src/dijkstra.py`: implementasi Dijkstra dan pencarian rute alternatif.
- `blocking Graph AntarSpot Upi Cibiru Renov.kml`: koordinat geografis dan bentuk graf sumber.
- `web/index.html`: struktur antarmuka Lengkah.
- `web/styles.css`: tampilan desktop/mobile dan media query.
- `web/app.js`: pencarian lokasi, interaksi peta, dan perhitungan rute di browser.
- `vercel.json`: konfigurasi deployment statis ke Vercel.

## Pengembangan berikutnya

- Ganti mockup peta dengan aset SVG kampus asli.
- Samakan koordinat `positions` dengan viewBox SVG yang diberikan.
