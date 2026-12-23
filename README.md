# Simply Quran

Simply Quran adalah aplikasi web berbahasa Indonesia untuk membaca 114 surah Al-Qur’an, mendengarkan murottal, dan melanjutkan bacaan dari ayat terakhir. Pembaca menampilkan teks Arab, transliterasi, dan terjemahan Indonesia, dengan pengaturan huruf dan tema yang tersimpan di browser.

## Pratinjau

![Beranda Simply Quran dengan pilihan Baca Al-Qur’an dan Doa](docs/screenshots/beranda.webp)

| Daftar surah | Pembaca Al-Baqarah dalam tema gelap |
| --- | --- |
| [![Daftar surah dengan kolom pencarian dan tombol favorit](docs/screenshots/daftar-surah.webp)](docs/screenshots/daftar-surah.webp) | [![Pembaca Al-Baqarah dengan pemutar murottal, kontrol Ke ayat, dan teks Arab](docs/screenshots/pembaca-surah.webp)](docs/screenshots/pembaca-surah.webp) |

## Fitur

- **Daftar surah dan favorit.** Cari berdasarkan nama Arab, nama Latin, arti, atau nomor surah. Simpan surah dan ayat favorit, lalu buka daftar ayat tersimpan dari surahnya.
- **Navigasi ayat.** Gunakan **Ke ayat** untuk membuka nomor ayat tertentu, atau **Lanjut baca** untuk kembali ke posisi terakhir.
- **Murottal dan doa.** Dengarkan bacaan per surah dari lima qari dan baca kumpulan doa dalam bahasa Arab, transliterasi, dan terjemahan.
- **Pengaturan bacaan.** Sesuaikan ukuran dan jenis huruf, serta pilih tema terang, gelap, atau ikuti sistem.

## Mulai cepat

Gunakan **Node.js 22+** dan **pnpm 12**.

```sh
git clone https://github.com/ersyncd/simply-quran.git
cd simply-quran
pnpm install --frozen-lockfile
pnpm run dev
```

Buka [localhost:3000](http://localhost:3000). Pengembangan lokal tidak memerlukan berkas `.env` atau kunci API. Jika menggunakan npm, pasang dependensi dengan `npm ci` dan jalankan `npm run dev`.

## Build produksi

```sh
pnpm run build
pnpm start
```

Jalankan dari root proyek. Jika build dikemas untuk dijalankan di lingkungan lain, sertakan `src/data/quran/` karena API membaca dataset dari direktori tersebut saat aplikasi berjalan.

## Arsitektur

Aplikasi memakai **Next.js App Router**, **React**, **TypeScript**, **Tailwind CSS**, dan **Zustand**. Next.js merender halaman surah secara statis dengan 10 ayat pertama. Pembaca meminta ayat berikutnya per kelompok sesuai kebutuhan. Layout Al-Qur’an tetap terpasang selama navigasi di bawah `/quran`.

| Direktori | Isi |
| --- | --- |
| [`src/app/`](src/app) | Halaman, layout, dan route handler API |
| [`src/components/`](src/components) | Pembaca surah, kartu, navigasi, dan pemutar audio |
| [`src/lib/quran/`](src/lib/quran) | Pembacaan dataset, cache ayat, dan konfigurasi qari |
| [`src/stores/`](src/stores) dan [`src/hooks/`](src/hooks) | Favorit, posisi baca, dan pengaturan |
| [`src/data/quran/`](src/data/quran) | Dataset surah dan ayat dalam format JSON |

Kelompok ayat disimpan di IndexedDB selama 30 hari sejak disimpan. Posisi baca di `localStorage` berlaku selama 30 hari sejak terakhir diperbarui. Favorit dan pengaturan tersimpan di browser yang sama.

## API Al-Qur’an

| Endpoint `GET` | Respons |
| --- | --- |
| `/api/quran` | Daftar 114 surah |
| `/api/quran/surah/1` | Metadata surah beserta ringkasan surah sebelumnya dan berikutnya |
| `/api/quran/surah/2/ayat?start=11&end=20` | Ayat 11 sampai 20, termasuk kedua batas |
| `/api/quran/murottal?reciter=Alafasy&surah=001` | URL audio murottal dalam properti `audioUrl` |

## Pengembangan

Jalankan `pnpm exec tsc --noEmit` untuk memeriksa tipe. Lihat [AGENTS.md](AGENTS.md) untuk konvensi kode, kontrak API, dan detail pemeliharaan dataset.

## Sumber data

- [Santri Koding](https://quran-api.santrikoding.com/) untuk dataset Al-Qur’an yang disertakan dalam repositori.
- [MP3Quran](https://www.mp3quran.net/) untuk streaming murottal.
- [Open API MY ID](https://open-api.my.id/api/doa) untuk kumpulan doa.

Pemutaran murottal dan halaman Doa memerlukan koneksi ke layanan sumber.
