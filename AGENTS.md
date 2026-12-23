# Panduan pengembangan Simply Quran

Panduan ini berlaku untuk seluruh repositori. Simply Quran adalah aplikasi baca Al-Qur’an dengan daftar surah, bacaan ayat, favorit, pengaturan tampilan, dan pemutar murottal. Proyek memakai Next.js 15.5.31 App Router, React 19, TypeScript dengan mode `strict`, Tailwind CSS 4, Zustand, dan `next-themes`.

## Menjalankan proyek

- Gunakan Node.js 22 atau lebih baru dan pnpm 12 untuk alur utama. Jalankan `pnpm install --frozen-lockfile`, `pnpm run dev`, `pnpm run build`, dan `pnpm start`. `npm ci` tersedia untuk alur npm. Perbarui kedua lockfile saat dependensi berubah.
- Server pengembangan memakai Turbopack dan biasanya tersedia di `http://localhost:3000`. Gunakan server yang sudah berjalan jika ada. Restart server setelah mengganti versi Next.js atau dependensi agar proses dev memakai paket yang baru dipasang. Jika CPU tetap tinggi saat idle, ukur setelah kompilasi selesai dan gunakan folder sementara untuk membandingkan tanpa mengganggu sesi utama.
- Jalankan `pnpm exec tsc --noEmit` untuk memeriksa tipe. `pnpm run lint` memanggil `next lint` dan memunculkan prompt konfigurasi karena ESLint belum disiapkan. Saat ini juga belum ada skrip pengujian otomatis.

## Struktur kode

| Lokasi | Tanggung jawab |
| --- | --- |
| `src/app/` | Halaman App Router, root layout, dan route handler di `api/quran/`. Halaman `/hadist` mengambil data doa dari `https://open-api.my.id/api/doa`. |
| `src/components/` | Layout bersama, kartu surah dan ayat, tombol, pemutar audio, dan provider tema. |
| `src/hooks/useSettings.ts` dan `src/stores/` | Pengaturan pembaca, favorit, dan posisi baca. |
| `src/lib/quran/` | Pembacaan dataset di server, cache ayat di browser, dan konfigurasi qari. |
| `src/types/Surah.ts` | Tipe bersama untuk surah dan ayat. |
| `src/app/globals.css` dan `src/assets/fonts/` | Tema Tailwind, varian `dark`, dan font lokal untuk tampilan bacaan. |
| `src/data/quran/` | JSON Al-Qur’an yang disimpan di repositori. |
| `src/services/` | Skrip pengambilan data dan audio yang melakukan penulisan file ketika dijalankan. Periksa sumber, direktori keluaran, dan diff sebelum memakai skrip ini untuk pembaruan data. |

## Konvensi perubahan

- Gunakan alias `@/` untuk impor lintas direktori di `src/`. Gunakan kembali komponen dan tipe yang sesuai. Saat menyesuaikan tipe, cek bentuk JSON aktual, termasuk nilai `false` untuk surah sebelumnya atau berikutnya pada batas daftar.
- Tempatkan hook interaktif, penyimpanan browser, `IntersectionObserver`, dan API audio di sisi klien. Akses penyimpanan setelah komponen terpasang atau melalui event pengguna. Pertahankan pembacaan format lama untuk `favoriteSurah` dan `settings`. Simpan favorit ayat pada `favoriteAyat` dan tampilkan induk surah saat surah atau salah satu ayatnya difavoritkan.
- Untuk UI, ikuti pola komponen dan utilitas Tailwind yang sudah ada. Periksa tampilan Arab dengan font bacaan, tata letak pada layar kecil, serta tema terang, gelap, dan sistem sebagai bagian dari perubahan yang terkait.
- Jaga teks Arab, transliterasi, terjemahan, dan penomoran ayat sesuai sumber ketika mengubah data. Pertahankan bentuk respons API yang dibaca klien. Periksa dampak perubahan pada halaman daftar, detail surah, favorit, dan audio sesuai cakupan.

## Kontrak API Al-Qur’an

| Endpoint `GET` | Sumber dan respons |
| --- | --- |
| `/api/quran` | Daftar surah dari `src/data/quran/quran.json`. |
| `/api/quran/surah/[id]` | Metadata dari `src/data/quran/surahs/surah-<id>.json`. Nomor surah valid berada pada rentang 1–114. |
| `/api/quran/surah/[id]/ayat?start=1&end=10` | Array ayat dengan `start` dan `end` berbasis 1 dan inklusif. Pembaca memuat 10 ayat per permintaan. |
| `/api/quran/murottal?reciter=Alafasy&surah=001` | Objek `{ audioUrl }` yang menunjuk ke MP3Quran. URL audio memakai nomor surah dengan tiga digit. Pertahankan kecocokan kode qari antara route handler, pemutar, dan pengaturan. |

Handler data lokal memakai `fs` dan path relatif ke `process.cwd()`. Jalankan aplikasi dari root repositori dan sertakan dataset ketika mengemas aplikasi untuk produksi.

## Navigasi dan penyimpanan bacaan

- Layout di `src/app/quran/layout.tsx` tetap terpasang saat pengguna berpindah halaman di dalam `/quran`. Halaman surah menyajikan metadata dan 10 ayat pertama sebagai HTML statis. Cache router menangani navigasi ulang dalam sesi, sementara kelompok ayat lain diambil sesuai kebutuhan.
- IndexedDB menyimpan ayat per surah dan awal rentang selama 30 hari sejak kelompok disimpan. Posisi baca per surah di `localStorage` berlaku 30 hari sejak pembaruan terakhir. Tautan surah biasa membuka halaman dari atas, dan tombol **Lanjut baca** memakai posisi yang tersimpan. Favorit dan pengaturan tersimpan sebagai preferensi pengguna. Jika bentuk atau isi dataset berubah, perbarui versi cache batch agar halaman dan data yang disimpan memakai revisi dataset yang sama.

## Verifikasi sesuai perubahan

- Untuk API atau dataset, periksa jumlah dan urutan surah, contoh rentang ayat, surah pertama dan terakhir, serta respons untuk ID atau rentang tidak valid.
- Untuk halaman pembaca, buka `/quran/surah/2` dan gulir melewati 10 ayat pertama. Periksa satu request per rentang, navigasi ulang tanpa request ayat yang sudah dimuat, serta posisi tersimpan melalui **Lanjut baca** setelah reload. Periksa juga surah pendek, tautan langsung ke ayat di luar halaman pertama, dan tombol coba lagi ketika request gagal.
- Untuk perubahan favorit atau pengaturan, cek `/quran/favorites` dan `/quran/surah/settings`, kemudian muat ulang halaman untuk memeriksa persistensi. Untuk perubahan audio, uji pemutaran dan pergantian qari. Audio dan halaman doa bergantung pada akses ke layanan eksternal.
