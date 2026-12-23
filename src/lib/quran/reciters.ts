export const reciters = [
  { code: "AbdulBasit", name: "Abdul Basit", audioBase: "https://server7.mp3quran.net/basit/" },
  { code: "Alafasy", name: "Mishary Rashid Alafasy", audioBase: "https://server8.mp3quran.net/afs/" },
  { code: "AlSudais", name: "Abdul Rahman Al-Sudais", audioBase: "https://server11.mp3quran.net/sds/" },
  { code: "SaadAlGhamdi", name: "Saad Al-Ghamdi", audioBase: "https://server7.mp3quran.net/s_gmd/" },
  { code: "AbuBakrAlShatri", name: "Abu Bakr Al-Shatri", audioBase: "https://server11.mp3quran.net/shatri/" },
] as const;

export const defaultReciter = "Alafasy";

export function recitationUrl(code: string, surah: number) {
  const reciter = reciters.find((item) => item.code === code);
  return reciter && `${reciter.audioBase}${String(surah).padStart(3, "0")}.mp3`;
}
