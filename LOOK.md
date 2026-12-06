# LOOK.md — Mercusuar Tanjung Senja (run282)

## Referensi (Metode Referensi-Dulu, riset 7 Des 2026)
- **Machinarium (Amanita Design):** scene berlapis digambar tangan, karakter terbaca dari siluet, puzzle disampaikan visual. Perubahan konkret: tiap hotspot diberi bentuk + bayangan sendiri (bukan ikon generik), karakter Pak Darma digambar sebagai siluet besar yang langsung terbaca.
- **Deponia / Unforeseen Incidents (Daedalic):** latar lukis tangan dengan SATU titik fokus + penempatan sumber cahaya yang hati-hati. Perubahan konkret: titik fokus tunggal = lensa lampu kuningan di tengah-atas; semua garis pandang (tangga, jendela, peti) mengarah ke sana.
- **Dordogne (watercolor):** palet hangat, cahaya senja sebagai pencerita. Perubahan konkret: palet senja (bukan siang netral), gradien langit jingga→ungu di jendela.
- **Lighthouse: The Dark Being (Sierra, 1996) + Lights Out At Gull's Rest (itch.io):** mercusuar sebagai setting SUDAH dipakai. Perubahan konkret: cerita, nada, dan setting dibedakan total — Indonesia pesisir, nada hangat/kekeluargaan (bukan misteri gelap), nama + karakter orisinal, puzzle dari cerita harian penjaga (bukan horor/fantasi).
- Prinsip dari riset: di contact sheet kecil (cover 768×480), yang menang = kontras hangat-dingin yang kuat, SATU objek terang, teks dialog besar, hotspot berlabel.

## Palet (hex, final — sesuai kode build, BUKAN draf awal)
- Langit senja (jendela tengah): `#131D3B` nila → `#3B284D` ungu → `#A44337` merah bata → `#E37E3C` jingga → `#FFD479` emas; saat lampu menyala langit DIGELAPKAN (malam tiba: `#070B1A` → `#C96A2E`) agar berkas lampu kontras
- Laut: biru gelap kehijauan, kilau jingga; pantulan berkas emas di permukaan saat lampu menyala
- Dinding batu interior: `#252C3E` / `#313447` biru-abu gelap (bukan coklat hangat), bata prosedural seeded + garis tepi atas hangat + bayangan bawah tiap bata
- Kayu (peti, tangga, lantai): lantai `#322624` → `#1A1518`; peti jati + besi tua
- Kuningan lampu: `#D9A441` emas, sorot terang `#FFE9A8`, kaca lensa `#FFF3C4`
- Karakter Pak Darma: mantel navy `#1B2B42` (bukan hijau), topi pelaut `#0E1624` + pita kuningan `#C8923E`, kulit `#CFA078`, janggut putih `#F5EFE2`
- Dialog: panel `#162033` → `#0D1421`, teks `#F6EEDC` krem, nama pembicara `#F7C96D`; font Georgia 16,5 px (bukan sans 20 px)
- Inventory strip: bagian HUD bawah 104 px (kotak dialog 84 px + strip); slot kosong garis putus, objek terisi emas
- Aksen hotspot: bracket sudut kuningan alpha 0,8–0,95, garis 2,6 px (hover 3,0 px) + titik pip emas

## Cahaya & mood
- Satu sumber cahaya utama: lampu kuningan (hangat, dari tengah-atas) + cahaya senja dari jendela TENGAH (bukan kiri) — kontras hangat-dingin. Tidak ada cahaya ketiga.
- Mood: senja yang hangat dan tenang, bukan gelap — semua elemen tetap terbaca saat screenshot diperkecil ke 768 px.
- Bayangan lembut di bawah karakter + peti (grounding: tidak ada objek melayang).

## Kamera & komposisi
- Satu frame tetap 1280×480, kamera ortografik 2D (tanpa scroll). Komposisi: jendela laut TENGAH (x 426–854, titik fokus = lensa lampu kuningan di tengah-atas), tangga spiral kiri, Pak Darma kiri-tengah (bisa berjalan ke titik klik, berhenti 200 px di kiri objek), lukisan pinisi di dinding batu kiri-tengah, peti kanan-bawah, inventory strip bawah, kotak dialog di atas strip saat aktif.
- HUD minimal: judul kecil kiri-atas ("Mercusuar Tanjung Senja"), inventory strip bawah, dialog hanya saat bicara.

## Bahasa material
- Semua permukaan "lukis": gradien + goresan prosedural (seeded), tanpa foto, tanpa aset luar. Kayu = garis serat, batu = bercak, kaca = sorot putih miring, kain = lipatan lembut.
- Teks: Georgia serif untuk dialog (terbaca di 768 px), ukuran 16,5 px di canvas 1280×480; label hotspot 13 px tebal.

## Cek yang dipegang
- [x] Cover screenshot: scene + karakter + 3 hotspot + dialog + inventory 2 objek SEMUA terlihat dalam 1 frame (cover = frame peti-terbuka, ronde 1)
- [x] Hotspot tampak bisa dipakai: bracket sudut kuningan alpha ≥0,8 + garis 2,6 px + pip emas + label aksi saat hover
- [x] Teks dialog terbaca saat cover diperkecil ke 768×480 (verifikasi visual ronde 1, 7 Des ~04:10 WIB — teks dialog 16,5 px kontras krem/gelap)
- [x] Tidak ada objek melayang; semua menempel lantai/dinding (verifikasi visual ronde 1)
- [x] Palet hangat-dingin terbaca sebagai "senja", bukan siang atau malam gelap (verifikasi visual ronde 1)
