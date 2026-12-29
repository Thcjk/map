// Alle Spielstände als eine ZIP-Datei sichern und wieder einlesen (ohne die Spiele selbst).
import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate';
import type { Stand } from './speicher';

export function packe(staende: Stand[]): Uint8Array {
  const dateien: Record<string, Uint8Array> = {
    'info.json': strToU8(JSON.stringify({ app: 'taschenkonsole', version: 1, staende: staende.map(({ schluessel, zeit, bild }) => ({ schluessel, zeit, bild })) })),
  };
  for (const s of staende) dateien[`staende/${s.schluessel}`] = new Uint8Array(s.daten);
  return zipSync(dateien);
}

export function entpacke(zip: Uint8Array): Stand[] {
  try {
    const d = unzipSync(zip);
    const info = JSON.parse(strFromU8(d['info.json']));
    if (info.app !== 'taschenkonsole') throw 0;
    return (info.staende as Stand[])
      .filter((s) => /^[0-9a-f]{16}\/(sram|auto|[123])$/.test(s.schluessel) && d[`staende/${s.schluessel}`])
      .map((s) => ({
        schluessel: s.schluessel, zeit: Number(s.zeit) || 0, daten: d[`staende/${s.schluessel}`].slice().buffer as ArrayBuffer,
        ...(typeof s.bild === 'string' && s.bild.startsWith('data:image/') ? { bild: s.bild } : {}),
      }));
  } catch {
    throw new Error('Das ist keine Sicherung aus dieser App.');
  }
}
