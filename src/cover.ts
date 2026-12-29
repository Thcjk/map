// Sucht das echte Verpackungsbild in der freien Sammlung "libretro-thumbnails" auf GitHub.
// Die Namenslisten liegen in public/cover; übertragen wird nur der Abruf des gefundenen Bildes.
const ARCHIV: Record<string, string> = { gb: 'Nintendo_-_Game_Boy', gbc: 'Nintendo_-_Game_Boy_Color', gba: 'Nintendo_-_Game_Boy_Advance' };
const listen = new Map<string, Promise<string[]>>();

/** Name ohne Zusätze wie (U), [!] oder (Rev 1). */
export const kurz = (titel: string) => titel.replace(/\s*[([][^)\]]*[)\]]/g, '').replace(/_/g, ' ').replace(/\s+/g, ' ').trim() || titel;

/** Schöner Titel für die Anzeige: "Legend of Zelda, The - The Minish Cap" → "The Legend of Zelda: The Minish Cap" */
export const anzeige = (titel: string) => kurz(titel).replace(/^(.+?), (The|A|An)(?= - |$)/i, '$2 $1').replace(/ - /, ': ');

const woerter = (s: string) =>
  kurz(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/['’.]/g, '')
    .split(/[^a-z0-9]+/).filter((x) => x && !['the', 'and', 'version', 'of', 'a'].includes(x));

const REGION: [RegExp, RegExp][] = [
  [/\((u|usa|us)\b/i, /usa/i], [/\((e|eu|europe)\b/i, /europe/i], [/\((g|de|germany)\b/i, /germany/i], [/\((f|fr|france)\b/i, /france/i], [/\((j|japan)\b/i, /japan/i],
];

/** Bewertet alle Namen; 1 = gleicher Titel. Zahlen müssen übereinstimmen (Teil 2 ist nicht Teil 3). */
export function finde(titel: string, namen: string[]): { name: string; wert: number }[] {
  const suche = new Set(woerter(titel));
  const zahlen = (m: Iterable<string>) => [...m].filter((x) => /^\d+$|^[ivx]+$/.test(x)).sort().join();
  const region = REGION.find(([r]) => r.test(titel))?.[1];
  const treffer = [];
  for (const name of namen) {
    const w = new Set(woerter(name));
    let gleich = 0;
    for (const x of suche) if (w.has(x)) gleich++;
    if (!gleich) continue;
    let wert = (2 * gleich) / (suche.size + w.size);
    if (zahlen(suche) !== zahlen(w)) wert -= 0.3;
    // Feinabstufung unter gleichen Titeln: passende Region, sonst USA/Europa; keine Betas und Hacks
    const bonus = (region?.test(name) ? 0.03 : 0) + (/usa|europe|world/i.test(name) ? 0.01 : 0)
      - (/beta|proto|hack|demo|pirate|sample/i.test(name) ? 0.04 : 0) - (/rev \d/i.test(name) ? 0.002 : 0);
    treffer.push({ name, wert: wert + bonus });
  }
  return treffer.sort((a, b) => b.wert - a.wert);
}

const lade = (art: string) => {
  if (!listen.has(art)) listen.set(art, fetch(`cover/${art}.txt`).then((r) => {
    if (!r.ok) throw new Error('Namensliste nicht erreichbar');
    return r.text();
  }).then((t) => t.split('\n').filter(Boolean)).catch((e) => { listen.delete(art); throw e; }));
  return listen.get(art)!;
};

/** Beste Vorschläge mit Bildadresse. GB und GBC liegen getrennt, viele Spiele aber in beiden: beide durchsuchen. */
export async function coverVorschlaege(titel: string, endung: string, anzahl: number) {
  const arten = endung === 'gba' ? ['gba'] : endung === 'gbc' ? ['gbc', 'gb'] : ['gb', 'gbc'];
  const alle = (await Promise.all(arten.map(async (art, i) => finde(titel, await lade(art)).slice(0, anzahl)
    .map((t) => ({ ...t, wert: t.wert - i * 0.005, url: `https://raw.githubusercontent.com/libretro-thumbnails/${ARCHIV[art]}/master/Named_Boxarts/${encodeURIComponent(t.name)}.png` }))))).flat();
  return alle.sort((a, b) => b.wert - a.wert).slice(0, anzahl);
}
