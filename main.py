# ============================================================
# main.py  -  PROGRAM UTAMA (tampilan di terminal)
# Jalankan:  python main.py
# ============================================================
from src.data_graf import SPOT, SISI_NORMAL, SISI_RENOVASI
from src.dijkstra import buat_graf, dijkstra, rute_alternatif


def nama_rute(rute):
    """[18, 8, 7] -> 'GateBall - Gedung Biru - Gedung Baru'"""
    return " - ".join(SPOT[k] for k in rute)


def tampilkan_daftar_spot():
    print("\nDaftar spot:")
    for kode, nama in SPOT.items():
        print(f"  {kode:>2}. {nama}")


def minta_spot(pertanyaan):
    """Tanya user sampai dia mengisi nomor spot yang valid."""
    while True:
        isi = input(pertanyaan).strip()
        if isi.isdigit() and int(isi) in SPOT:
            return int(isi)
        print("  Nomor tidak valid, coba lagi ya.")


def cari_dan_tampilkan(graf, awal, tujuan):
    if awal == tujuan:
        print("\nAnda sudah sampai di tempat!")
        return

    jarak, rute = dijkstra(graf, awal, tujuan)
    if jarak is None:
        print(f"\n{SPOT[awal]} -> {SPOT[tujuan]}: tidak ada jalur "
              "(spot terisolasi / tertutup).")
        return

    print(f"\n{SPOT[awal]} ke {SPOT[tujuan]}")
    print(f"Rute tercepat: {nama_rute(rute)} ({jarak} m)")

    # rute alternatif: maksimal 30% lebih jauh dari rute terpendek
    semua = rute_alternatif(graf, awal, tujuan, jarak * 1.3)
    lainnya = [r for r in semua if r[1] != rute][:3]
    if lainnya:
        print("Alternatif lain (urut dari terdekat):")
        for no, (d, r) in enumerate(lainnya, start=1):
            print(f"  {no}. {nama_rute(r)} ({d} m)")


def main():
    print("=== Rute Tercepat Kampus UPI Cibiru (Dijkstra) ===")
    while True:
        print("\nKondisi jalur:  1) Normal   2) Akses terbatas   0) Keluar")
        pilihan = input("Pilih: ").strip()
        if pilihan == "0":
            print("Sampai jumpa!")
            break
        if pilihan not in ("1", "2"):
            print("  Pilih 1, 2, atau 0 ya.")
            continue

        sisi = SISI_NORMAL if pilihan == "1" else SISI_RENOVASI
        graf = buat_graf(sisi)

        tampilkan_daftar_spot()
        awal = minta_spot("\nPosisi anda dimana? (nomor): ")
        tujuan = minta_spot("Mau kemanakah anda? (nomor): ")
        cari_dan_tampilkan(graf, awal, tujuan)


if __name__ == "__main__":
    main()
