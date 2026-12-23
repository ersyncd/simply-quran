# Simply Quran

Simply Quran adalah aplikasi web untuk membaca Al-Qur’an, mendengarkan murottal, dan menyimpan posisi baca. Aplikasi ini memakai Next.js App Router, React, TypeScript, dan Tailwind CSS.

## Fitur

- Cari surah berdasarkan nama Arab, nama Latin, arti, atau nomor. Tandai surah favorit untuk membukanya lagi.
- Gunakan **Ke ayat** untuk melompat ke nomor ayat dan **Lanjut baca** untuk kembali ke posisi terakhir. Tautan surah biasa membuka halaman dari atas.
- Halaman surah menyertakan 10 ayat pertama. Ayat berikutnya dimuat dalam kelompok 10 sesuai kebutuhan. Perpindahan antarhalaman Al-Qur’an memakai layout yang tetap terpasang.
- Kelompok ayat tersimpan di IndexedDB selama 30 hari sejak disimpan. Posisi baca tersimpan di perangkat selama 30 hari sejak terakhir diperbarui. Favorit dan pengaturan juga tersimpan di browser.
- Putar murottal per surah dengan pilihan lima qari. Halaman Doa dan pemutaran murottal memerlukan koneksi ke layanan sumber.
- Atur ukuran dan jenis huruf bacaan, serta pilih tema terang, gelap, atau ikuti sistem. Beranda, Daftar Surah, Favorit, dan Doa memakai gradasi dengan tekstur titik halus.

## Menjalankan proyek

Gunakan Node.js 22 atau lebih baru dan pnpm 12.

```sh
git clone git@github.com:ersyncd/simply-quran.git
cd simply-quran
pnpm install --frozen-lockfile
pnpm run dev
```

Buka [http://localhost:3000](http://localhost:3000). Checkout yang memakai npm dapat memasang dependensi dengan `npm ci` dan menjalankan skrip yang sama dengan `npm run`.

Untuk menjalankan build produksi dari root proyek, sertakan direktori `src/data/quran/` agar API dapat membaca dataset lokal.

```sh
pnpm run build
pnpm start
```

## Checklist sebelum rilis

- [ ] Jalankan `pnpm install --frozen-lockfile`, `pnpm audit`, dan `npm audit`. Perbarui kedua lockfile saat versi dependensi berubah.
- [ ] Jalankan `pnpm exec tsc --noEmit`, `pnpm run build`, dan `git diff --check`.
- [ ] Periksa diff yang akan di-commit. Pastikan tidak ada kredensial, file `.env`, atau artefak lokal yang ikut.
- [ ] Cek daftar 114 surah, respons API untuk ID dan rentang ayat yang tidak valid, serta header `X-Content-Type-Options`, `X-Frame-Options`, dan `Referrer-Policy` pada build produksi.
- [ ] Uji pencarian, favorit, pengaturan, lompatan ayat, posisi baca, dan pemuatan ayat sambil menggulir. Cek bahwa kunjungan ulang memakai kelompok ayat yang masih tersimpan.
- [ ] Uji pemutaran dan pergantian qari, serta keadaan berhasil dan gagal pada halaman Doa. Periksa tampilan ponsel dan desktop di kedua tema.

Lihat [AGENTS.md](AGENTS.md) untuk struktur proyek, kontrak API, dan skenario verifikasi tambahan.

## Sumber data

- [Data Al-Qur’an dari Santri Koding](https://quran-api.santrikoding.com/)
- [Murottal dari MP3Quran](https://www.mp3quran.net/)
- [API Doa](https://open-api.my.id/api/doa)
