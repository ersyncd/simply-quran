"use client";

import { useEffect, useState } from "react";
import { BackLink, Button, LoadingStatus, Notice } from "@/components/ui/controls";
import MainLayout from "@/components/layouts/mainLayout";
import { DoaCard, type Doa } from "@/components/card/hadistCard";

let doaRequest: Promise<Doa[]> | undefined;

function isDoa(value: unknown): value is Doa {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<Doa>;
  return (typeof item.id === "number" || typeof item.id === "string") &&
    typeof item.judul === "string" && typeof item.arab === "string" &&
    typeof item.latin === "string" && typeof item.terjemah === "string";
}

function fetchDoa() {
  doaRequest ??= fetch("https://open-api.my.id/api/doa", { signal: AbortSignal.timeout(10000) })
    .then((response) => {
      if (!response.ok) throw new Error("Doa gagal dimuat");
      return response.json() as Promise<unknown>;
    })
    .then((data) => {
      if (!Array.isArray(data) || !data.every(isDoa)) throw new Error("Daftar doa tidak valid");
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
        <BackLink href="/">Beranda</BackLink>
        <h1 className="mb-6 text-3xl font-semibold tracking-tight">Doa</h1>
        {failed ? (
          <Notice>
            <p>Daftar doa gagal dimuat.</p>
            <Button className="mt-2" onClick={() => {
              setFailed(false);
              setAttempt((value) => value + 1);
            }}>Coba lagi</Button>
          </Notice>
        ) : doa === null ? (
          <LoadingStatus>Memuat doa…</LoadingStatus>
        ) : doa.length === 0 ? (
          <p>Daftar doa kosong.</p>
        ) : (
          <div className="grid gap-3">{doa.map((item) => <DoaCard key={item.id} doa={item} />)}</div>
        )}
      </section>
    </MainLayout>
  );
}
