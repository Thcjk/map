// Datenbank im Browser (IndexedDB, bleibt auf dem Gerät).
// spiele = Name, Cover usw. · daten = ROM-Dateien · staende = Spielstände.
import type { Rom } from './import';
import type { System } from './masse';

export interface Spiel {
  id: string; titel: string; endung: string; system: System; groesse: number;
  zuletzt: number; // importiert oder gespielt, für die Reihenfolge
  gespielt?: number;
  bild?: string; // Cover als data-URL
  eigenesBild?: boolean; // selbst gewählt oder echtes Cover: nicht durch Spielbilder ersetzen
  gesucht?: boolean; // nach echtem Cover wurde schon gesucht
}
/** Platz: "sram" = Speicher des Moduls, "auto" = letzter Moment, "1" bis "3" = eigene Plätze */
export type Platz = 'sram' | 'auto' | '1' | '2' | '3';
export interface Stand { schluessel: string; daten: ArrayBuffer; zeit: number; bild?: string }

type Lade = 'spiele' | 'daten' | 'staende';
let db: Promise<IDBDatabase> | undefined;
const oeffnen = () => (db ??= new Promise((ok, fehler) => {
  const q = indexedDB.open('taschenkonsole', 2);
  q.onupgradeneeded = () => {
    const da = q.result.objectStoreNames;
    if (!da.contains('spiele')) q.result.createObjectStore('spiele', { keyPath: 'id' });
    if (!da.contains('daten')) q.result.createObjectStore('daten');
    if (!da.contains('staende')) q.result.createObjectStore('staende', { keyPath: 'schluessel' });
  };
  q.onsuccess = () => {
    q.result.onversionchange = () => { q.result.close(); db = undefined; };
    q.result.onclose = () => { db = undefined; };
    ok(q.result);
  };
  q.onerror = () => { db = undefined; fehler(q.error); };
}));

/** Führt eine Transaktion aus und wartet, bis sie wirklich gespeichert ist. */
async function tx<T>(laden: Lade[], modus: IDBTransactionMode, f: (...s: IDBObjectStore[]) => IDBRequest<T> | void): Promise<T> {
  const t = (await oeffnen()).transaction(laden, modus);
  return new Promise((ok, fehler) => {
    const r = f(...laden.map((l) => t.objectStore(l)));
    t.oncomplete = () => ok(r?.result as T);
    t.onerror = t.onabort = () => fehler(t.error);
  });
}

export const liste = async () =>
  (await tx<Spiel[]>(['spiele'], 'readonly', (s) => s.getAll())).sort((a, b) => b.zuletzt - a.zuletzt || a.titel.localeCompare(b.titel));
export const spielMitId = (id: string) => tx<Spiel | undefined>(['spiele'], 'readonly', (s) => s.get(id));
export const romDaten = (id: string) => tx<ArrayBuffer | undefined>(['daten'], 'readonly', (d) => d.get(id));
/** Ändert einzelne Angaben am aktuellen Stand (eine Transaktion, damit nichts überschrieben wird). */
export const aendern = (id: string, neu: Partial<Spiel>) => tx(['spiele'], 'readwrite', (s) => {
  const q = s.get(id);
  q.onsuccess = () => { if (q.result) s.put({ ...q.result, ...neu }); };
});
/** Löscht das Spiel; die Spielstände bleiben absichtlich. */
export const loeschen = (id: string) => tx(['spiele', 'daten'], 'readwrite', (s, d) => { s.delete(id); d.delete(id); });

/** Die Kennung kommt aus dem Inhalt: Dieselbe Datei wird nicht doppelt gespeichert und findet ihren Spielstand wieder. */
export async function hinzufuegen(rom: Rom): Promise<boolean> {
  const daten = rom.daten.slice().buffer as ArrayBuffer;
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', daten));
  const id = [...hash.slice(0, 8)].map((b) => b.toString(16).padStart(2, '0')).join('');
  if (await spielMitId(id)) return false;
  const { titel, endung, system } = rom;
  await tx(['spiele', 'daten'], 'readwrite', (s, d) => {
    s.put({ id, titel, endung, system, groesse: daten.byteLength, zuletzt: Date.now() });
    d.put(daten, id);
  });
  return true;
}

export const stand = (id: string, platz: Platz) => tx<Stand | undefined>(['staende'], 'readonly', (s) => s.get(`${id}/${platz}`));
export const standSpeichern = (id: string, platz: Platz, daten: Uint8Array, bild?: string) =>
  tx(['staende'], 'readwrite', (s) => { s.put({ schluessel: `${id}/${platz}`, daten: daten.slice().buffer as ArrayBuffer, zeit: Date.now(), bild }); });
export const alleStaende = () => tx<Stand[]>(['staende'], 'readonly', (s) => s.getAll());
export const staendeEinsetzen = (neu: Stand[]) => tx(['staende'], 'readwrite', (s) => { for (const x of neu) s.put(x); });
