// Spiele-Bibliothek in IndexedDB (Datenbank im Browser, bleibt auf dem Gerät).
// "spiele" enthält nur Name usw. (schnelle Liste), "daten" die eigentlichen ROM-Dateien.
import type { Rom } from './import';
import type { System } from './emulator';

export interface Spiel {
  id: string; titel: string; endung: string; system: System; groesse: number;
  zuletzt: number; // importiert oder gespielt, für die Reihenfolge
  gespielt?: number;
  bild?: string; // Cover als data-URL
  eigenesBild?: boolean; // selbst gewählt: wird nie automatisch ersetzt
}

let db: Promise<IDBDatabase> | undefined;
const oeffnen = () => (db ??= new Promise((ok, fehler) => {
  const q = indexedDB.open('taschenkonsole', 1);
  q.onupgradeneeded = () => {
    q.result.createObjectStore('spiele', { keyPath: 'id' });
    q.result.createObjectStore('daten');
  };
  q.onsuccess = () => ok(q.result);
  q.onerror = () => { db = undefined; fehler(q.error); };
}));

/** Führt eine Transaktion aus und wartet, bis sie wirklich gespeichert ist. */
async function tx<T>(modus: IDBTransactionMode, f: (spiele: IDBObjectStore, daten: IDBObjectStore) => IDBRequest<T> | void): Promise<T> {
  const t = (await oeffnen()).transaction(['spiele', 'daten'], modus);
  return new Promise((ok, fehler) => {
    const r = f(t.objectStore('spiele'), t.objectStore('daten'));
    t.oncomplete = () => ok(r?.result as T);
    t.onerror = t.onabort = () => fehler(t.error);
  });
}

export const liste = async () =>
  (await tx<Spiel[]>('readonly', (s) => s.getAll())).sort((a, b) => b.zuletzt - a.zuletzt || a.titel.localeCompare(b.titel));
export const romDaten = (id: string) => tx<ArrayBuffer | undefined>('readonly', (_, d) => d.get(id));
export const spielMitId = (id: string) => tx<Spiel | undefined>('readonly', (s) => s.get(id));
/** Ändert einzelne Angaben am aktuellen Stand (alles in einer Transaktion, damit nichts überschrieben wird). */
export const aendern = (id: string, neu: Partial<Spiel>) => tx('readwrite', (s) => {
  const q = s.get(id);
  q.onsuccess = () => { if (q.result) s.put({ ...q.result, ...neu }); };
});
export const loeschen = (id: string) => tx('readwrite', (s, d) => { s.delete(id); d.delete(id); });

/** Die Kennung kommt aus dem Inhalt: Dieselbe Datei wird nicht doppelt gespeichert und findet ihren Spielstand wieder. */
export async function hinzufuegen(rom: Rom): Promise<boolean> {
  const daten = rom.daten.slice().buffer as ArrayBuffer;
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', daten));
  const id = [...hash.slice(0, 8)].map((b) => b.toString(16).padStart(2, '0')).join('');
  if (await spielMitId(id)) return false;
  const { titel, endung, system } = rom;
  await tx('readwrite', (s, d) => {
    s.put({ id, titel, endung, system, groesse: daten.byteLength, zuletzt: Date.now() });
    d.put(daten, id);
  });
  return true;
}
