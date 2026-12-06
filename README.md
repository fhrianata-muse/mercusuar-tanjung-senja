# Mercusuar Tanjung Senja

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![Rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/fhrianata-muse/mercusuar-tanjung-senja/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![Reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/fhrianata-muse/mercusuar-tanjung-senja/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

Game *point-and-click adventure* 2D berlatar mercusuar tua di pesisir Indonesia saat senja. Anda berperan sebagai magang penjaga mercusuar yang membantu **Pak Darma** menyalakan lampu Fresnel kuningan sebelum malam menelan selat. Entri untuk kompetisi [Make the best point and click game](https://make.fun/bounty/best-point-and-click-game-20261206-2000) di make.fun.

## Ringkasan Gameplay
- **Latar:** Ruang lentera mercusuar batu karang menghadap laut senja Nusantara, seluruhnya dilukis prosedural dengan Canvas 2D tanpa library dan tanpa aset jaringan.
- **Alur Puzzle Cerita:** Bicara dengan Pak Darma → temukan petunjuk lukisan pinisi tua → ambil **Kunci Kuningan** → buka peti kayu tua untuk **Minyak Lampu** → tuang minyak dan nyalakan **Lampu Fresnel Kuningan** hingga mencapai layar akhir **Senja Terjaga**. Pak Darma mengingat progres Anda: dialognya berubah di tiap tahap.
- **Kontrol:** Mouse (arahkan untuk melihat kursor aksi kontekstual, klik untuk berinteraksi) dan keyboard (`Tab` pilih hotspot, `Enter`/`Space` pakai/lanjut dialog, `1`/`2` pilih item inventory, `R` mulai ulang).

## Menjalankan Secara Lokal
```bash
node serve.ts
# Buka http://localhost:8080 di Chrome desktop
```

## Mode Screenshot Deterministik
- `http://localhost:8080/?shot=1` — Keadaan awal dengan dialog Pak Darma
- `http://localhost:8080/?shot=2` — Keadaan tengah (Kunci Kuningan + peti terbuka + Minyak Lampu)
- `http://localhost:8080/?shot=3` — Keadaan akhir (lampu menyala menyorot laut + Senja Terjaga)

## Membangun Dossier Submisi
```bash
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Lisensi
MIT — lihat [LICENSE](./LICENSE).
