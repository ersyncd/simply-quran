import type { Ayat } from "@/types/Surah";
import { AYAT_BATCH_SIZE, READING_TTL } from "./reading";

interface AyatBatch {
  surah: number;
  start: number;
  ayat: Ayat[];
  expiresAt: number;
}

const memory = new Map<number, Map<number, AyatBatch>>();
const stored = new Map<number, Promise<void>>();
const requests = new Map<string, Promise<Ayat[]>>();
let database: Promise<IDBDatabase | null> | undefined;

function openCache() {
  database ??= new Promise<IDBDatabase | null>((resolve) => {
    if (typeof indexedDB === "undefined") {
      resolve(null);
      return;
    }

    const request = indexedDB.open("simply-quran-reading-v1", 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore("ayat", { keyPath: ["surah", "start"] })
        .createIndex("expiresAt", "expiresAt");
    };
    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => db.close();
      const cursor = db.transaction("ayat", "readwrite").objectStore("ayat")
        .index("expiresAt").openCursor(IDBKeyRange.upperBound(Date.now()));
      cursor.onsuccess = () => {
        if (cursor.result) {
          cursor.result.delete();
          cursor.result.continue();
        }
      };
      resolve(db);
    };
    request.onerror = request.onblocked = () => resolve(null);
  }).catch(() => null);
  return database;
}

function remember(batch: AyatBatch) {
  const batches = memory.get(batch.surah) ?? new Map<number, AyatBatch>();
  const current = batches.get(batch.start);
  if (!current || current.expiresAt < batch.expiresAt) batches.set(batch.start, batch);
  memory.set(batch.surah, batches);
}

function save(surah: number, start: number, ayat: Ayat[]) {
  const batch = { surah, start, ayat, expiresAt: Date.now() + READING_TTL };
  remember(batch);
  void openCache().then((db) => {
    db?.transaction("ayat", "readwrite").objectStore("ayat").put(batch);
  }).catch(() => {});
}

export function cachedBatches(surah: number): Record<number, Ayat[]> {
  const batches = memory.get(surah);
  if (!batches) return {};
  for (const [start, batch] of batches) {
    if (batch.expiresAt <= Date.now()) batches.delete(start);
  }
  return Object.fromEntries(Array.from(batches, ([start, batch]) => [start, batch.ayat]));
}

export async function restoreBatches(surah: number) {
  let ready = stored.get(surah);
  if (!ready) {
    ready = openCache().then((db) => new Promise<void>((resolve) => {
      if (!db) {
        resolve();
        return;
      }
      const range = IDBKeyRange.bound([surah, 1], [surah, Infinity]);
      const request = db.transaction("ayat").objectStore("ayat").getAll(range);
      request.onsuccess = () => {
        for (const batch of request.result as AyatBatch[]) {
          if (batch.expiresAt > Date.now()) remember(batch);
        }
        resolve();
      };
      request.onerror = () => resolve();
    })).catch(() => {});
    stored.set(surah, ready);
  }
  await ready;
  return cachedBatches(surah);
}

export function saveFirstBatch(surah: number, ayat: Ayat[]) {
  if (!cachedBatches(surah)[1]) save(surah, 1, ayat);
}

export async function loadBatch(surah: number, start: number, total: number) {
  const cached = (await restoreBatches(surah))[start];
  if (cached) return cached;

  const key = `${surah}:${start}`;
  const existing = requests.get(key);
  if (existing) return existing;

  const end = Math.min(start + AYAT_BATCH_SIZE - 1, total);
  const pending = fetch(`/api/quran/surah/${surah}/ayat?start=${start}&end=${end}`)
    .then(async (response) => {
      if (!response.ok) throw new Error("Ayat gagal dimuat");
      const ayat: Ayat[] = await response.json();
      if (!Array.isArray(ayat) || ayat.length !== end - start + 1 ||
          ayat.some((item, index) => item.surah !== surah || item.nomor !== start + index)) {
        throw new Error("Respons ayat tidak sesuai");
      }
      save(surah, start, ayat);
      return ayat;
    })
    .finally(() => requests.delete(key));
  requests.set(key, pending);
  return pending;
}
