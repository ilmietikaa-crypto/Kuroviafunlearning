# Kurovia — Petualangan Bahasa Arab (Kelas VIII MTs)

Situs statis (HTML, CSS, JavaScript). Tidak perlu `npm install` atau proses build.

## PENTING sebelum dipakai di kelas
Teks Arab (48 kosakata, 10 kalimat) disusun ulang dari ekstraksi teks buku yang rusak.
**Cocokkan dengan buku asli** memakai `cek-teks-arab-kurovia.csv`. Nomor halaman juga perkiraan.
Koreksi dilakukan di `data/bank.js` (ubah di `VOCAB`/`SENTENCES` dan juga di `QUESTIONS`).

## Deploy
**Netlify (paling mudah):** ekstrak ZIP, buka https://app.netlify.com/drop, seret foldernya.
**Vercel:** unggah isi folder ke repositori GitHub, lalu di Vercel pilih *Add New > Project > Import*.
Framework Preset: *Other*. Build Command dan Output Directory dibiarkan kosong.

## Battle Satu Layar (IFP)
Buka menu **Battle** di browser IFP, isi dua kelompok, pilih mode:
- **Bergiliran:** soal bergantian; jika salah, lawan boleh merebut.
- **Rebutan buzzer:** perwakilan berdiri di sisi kiri dan kanan layar, yang menyentuh BUZZ lebih dulu menjawab.
Tombol **Layar penuh** ada di kanan bawah semua halaman. Peringkat kelompok tersimpan di browser perangkat tersebut.

## Petualangan
Empat wilayah (satu per bab). Kalahkan penjaga untuk membuka wilayah berikutnya; sisa nyawa menjadi bintang.
Wilayah berikutnya hanya terbuka setelah meraih minimal 1 bintang.

## Audio dan gambar
- Musik latar: komposisi asli yang disintesis dengan kode (`assets/audio`).
- Karakter, latar, ikon: dipotong dari gambar yang kamu kirim. Gambar kosakata: ilustrasi SVG buatan proyek (18 kata).
- Reaksi/menang/kalah karakter berupa animasi gerak, bukan pose gambar baru.
- Font dimuat dari Google Fonts (perlu internet).

## Menjalankan di komputer
`python3 -m http.server 8000` di folder ini, buka http://localhost:8000 (jangan klik ganda index.html).
