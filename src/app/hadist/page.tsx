"use client";

import { useEffect, useState } from "react";
import MainLayout from "@/components/layouts/mainLayout";
import { DoaCard, type Doa } from "@/components/card/hadistCard";

let doaRequest: Promise<Doa[]> | undefined;

function fetchDoa() {
  doaRequest ??= fetch("https://open-api.my.id/api/doa")
    .then((response) => {
      if (!response.ok) throw new Error("Doa gagal dimuat");
      return response.json() as Promise<Doa[]>;
    })
    .then((data) => {
      if (!Array.isArray(data)) throw new Error("Daftar doa tidak tersedia");
      return data;
    })
    .catch((error: unknown) => {
      doaRequest = undefined;
      throw error;
    });

  return doaRequest;
}

export default function DoaPage() {
  const [doa, setDoa] = useState<Doa[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    fetchDoa().then((items) => {
      if (active) setDoa(items);
    }).catch(() => {
      if (active) setFailed(true);
    });
    return () => { active = false; };
  }, [attempt]);

  return (
    <MainLayout>
      <section className="mx-auto max-w-3xl">
        <h1 className="mb-6 text-3xl font-semibold tracking-tight">Doa</h1>
        {failed ? (
          <div role="alert">
            <p>Daftar doa gagal dimuat.</p>
            <button type="button" className="min-h-11 font-semibold underline" onClick={() => {
              setFailed(false);
              setAttempt((value) => value + 1);
            }}>Coba lagi</button>
          </div>
        ) : doa === null ? (
          <p role="status">Memuat doa…</p>
        ) : doa.length === 0 ? (
          <p>Daftar doa kosong.</p>
        ) : (
          <div className="grid gap-3">{doa.map((item) => <DoaCard key={item.id} doa={item} />)}</div>
        )}
      </section>
    </MainLayout>
  );
}
