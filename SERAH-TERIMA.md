# Website Katalog Eropi Sport, Paket Serah Terima

Untuk Muse milik pemilik Eropi Sport. Website ini sudah jadi dan teruji, tugasmu tinggal hosting dan kelola. Jangan bangun ulang dari nol.

## Isi paket

- `index.html`, `styles.css`, `script.js`: website statis satu halaman, tanpa build step, tanpa dependensi.
- `assets/`: logo dan foto produk asli dari Instagram @eropi.id, sudah lokal, jangan hotlink CDN Instagram.
- Tema hitam merah penuh, parallax berlapis, galeri filter dan lightbox, pembuat pesan order interaktif yang menyusun teks WhatsApp otomatis ke nomor usaha +62 852-9381-8593.
- Versi yang sama sedang tayang sementara di https://sarnyadefi-hue.github.io/eropi-sport/ buat pembanding.

## Hosting di Netlify (gratis)

1. Pemilik bikin akun Netlify gratis pakai email atau akun Google miliknya, tanpa kartu kredit.
2. Deploy folder ini apa adanya: cara termudah drag and drop folder ke app.netlify.com, atau Netlify CLI `netlify deploy --prod --dir .` sesudah `netlify login` dan `netlify init`.
3. Ganti nama situs jadi `eropi-sport` bila tersedia, alamatnya jadi eropi-sport.netlify.app. HTTPS aktif otomatis.
4. Sesudah live, ganti tautan bio Instagram @eropi.id ke alamat Netlify itu, menggantikan tautan muse.ai lama yang minta akun Muse saat dibuka.
5. Verifikasi: alamat terbuka tanpa login, gambar tampil, tombol WhatsApp membuka chat ke nomor yang benar dengan teks terisi.

## Aturan kelola

- Bahasa situs Bahasa Indonesia. Jangan pakai tanda strip panjang (em dash) di teks mana pun.
- Jangan karang harga. Harga belum ada datanya, diarahkan tanya via WhatsApp sampai pemilik memberi harga resmi.
- Nomor WhatsApp usaha: +62 852-9381-8593. Semua CTA mengarah ke sana.
- Jaga rasa visualnya: hitam merah penuh, variasi tata letak ke bawah, parallax halus. Jangan ratakan jadi template seragam.
- Mobile-first, pembeli datang dari bio Instagram. Cek tampilan HP tiap revisi, ambil screenshot, nilai dengan mata sebelum deploy.
- Nama berkas preview revisi selalu baru dan unik, pemutar dan browser HP menyimpan cache per nama.

## Info yang masih kurang, tanyakan ke pemilik

1. Harga dasar jersey, kaos, hoodie, dan Koleksi Ramadan.
2. Jadwal dan harga open PO Ramadan, plus file desain koko, tunik, dan couple satu per satu (sekarang baru poster sampulnya).
3. Kota usaha, pilihan bahan, ukuran, teknik cetak atau sablon.
4. Lama produksi dan pengiriman, metode pembayaran, ongkos kirim.
5. Foto hasil jadi dan testimoni dari sorotan Real Pict.

## Fakta usaha yang sudah dipakai di situs

Eropi Sport, tagline Freedom in Style. Jersey dan kaos custom, free design, tanpa minimal order, satuan bisa. Koleksi Ramadan segera open PO: 20 desain, 10 koko, 6 tunik, 4 couple. Cara order: pilih desain atau kirim referensi, konsultasi dan revisi desain gratis, produksi dan kirim tanpa minimal order. Instagram @eropi.id.

## Pembaruan v6 (2026-12-12)

- Font sekarang dari Fontshare, dimuat lewat CSS API api.fontshare.com: Clash Display untuk judul, Satoshi untuk isi. Gratis termasuk komersial. Lisensi ITF Free Font License: jangan ubah, konversi, atau serahkan berkas font ke pihak lain. Karena dimuat dari API, tidak ada berkas font di paket ini, aman diteruskan.
- Bagian ajakan penutup mengikuti pola CTA Gallery: satu pernyataan besar, satu tombol utama dengan cakram panah, microcopy penenang di bawah tombol.
- Footer mengikuti pola Footer Design: kolom Jelajahi dan Kontak, lalu wordmark EROPI SPORT tipografi raksasa di dasar.
- Mikro-animasi ala 60fps: rasa tekan tombol memegas, sapuan cahaya di tombol, kartu galeri terangkat halus, denyut cincin di tombol WhatsApp melayang.
