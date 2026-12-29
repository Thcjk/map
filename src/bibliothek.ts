// Bibliothek: importieren, spielen, Cover, umbenennen, löschen, Spielstände sichern.
import { el, zeichne } from './bild';
import { anzeige, coverVorschlaege, kurz } from './cover';
import { leseDatei } from './import';
import { entpacke, packe } from './sicherung';
import { aendern, alleStaende, hinzufuegen, liste, loeschen, staendeEinsetzen, stand, type Spiel } from './speicher';
import { symbol } from './symbole';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

function wann(t?: number) {
  if (!t) return 'neu';
  const tage = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(t).setHours(0, 0, 0, 0)) / 864e5);
  return tage <= 0 ? 'heute gespielt' : tage === 1 ? 'gestern gespielt' : new Date(t).toLocaleDateString('de-CH');
}

/** Lädt ein Cover, verkleinert es und speichert es beim Spiel. */
async function setzeCover(id: string, quelle: Blob | string) {
  if (typeof quelle === 'string') {
    const r = await fetch(quelle);
    if (!r.ok) throw new Error('Das Cover ist gerade nicht erreichbar.');
    quelle = await r.blob();
  }
  const c = await zeichne(quelle, 512).catch(() => { throw new Error('Dieses Bild lässt sich nicht öffnen.'); });
  await aendern(id, { bild: c.toDataURL('image/jpeg', 0.85), eigenesBild: true, gesucht: true });
}

export function bibliothek(spielen: (s: Spiel, fortsetzen: boolean) => Promise<void>) {
  const info = $('info');
  const dialog = $<HTMLDialogElement>('aktionen'), coverDialog = $<HTMLDialogElement>('coversuche');
  let gewaehlt: Spiel;
  let sucht = false;

  const fehlertext = (e: unknown) =>
    (e as Error)?.name === 'QuotaExceededError' ? 'Der Speicher ist voll.' : (e as Error)?.message || 'Das hat nicht geklappt.';
  const fehler = (e: unknown) => { info.textContent = fehlertext(e); };

  let filter = 'alle';
  const zeigen = async () => {
    const spiele = await liste();
    const auto = spiele[0] && (await stand(spiele[0].id, 'auto'));
    $('leer').hidden = spiele.length > 0;
    $('sichern').hidden = false;
    $('zuletzt').replaceChildren(...(spiele[0] ? [held(spiele[0], auto?.bild)] : []));
    $('alle').hidden = !spiele.length;
    // Umschalter nur zeigen, wenn es Spiele für beide Geräte gibt
    const gemischt = new Set(spiele.map((s) => s.system)).size > 1;
    if (!gemischt) filter = 'alle';
    $('filter').hidden = !gemischt;
    for (const k of $('filter').children) k.setAttribute('aria-pressed', String((k as HTMLElement).dataset.filter === filter));
    const sichtbar = spiele.filter((s) => filter === 'alle' || s.system === filter);
    $('anzahl').textContent = String(sichtbar.length);
    $('liste').replaceChildren(...sichtbar.map(karte));
  };
  $('filter').onclick = (e) => {
    const f = (e.target as HTMLElement).dataset.filter;
    if (f) { filter = f; void zeigen(); }
  };

  const foto = (src: string, klasse = '') => Object.assign(new Image(), { src, alt: '', className: klasse });
  const los = (s: Spiel) => () => { spielen(s, true).catch(fehler); };

  /** Grosser Bildschirm oben: zuletzt gespieltes Spiel, genau dort, wo du aufgehört hast */
  function held(s: Spiel, moment?: string) {
    const schirm = el('div', 'schirm');
    schirm.dataset.art = s.system;
    if (moment) schirm.append(foto(moment, 'pixel'));
    else if (s.bild) schirm.append(foto(s.bild, 'unscharf'), foto(s.bild, s.eigenesBild ? '' : 'pixel'));
    else schirm.append(el('span', '', anzeige(s.titel)));
    const play = el('i', 'play');
    play.innerHTML = symbol('start', 22);
    const k = el('button', 'held', el('div', 'streifen', el('span', '', s.gespielt ? 'Weiterspielen' : 'Neu dabei')), schirm,
      el('div', 'held-text', el('strong', '', anzeige(s.titel)), el('span', '', `${s.endung.toUpperCase()} · ${wann(s.gespielt)}`)), play);
    k.setAttribute('aria-label', `${anzeige(s.titel)} ${s.gespielt ? 'weiterspielen' : 'spielen'}`);
    k.onclick = los(s);
    return k;
  }
  /** Ein Spiel als Steckmodul: Griffrillen oben, das Cover ist der Aufkleber */
  function karte(s: Spiel) {
    const aufkleber = el('div', 'aufkleber', s.bild ? foto(s.bild, s.eigenesBild ? '' : 'pixel') : el('span', '', anzeige(s.titel)));
    const modul = el('div', 'modul', aufkleber);
    modul.dataset.art = s.endung;
    const start = el('button', 'start', modul, el('div', 'titel', anzeige(s.titel)));
    start.setAttribute('aria-label', `${anzeige(s.titel)} spielen`);
    start.onclick = los(s);
    const mehr = el('button', 'mehr');
    mehr.innerHTML = symbol('mehr', 15);
    mehr.setAttribute('aria-label', `${anzeige(s.titel)}: Optionen`);
    mehr.onclick = () => { gewaehlt = s; $('aktionen-titel').textContent = anzeige(s.titel); dialog.showModal(); };
    return el('li', '', start, el('div', 'fuss', el('small', '', s.endung.toUpperCase()), mehr));
  }

  /** Sucht für alle Spiele ohne echtes Cover einmal automatisch. Ohne Netz: beim nächsten Öffnen wieder. */
  async function coverSuchen() {
    if (sucht || !navigator.onLine) return;
    sucht = true;
    try {
      for (const s of await liste()) {
        if (s.eigenesBild || s.gesucht) continue;
        const [bestes] = await coverVorschlaege(s.titel, s.endung, 1);
        if (bestes && bestes.wert > 0.85) await setzeCover(s.id, bestes.url);
        else await aendern(s.id, { gesucht: true });
        await zeigen();
      }
    } catch (e) { console.warn('Cover-Suche abgebrochen', e); }
    sucht = false;
  }

  let anfrage = 0;
  async function vorschlaege() {
    const nr = ++anfrage;
    const feld = $('treffer');
    feld.textContent = 'Sucht …';
    try {
      const l = await coverVorschlaege($<HTMLInputElement>('covername').value, gewaehlt.endung, 6);
      if (nr !== anfrage) return;
      feld.replaceChildren(...l.map((v) => {
        const bild = new Image();
        bild.src = v.url;
        bild.alt = '';
        const k = el('button', '', bild, el('small', '', v.name.replace(/_/g, '&')));
        k.onclick = async () => {
          feld.textContent = 'Lädt …';
          try { await setzeCover(gewaehlt.id, v.url); coverDialog.close(); await zeigen(); } catch (e) { feld.textContent = fehlertext(e); }
        };
        return k;
      }));
      if (!l.length) feld.textContent = 'Nichts gefunden. Versuche einen kürzeren Namen.';
    } catch { feld.textContent = 'Keine Verbindung zur Cover-Sammlung.'; }
  }

  const aktionen: Record<string, () => unknown> = {
    neu: () => { if (confirm('Beim Startbildschirm beginnen? Der Speicher im Spiel bleibt, der letzte Moment wird ersetzt.')) return spielen(gewaehlt, false); },
    cover: () => { $<HTMLInputElement>('covername').value = kurz(gewaehlt.titel); coverDialog.showModal(); void vorschlaege(); },
    bild: () => $('bilddatei').click(),
    name: async () => {
      const neu = prompt('Neuer Name', anzeige(gewaehlt.titel))?.trim();
      if (neu) await aendern(gewaehlt.id, { titel: neu });
    },
    loeschen: async () => {
      if (confirm(`«${anzeige(gewaehlt.titel)}» löschen? Der Spielstand bleibt und ist nach einem neuen Import wieder da.`)) await loeschen(gewaehlt.id);
    },
  };
  for (const d of [dialog, coverDialog]) d.addEventListener('click', async (e) => {
    const ziel = e.target as HTMLElement;
    const aktion = ziel.closest<HTMLElement>('[data-aktion]')?.dataset.aktion;
    const daneben = ziel === d && e.clientY < d.getBoundingClientRect().top;
    if (!aktion && !daneben) return;
    d.close();
    try { if (aktion && aktionen[aktion]) { await aktionen[aktion](); await zeigen(); } } catch (x) { fehler(x); }
  });
  $('coverform').addEventListener('submit', (e) => { e.preventDefault(); $('covername').blur(); void vorschlaege(); });

  /** Hilft bei allen Dateifeldern: Fehler anzeigen und Feld leeren, damit dieselbe Datei nochmals geht. */
  const beiDatei = (id: string, f: (dateien: File[]) => Promise<void>) => $<HTMLInputElement>(id).addEventListener('change', async (e) => {
    const feld = e.target as HTMLInputElement;
    const dateien = [...(feld.files ?? [])];
    if (dateien.length) await f(dateien).catch(fehler);
    feld.value = '';
  });

  beiDatei('bilddatei', async ([d]) => { await setzeCover(gewaehlt.id, d); info.textContent = ''; await zeigen(); });

  beiDatei('datei', async (dateien) => {
    info.textContent = 'Importiert …';
    const meldungen: string[] = [];
    let neu = 0, doppelt = 0;
    for (const d of dateien) {
      try {
        for (const rom of leseDatei(d.name, new Uint8Array(await d.arrayBuffer()))) (await hinzufuegen(rom)) ? neu++ : doppelt++;
      } catch (e) { meldungen.push(fehlertext(e)); }
    }
    if (neu) meldungen.unshift(neu === 1 ? '1 Spiel importiert.' : `${neu} Spiele importiert.`);
    if (doppelt) meldungen.push(doppelt === 1 ? '1 Spiel war schon da.' : `${doppelt} Spiele waren schon da.`);
    info.textContent = meldungen.join(' ');
    void navigator.storage?.persist?.(); // bittet den Browser, die Daten nicht aufzuräumen
    await zeigen();
    void coverSuchen();
  });

  $('export').onclick = async () => {
    try {
      const staende = await alleStaende();
      if (!staende.length) { info.textContent = 'Es gibt noch keine Spielstände.'; return; }
      const datei = new File([packe(staende).slice()], `spielstaende-${new Date().toISOString().slice(0, 10)}.zip`, { type: 'application/zip' });
      if (navigator.canShare?.({ files: [datei] }) && navigator.maxTouchPoints) await navigator.share({ files: [datei] }); // iPhone: «In Dateien sichern»
      else {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(datei);
        a.download = datei.name;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 60_000);
      }
    } catch (e) { if ((e as Error).name !== 'AbortError') fehler(e); }
  };
  beiDatei('import-staende', async ([d]) => {
    const staende = entpacke(new Uint8Array(await d.arrayBuffer()));
    if (!confirm(`${staende.length} Spielstände einlesen? Vorhandene am gleichen Platz werden ersetzt.`)) return;
    await staendeEinsetzen(staende);
    info.textContent = `${staende.length} Spielstände wiederhergestellt.`;
  });

  zeigen().then(coverSuchen).catch(fehler);
}
