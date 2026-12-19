# ============================================================
# tes_laporan.py - Cek apakah hasil program SAMA dengan laporan
# Jalankan:  python tes_laporan.py
# ============================================================
from src.data_graf import SISI_NORMAL, SISI_RENOVASI
from src.dijkstra import buat_graf, dijkstra

normal, renovasi = buat_graf(SISI_NORMAL), buat_graf(SISI_RENOVASI)

# (nama tes, hasil program, nilai di laporan)
cek = [
    ("Jumlah sisi normal", len(SISI_NORMAL), 43),
    ("Jumlah sisi renovasi", len(SISI_RENOVASI), 35),
    ("GateBall->G.Baru normal",   dijkstra(normal, 18, 7),   (120.1, [18, 8, 7])),
    ("GateBall->G.Baru renovasi", dijkstra(renovasi, 18, 7), (120.1, [18, 8, 7])),
    ("Masjid->G.Baru normal",     dijkstra(normal, 5, 7),    (78.8, [5, 4, 7])),
    ("Masjid->G.Baru renovasi",   dijkstra(renovasi, 5, 7),  (88.4, [5, 6, 7])),
    ("Masjid->G.Biru normal",     dijkstra(normal, 5, 8),    (133.0, [5, 4, 7, 8])),
    ("Masjid->G.Biru renovasi",   dijkstra(renovasi, 5, 8),  (142.6, [5, 6, 7, 8])),
    ("Gerbang 2 -> Gedung Baru", dijkstra(normal, 2, 7), (69.6, [2, 7])),
    ("Gerbang 3 -> Masjid",      dijkstra(normal, 3, 5), (108.8, [3, 5])),
]
for nama, hasil, harapan in cek:
    print(("LULUS " if hasil == harapan else "GAGAL ") + nama, "->", hasil)

print("Selisih Masjid->G.Baru: %.1f m (%.2f%%)" % (88.4 - 78.8, (88.4 - 78.8) / 78.8 * 100))
print("Selisih Masjid->G.Biru: %.1f m (%.2f%%)" % (142.6 - 133.0, (142.6 - 133.0) / 133.0 * 100))
