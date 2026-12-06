# BAR.md — Mercusuar Tanjung Senja (run282)

## Metrik penjurian (dari competition.yaml, verbatim)
Juri AI pairwise (superbot → z-ai/glm-5.3-flash), contact sheet + outline source. 5 kriteria, paling penting dulu:
1. Game P&C lengkap terlihat di screenshot: painted scene + karakter + 3 hotspot tampak-bisa-dipakai + 1 baris dialog + inventory strip 2 objek.
2. Fun/depth: puzzle dari cerita (bukan combine sembarang), NPC mengingat, scene layak dibaca ulang.
3. Feel/polish: jalan + pakai menjawab sekaligus, kursor berkata apa yang menjawab, pacing tanpa menunggu.
4. Look/orisinalitas: latar bertitik fokus jelas, karakter terbaca dari siluet, suara seni sendiri.
5. Struktur: source terpisah per tugas, nama menjelaskan tugas.

## Garis bayar (angka)
- Pool $100, 50 tempat bayar. Cut sesungguhnya: **TOP-200 dev board** (12 game vs house, 24 judge call). Di luar 200 = tidak dijudge final, tidak dibayar — berapa pun rate dev.
- Lapangan: 30 submission saat 03:10 WIB, diperkirakan 2.000–5.000 saat deadline. Peluang 1%.

## Scorecard premium (gate sebelum submit)
Kategori (padanan game_dev_workflow): Hero = Pak Darma + lampu; Interactables = 3 hotspot + inventory; Scene = latar mercusuar senja; UI = dialog + strip; Structure = outline source.
- Skala 0–3 per kategori. Lolos bila SEMUA kategori ≥2 dan rata-rata ≥2,3, tanpa automatic failure (frame didominasi placeholder, hero kotak-primitif, peran tak terbedakan, gelap/kabut pengganti geometri, HUD kartu-stat).
- Penilai: reviewer independen fresh-context (Aturan L) + panel juri Claude (duel vs juara edisi lalu) + proksi nilai-sendiri ≥0,75 vs juara kategori sama.

## Target per kriteria juri (minimum / kompetitif / winner)
1. Kelengkapan: min = semua 6 elemen ada; kompetitif = semua terbaca di cover; winner = semua terbaca di cover 768 px + hotspot berlabel + dialog bermakna.
2. Depth: min = rantai puzzle 2 langkah; kompetitif = 4 langkah dari cerita; winner = 4 langkah + NPC mengingat (3 fase dialog) + detail scene yang mengundang baca ulang (lukisan, logbook).
3. Feel: min = klik menjawab; kompetitif = kursor berubah per hotspot + respons instan; winner = + animasi jalan Pak Darma ke titik klik + umpan balik suara visual (tanpa menunggu).
4. Look: min = latar lukis 1 warna dominan; kompetitif = palet senja + titik fokus; winner = + suara seni sendiri (setting Indonesia, detail lokal: lukisan perahu, logbook Bahasa Indonesia).
5. Struktur: min = main.ts + game jalan; kompetitif = file per tugas; winner = 10+ file bernama-tugas + deklarasi pertama yang menjelaskan game di outline.

## Referensi yang dipakai (dari LOOK.md)
Machinarium (siluet + scene berlapis), Deponia/Unforeseen Incidents (titik fokus + cahaya), Dordogne (palet senja watercolor). Pembeda vs Lighthouse: The Dark Being (1996) & Lights Out At Gull's Rest: setting Indonesia, nada hangat, cerita orisinal.
