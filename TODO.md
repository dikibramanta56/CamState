# CamState FSM — Outcome Implementasi

- [x] **Halaman pembuka bertema Navy–Gold**
  - Halaman pembuka memenuhi layar dengan animasi `BackgroundPaths` bertema Navy dan Gold.
  - Tombol bertuliskan “Mulai Simulasi →” tersedia dan klik di area pembuka juga dapat masuk ke simulator.

- [x] **Transisi masuk ke simulator**
  - Perpindahan dari pembuka ke simulator utama memakai animasi fade dan scale.

- [x] **Model kamera 3D sebagai fokus simulator**
  - Setelah halaman pembuka, simulator menampilkan model kamera DSLR tampilan belakang bergaya 3D dengan bodi, viewfinder, layar, dial mode, shutter, tombol playback, dan tombol pengaturan.
  - Hotspot pada model memiliki label dan helper text yang mudah dipahami.

- [x] **Peta relasi state di bawah model kamera**
  - Peta relasi state kamera ditampilkan tepat di bawah model kamera 3D.
  - State aktif disorot dan jalur event dari state aktif menggunakan garis emas.

- [x] **State kamera aktif**
  - Layar kamera dan panel status menampilkan state kamera digital saat ini dengan penekanan visual pada state aktif.

- [x] **Kontrol event kamera interaktif**
  - Pengguna dapat menjalankan event seperti menyalakan kamera, memilih mode Auto/Manual/Video, menekan shutter, membuka playback, dan membuka pengaturan melalui panel kontrol maupun tombol pada model kamera.
  - Event yang tidak valid untuk state aktif ditolak oleh FSM.

- [x] **Log simulasi berbahasa Indonesia**
  - Log mencatat event, state asal, state tujuan, waktu, dan hasil transisi.

- [x] **Feedback transisi diterima/ditolak**
  - Transisi diterima menggunakan feedback emerald.
  - Event yang ditolak menggunakan feedback merah/amber.

- [x] **Build dan preview siap digunakan**
  - Proyek berjalan melalui Vite pada port runtime terkonfigurasi.
  - Route manifest tersedia pada `/manus-routes.json`.
