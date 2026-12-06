# LOOK.md — Mercusuar Tanjung Senja (run282)

## Referensi (Metode Referensi-Dulu, riset 7 Des 2026)
- **Machinarium (Amanita Design):** scene berlapis digambar tangan, karakter terbaca dari siluet, puzzle disampaikan visual. Perubahan konkret: tiap hotspot diberi bentuk + bayangan sendiri (bukan ikon generik), karakter Pak Darma digambar sebagai siluet besar yang langsung terbaca.
- **Deponia / Unforeseen Incidents (Daedalic):** latar lukis tangan dengan SATU titik fokus + penempatan sumber cahaya yang hati-hati. Perubahan konkret: titik fokus tunggal = lensa lampu kuningan di tengah-atas; semua garis pandang (tangga, jendela, peti) mengarah ke sana.
- **Dordogne (watercolor):** palet hangat, cahaya senja sebagai pencerita. Perubahan konkret: palet senja (bukan siang netral), gradien langit jingga→ungu di jendela.
- **Lighthouse: The Dark Being (Sierra, 1996) + Lights Out At Gull's Rest (itch.io):** mercusuar sebagai setting SUDAH dipakai. Perubahan konkret: cerita, nada, dan setting dibedakan total — Indonesia pesisir, nada hangat/kekeluargaan (bukan misteri gelap), nama + karakter orisinal, puzzle dari cerita harian penjaga (bukan horor/fantasi).
- Prinsip dari riset: di contact sheet kecil (cover 768×480), yang menang = kontras hangat-dingin yang kuat, SATU objek terang, teks dialog besar, hotspot berlabel.

## Palet (hex, final)
- Langit senja (jendela): `#FF9A3D` jingga → `#E85D75` merah muda → `#6B4E9B` ungu senja
- Laut: `#2E5E7A` biru gelap kehijauan, kilau jingga `#F2A65A`
- Dinding batu interior: `#8A6F55` coklat hangat, bayangan `#5C4632`
- Kayu (peti, tangga, lantai): `#7A5230` / sorot `#A9744F`
- Kuningan lampu: `#D9A441` emas, sorot terang `#FFE9A8`, kaca lensa `#FFF3C4`
- Karakter Pak Darma: mantel `#3E5C50` hijau tua, topi `#2F4238`, kulit `#C98D5F`, janggut putih `#E8E0D0`
- Dialog: panel `#1F2A33` (90% opak), teks `#F5EFE0` krem, nama pembicara `#FFC46B`
- Inventory strip: `#24303A` gelap, slot kosong garis putus `#6B7A85`, objek terisi emas
- Aksen hotspot hover: cincin `#FFD166` + label teks putih

## Cahaya & mood
- Satu sumber cahaya utama: lampu kuningan (hangat, dari tengah-atas) + cahaya senja dari jendela kiri (dingin-ungu, kontras). Tidak ada cahaya ketiga.
- Mood: senja yang hangat dan tenang, bukan gelap — semua elemen tetap terbaca saat screenshot diperkecil ke 768 px.
- Bayangan lembut di bawah karakter + peti (grounding: tidak ada objek melayang).

## Kamera & komposisi
- Satu frame tetap 1280×480, kamera ortografik 2D (tanpa scroll). Komposisi: jendela laut kiri (1/3), lampu tengah-atas (titik fokus), Pak Darma kiri-tengah, peti kanan-bawah, inventory strip bawah (tinggi ~64 px), kotak dialog di atas strip saat aktif.
- HUD minimal: judul kecil kiri-atas ("Mercusuar Tanjung Senja"), inventory strip bawah, dialog hanya saat bicara.

## Bahasa material
- Semua permukaan "lukis": gradien + goresan prosedural (seeded), tanpa foto, tanpa aset luar. Kayu = garis serat, batu = bercak, kaca = sorot putih miring, kain = lipatan lembut.
- Teks: sans-serif tebal untuk dialog (terbaca di 768 px), ukuran minimal 20 px di canvas 1280×480.

## Cek yang dipegang
- [ ] Cover screenshot: scene + karakter + 3 hotspot + dialog + inventory 2 objek SEMUA terlihat dalam 1 frame
- [ ] Hotspot tampak bisa dipakai: bentuk nyata + label + glow hover (bukan titik abstrak)
- [ ] Teks dialog terbaca saat cover diperkecil ke 768×480
- [ ] Tidak ada objek melayang; semua menempel lantai/dinding
- [ ] Palet hangat-dingin terbaca sebagai "senja", bukan siang atau malam gelap
