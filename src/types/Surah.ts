export interface Ayat {
  id: number;
  surah: number;
  nomor: number;
  ar: string;
  tr: string;
  idn: string;
}

export interface SurahSummary {
  nomor: number;
  nama: string;
  nama_latin: string;
  jumlah_ayat: number;
  tempat_turun: string;
  arti: string;
}

export interface SurahMetadata extends SurahSummary {
  id?: number;
  deskripsi: string;
  audio: string;
  surat_selanjutnya: (SurahSummary & { id?: number; deskripsi: string; audio: string }) | false;
  surat_sebelumnya: SurahMetadata["surat_selanjutnya"];
}

export interface Surah extends SurahMetadata {
  ayat: Ayat[];
}
