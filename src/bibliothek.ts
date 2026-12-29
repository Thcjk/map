// Oberfläche der Bibliothek: importieren, spielen, Cover, umbenennen, löschen.
import { leseDatei } from './import';
import { aendern, hinzufuegen, liste, loeschen, romDaten, spielMitId, type Spiel } from './speicher';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

/** Texte immer über textContent setzen: So können Dateinamen kein HTML einschleusen. */
function el(art: string, klasse: string, ...inhalt: (Node | string)[]) {
  const e = document.createElement(art);
  e.className = klasse;
  e.append(...inhalt);
  return e;
}

/** Zeichnet ein Bild auf höchstens `max` Pixel Kantenlänge; so bleibt der Speicher klein. */
async function zeichne(blob: Blob, max: number) {
  const url = URL.createObjectURL(blob);
  try {
    const bild = new Image();
    bild.src = url;
    await bild.decode();
    const f = Math.min(1, max / Math.max(bild.naturalWidth, bild.naturalHeight));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(bild.naturalWidth * f));
    c.height = Math.max(1, Math.round(bild.naturalHeight * f));
    c.getContext('2d')!.drawImage(bild, 0, 0, c.width, c.height);
    return c;
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Nimmt das Spielbild als Cover. Eigene Bilder bleiben, einfarbige Bilder (z. B. Überblendung) zählen nicht. */
export async function autoCover(id: string, png: Blob | null, ersetzen: boolean) {
  try {
    const spiel = id && png ? await spielMitId(id) : undefined;
    if (!spiel || spiel.eigenesBild || (spiel.bild && !ersetzen)) return;
    const c = await zeichne(png!, 240);
    const px = new Uint32Array(c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data.buffer);
    if (px.every((p) => p === px[0])) return;
    await aendern(id, { bild: c.toDataURL('image/png') });
  } catch (e) {
    console.warn('Cover nicht gespeichert', e); // ein fehlendes Cover darf das Spiel nie stören
  }
}

function wann(t?: number) {
  if (!t) return 'neu';
  const tage = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(t).setHours(0, 0, 0, 0)) / 864e5);
  return tage <= 0 ? 'heute' : tage === 1 ? 'gestern' : new Date(t).toLocaleDateString('de-CH');
}

export function bibliothek(spielen: (datei: File, id: string) => void) {
  const info = $('info');
  const dialog = $<HTMLDialogElement>('aktionen');
  let gewaehlt: Spiel;

  const fehler = (e: unknown) => {
    info.textContent = (e as Error)?.name === 'QuotaExceededError' ? 'Der Speicher ist voll.' : (e as Error)?.message || 'Das hat nicht geklappt.';
  };
  const zeigen = async () => {
    const spiele = await liste();
    $('leer').hidden = spiele.length > 0;
    $('liste').replaceChildren(...spiele.map(karte));
  };

  function karte(s: Spiel) {
    const cover = el('div', 'cover');
    cover.dataset.art = s.system;
    if (s.bild) {
      const bild = new Image();
      bild.src = s.bild;
      bild.alt = '';
      if (!s.eigenesBild) bild.className = 'auto';
      cover.append(bild);
    } else cover.append(el('div', 'modul', s.titel));

    const start = el('button', 'start', cover, el('div', 'titel', s.titel), el('small', '', `${s.endung.toUpperCase()} · ${wann(s.gespielt)}`));
    start.setAttribute('aria-label', `${s.titel} spielen`);
    start.onclick = () => starten(s).catch(fehler);
    const mehr = el('button', 'mehr', el('span', '', '⋯'));
    mehr.setAttribute('aria-label', `${s.titel}: Bild, Name, löschen`);
    mehr.onclick = () => {
      gewaehlt = s;
      $('aktionen-titel').textContent = s.titel;
      dialog.querySelector<HTMLElement>('[data-aktion="bild-weg"]')!.hidden = !s.eigenesBild;
      dialog.showModal();
    };
    return el('li', '', start, mehr);
  }

  async function starten(s: Spiel) {
    const daten = await romDaten(s.id);
    if (!daten) throw new Error('Die Spieldatei fehlt. Bitte neu importieren.');
    await aendern(s.id, { zuletzt: Date.now(), gespielt: Date.now() });
    // Dateiname = Kennung: Der Spielstand hängt daran und überlebt das Umbenennen.
    spielen(new File([daten], `${s.id}.${s.endung}`), s.id);
  }

  const aktionen: Record<string, () => unknown> = {
    bild: () => $('bilddatei').click(),
    'bild-weg': () => aendern(gewaehlt.id, { bild: undefined, eigenesBild: false }),
    name: async () => {
      const neu = prompt('Neuer Name', gewaehlt.titel)?.trim();
      if (neu) await aendern(gewaehlt.id, { titel: neu });
    },
    loeschen: async () => {
      if (confirm(`«${gewaehlt.titel}» löschen? Der Spielstand bleibt und ist nach einem neuen Import wieder da.`)) await loeschen(gewaehlt.id);
    },
  };
  dialog.addEventListener('click', async (e) => {
    const ziel = e.target as HTMLElement;
    const aktion = ziel.dataset.aktion;
    if (!aktion && ziel !== dialog) return;
    if (ziel === dialog && e.clientY > dialog.getBoundingClientRect().top) return; // Rand des Blatts, nicht daneben
    dialog.close();
    try {
      await aktionen[aktion ?? '']?.();
      await zeigen();
    } catch (x) { fehler(x); }
  });

  $<HTMLInputElement>('bilddatei').addEventListener('change', async (e) => {
    const feld = e.target as HTMLInputElement;
    const datei = feld.files?.[0];
    if (!datei) return;
    try {
      const c = await zeichne(datei, 512).catch(() => { throw new Error('Dieses Bild lässt sich nicht öffnen.'); });
      await aendern(gewaehlt.id, { bild: c.toDataURL('image/jpeg', 0.85), eigenesBild: true });
      info.textContent = '';
      await zeigen();
    } catch (x) { fehler(x); }
    feld.value = '';
  });

  $<HTMLInputElement>('datei').addEventListener('change', async (ereignis) => {
    const feld = ereignis.target as HTMLInputElement;
    const dateien = [...(feld.files ?? [])];
    if (!dateien.length) return;
    info.textContent = 'Importiert …';
    const meldungen: string[] = [];
    let neu = 0, doppelt = 0;
    for (const d of dateien) {
      try {
        for (const rom of leseDatei(d.name, new Uint8Array(await d.arrayBuffer()))) (await hinzufuegen(rom)) ? neu++ : doppelt++;
      } catch (e) {
        fehler(e);
        meldungen.push(info.textContent!);
      }
    }
    feld.value = ''; // sonst löst dieselbe Datei kein zweites Mal aus
    if (neu) meldungen.unshift(neu === 1 ? '1 Spiel importiert.' : `${neu} Spiele importiert.`);
    if (doppelt) meldungen.push(doppelt === 1 ? '1 Spiel war schon da.' : `${doppelt} Spiele waren schon da.`);
    info.textContent = meldungen.join(' ');
    void navigator.storage?.persist?.(); // bittet den Browser, die Daten nicht aufzuräumen
    await zeigen().catch(fehler);
  });
  zeigen().catch(fehler);
}
