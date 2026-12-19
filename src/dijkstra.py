# ============================================================
# dijkstra.py  -  LOGIKA ALGORITMA (inti laporan)
# ============================================================
import heapq


def buat_graf(daftar_sisi):
    """Ubah daftar sisi jadi 'daftar tetangga'.
    Contoh hasil: graf[8] = [(22, 33.4), (1, 48.1), ...]
    Graf tak berarah, jadi tiap sisi dicatat dua arah."""
    graf = {}
    for a, b, jarak in daftar_sisi:
        graf.setdefault(a, []).append((b, jarak))
        graf.setdefault(b, []).append((a, jarak))
    return graf


def dijkstra(graf, awal, tujuan):
    """Cari rute terpendek dari 'awal' ke 'tujuan'.
    Return: (jarak, rute) -> rute berupa list kode simpul.
    Kalau tidak terhubung: (None, [])"""
    jarak = {awal: 0}          # jarak sementara terkecil ke tiap simpul
    asal = {}                  # simpul sebelumnya (untuk menyusun rute)
    antrean = [(0, awal)]      # min-heap: (jarak, simpul)

    while antrean:
        d, sekarang = heapq.heappop(antrean)   # ambil jarak sementara terkecil
        if sekarang == tujuan:
            break
        if d > jarak.get(sekarang, float("inf")):
            continue                           # data basi, lewati
        for tetangga, bobot in graf.get(sekarang, []):
            d_baru = d + bobot
            if d_baru < jarak.get(tetangga, float("inf")):
                jarak[tetangga] = d_baru       # ketemu jalur lebih pendek
                asal[tetangga] = sekarang
                heapq.heappush(antrean, (d_baru, tetangga))

    if tujuan not in jarak:
        return None, []

    rute = [tujuan]                            # susun rute dari belakang
    while rute[-1] != awal:
        rute.append(asal[rute[-1]])
    rute.reverse()
    return round(jarak[tujuan], 1), rute


def rute_alternatif(graf, awal, tujuan, batas_jarak):
    """Cari SEMUA rute (tanpa memutar/mengulang simpul) yang panjangnya
    <= batas_jarak, lalu urutkan dari yang terdekat. Pakai DFS."""
    hasil = []

    def jelajah(simpul, rute, total):
        if total > batas_jarak:
            return                             # sudah kejauhan, stop
        if simpul == tujuan:
            hasil.append((round(total, 1), list(rute)))
            return
        for tetangga, bobot in graf.get(simpul, []):
            if tetangga not in rute:           # jangan balik ke simpul yang sama
                rute.append(tetangga)
                jelajah(tetangga, rute, total + bobot)
                rute.pop()

    jelajah(awal, [awal], 0)
    hasil.sort()
    return hasil
