# ============================================================
# data_graf.py  -  DATA GRAF (Tabel 1 & Tabel 2 di laporan)
# Bagian ini cuma "database": daftar simpul dan daftar sisi.
# ============================================================

# Tabel 1: kode simpul -> nama spot
SPOT = {
    1: "Gerbang 1",          2: "Gerbang 2",
    3: "Gerbang 3",          4: "Lapangan",
    5: "Masjid",             6: "Kantin",
    7: "Gedung Baru",        8: "Gedung Biru",
    9: "Gedung belakang",    10: "Taman bundar",
    11: "Gedung belakang 2", 12: "Gedung E",
    13: "Taman Multiliterasi", 14: "Asrama Perempuan",
    15: "Parkiran depan labschool", 16: "Labschool PGSD",
    17: "Kolam",             18: "GateBall",
    19: "Parkiran Sementara", 20: "Parkiran Dosen",
    21: "Parkiran Asrama",   22: "Lapangan Hitam",
}

# Tabel 2: (simpul A, simpul B, jarak meter) -> kondisi NORMAL (43 sisi)
SISI_NORMAL = [
    (22, 8, 33.4), (1, 8, 48.1), (17, 8, 47.4), (18, 8, 65.9),
    (19, 8, 74.2), (5, 6, 38.7), (6, 7, 49.7), (19, 9, 78.3),
    (9, 7, 51.3), (9, 8, 47.7), (20, 9, 16.0), (11, 7, 37.8),
    (4, 7, 44.1), (15, 5, 61.3), (15, 11, 39.9), (15, 4, 47.5),
    (13, 15, 33.6), (14, 13, 39.3), (14, 21, 34.2), (21, 13, 46.9),
    (21, 15, 26.8), (15, 16, 26.4), (16, 12, 34.8), (12, 11, 32.3),
    (12, 9, 30.5), (19, 18, 18.2), (18, 22, 38.2), (22, 17, 37.0),
    (1, 17, 21.9), (20, 12, 23.9), (19, 20, 81.3), (13, 5, 63.0),
    (12, 7, 55.1), (11, 4, 38.1), (5, 4, 34.7), (10, 7, 29.9),
    (9, 10, 23.4), (8, 7, 54.2), (8, 10, 36.5),
    (3, 5, 108.8), (3, 6, 70.7), (2, 8, 119.4), (2, 7, 69.6),
]

# Kondisi AKSES TERBATAS: akses Gerbang 2 (2), Gerbang 3 (3),
# dan Lapangan (4) tidak dapat dilalui.
SPOT_TERBATAS = {2, 3, 4}
SISI_RENOVASI = [
    s for s in SISI_NORMAL
    if s[0] not in SPOT_TERBATAS and s[1] not in SPOT_TERBATAS
]
