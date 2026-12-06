# CHARACTERS.md — Mercusuar Tanjung Senja (run282)

## Pak Darma — penjaga mercusuar (satu-satunya karakter)
- **Siluet (terbaca di 1280×480, juga saat diperkecil):** tubuh tegap agak bungkuk, topi lebar khas penjaga, janggut putih lebat, mantel panjang hijau tua sampai lutut, memegang lentera kecil di tangan kiri. Identitas dari bentuk + penempatan (berdiri di kiri, dekat tangga, membelakangi jendela), BUKAN dari warna saja.
- **Proporsi:** tinggi ~180 px di canvas 480 px (sekitar 3/8 tinggi layar), kepala ~28 px, bahu lebar — figur dewasa tua, bukan anak.
- **Peran:** pemberi quest + NPC yang mengingat. Dialog berubah 3 fase: (1) sebelum kunci — "Kuncinya di balik lukisan perahu, Nak. Cepat, senja tak menunggu."; (2) sesudah kunci — "Bagus. Peti itu isinya minyak lampu. Buka dengan kunci itu."; (3) sesudah lampu menyala — "Terang lagi. Kapal-kapal bisa pulang. Terima kasih, Nak."
- **Animasi idle:** napas (naik-turun 2 px, lambat), lentera bergoyang pelan, kedip sesekali. Animasi dibekukan pada t tetap untuk screenshot (deterministik).
- **Wajah:** mata + alis + janggut digambar sebagai bentuk, bukan teks; ekspresi berubah sedikit per fase (khawatir → lega).

## Pemain (tak terlihat)
- Pemain adalah "magang" — tidak digambar sebagai karakter; kehadirannya ditunjukkan lewat kursor + aksi. Kursor berubah bentuk per hotspot: bicara (balon), ambil (tangan), pakai (kunci/minyak), jalan (jejak kaki).

## Objek (bukan karakter, tapi harus terbaca)
- **Lampu kuningan:** lensa kaca + rangka kuningan, titik fokus scene, menyala di akhir (sorot ke laut lewat jendela).
- **Peti kayu tua:** terkunci (gembok), terbuka sesudah kunci dipakai, berisi botol minyak.
- **Lukisan perahu:** menyembunyikan kunci; bergeser saat diklik.
- **Inventory:** Kunci Kuningan (bentuk kunci besar bergigi), Minyak Lampu (botol kaca hijau + label).
