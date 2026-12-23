import Link from "next/link";
import { BookOpen, Sparkles } from "lucide-react";

export default function Home() {
  return (
    <main className="page-backdrop grid min-h-dvh place-items-center px-5 py-12 text-stone-900 dark:text-stone-100">
      <div className="w-full max-w-2xl rounded-3xl border border-[#d4d6c2] bg-[#fffcf3] p-6 shadow-xl shadow-emerald-950/10 sm:p-12 dark:border-white/15 dark:bg-[#173a30] dark:shadow-emerald-950/25">
        <p lang="ar" dir="rtl" className="text-left font-amiri text-4xl text-emerald-900 dark:text-emerald-200">الْقُرْآن</p>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-6xl">Simply Quran</h1>
        <p className="mt-4 max-w-md text-stone-700 dark:text-stone-200">Baca Al-Qur’an, dengarkan murottal, dan simpan ayat terakhir yang kamu baca.</p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href="/quran" className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-emerald-900 px-4 font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-200 dark:text-emerald-950">
            <BookOpen size={19} aria-hidden="true" /> Baca Al-Qur’an
          </Link>
          <Link href="/hadist" className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-emerald-800/40 px-4 font-semibold hover:bg-emerald-100 dark:border-emerald-200/35 dark:hover:bg-emerald-900">
            <Sparkles size={19} aria-hidden="true" /> Doa
          </Link>
        </div>
        <p className="mt-6 text-sm text-stone-600 dark:text-stone-300">
          Data Al-Qur’an dari{" "}
          <a className="underline" href="https://quran-api.santrikoding.com" target="_blank" rel="noopener noreferrer">
            Santri Koding
          </a>.
        </p>
      </div>
    </main>
  );
}
