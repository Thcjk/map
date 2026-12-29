// Laufendes Spiel: starten, automatisch sichern, Menü.
import * as emu from './emulator';
import { el, zeichne } from './bild';
import { zeichneGeraet } from './geraet';
import { aendern, romDaten, spielMitId, stand, standSpeichern, type Platz, type Spiel } from './speicher';
import { anzeige } from './cover';
import { symbol } from './symbole';
import type { TastenZustand } from './tasten';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const meldung = $('meldung');
const menue = $<HTMLDialogElement>('menue');
let spiel: Spiel | null = null;
let letztesSram: Uint8Array | null = null;
let bereit = false; // erst sichern, wenn das Spiel wirklich läuft
let schnell = false;
let letztesBild: string | undefined; // kleines Bild des letzten Moments, für die Bibliothek
let hinweisBis = 0;

const tonAn = () => localStorage.getItem('ton') !== 'aus';
const sage = (text: string) => { meldung.textContent = text; hinweisBis = Date.now() + 1800; };
const gleich = (a: Uint8Array, b: Uint8Array | null) => !!b && a.length === b.length && a.every((x, i) => x === b[i]);

async function sichereSram() {
  const s = spiel && bereit ? emu.leseSram() : null;
  if (!s || gleich(s, letztesSram)) return;
  const kopie = s.slice();
  await standSpeichern(spiel!.id, 'sram', kopie);
  letztesSram = kopie; // erst nach Erfolg merken, sonst ginge ein fehlgeschlagener Versuch vergessen
}
async function sichereAuto() {
  const z = spiel && bereit ? emu.leseZustand() : null;
  if (z) await standSpeichern(spiel!.id, 'auto', z, letztesBild);
}
const sichereAlles = () => Promise.all([sichereSram(), sichereAuto()]).catch((e) => {
  sage(e?.name === 'QuotaExceededError' ? 'Speicher voll: Spielstand nicht gesichert!' : 'Spielstand konnte nicht gesichert werden!');
});

/** Nimmt das Spielbild als Cover, solange kein echtes oder eigenes Bild da ist. Einfarbige Bilder zählen nicht. */
async function spielbildAlsCover(png: Blob | null, ersetzen: boolean) {
  try {
    const s = spiel && png ? await spielMitId(spiel.id) : undefined;
    if (!s || s.eigenesBild || (s.bild && !ersetzen)) return;
    const c = await zeichne(png!, 240);
    const px = new Uint32Array(c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data.buffer);
    if (!px.every((p) => p === px[0])) await aendern(s.id, { bild: c.toDataURL('image/png') });
  } catch (e) {
    console.warn('Cover nicht gespeichert', e); // ein fehlendes Cover darf das Spiel nie stören
  }
}

export async function spielen(s: Spiel, fortsetzen: boolean) {
  const [daten, sram, auto] = await Promise.all([romDaten(s.id), stand(s.id, 'sram'), stand(s.id, 'auto')]);
  if (!daten) throw new Error('Die Spieldatei fehlt. Bitte neu importieren.');
  // Safari: Ton auch dann abspielen, wenn der Stummschalter am iPhone an ist.
  const nav = navigator as Navigator & { audioSession?: { type: string } };
  if (nav.audioSession) nav.audioSession.type = 'playback';
  await aendern(s.id, { zuletzt: Date.now(), gespielt: Date.now() });
  spiel = s;
  $('bibliothek').hidden = true;
  $('geraet').classList.add('an');
  zeichneGeraet(s.system);
  meldung.textContent = 'Lädt …';
  try {
    // Dateiname = Kennung: Der Spielstand hängt daran und überlebt das Umbenennen.
    await emu.starte(new File([daten], `${s.id}.${s.endung}`), s.system, sram ? new Uint8Array(sram.daten) : null, tonAn());
  } catch (e) {
    meldung.textContent = `Fehler: ${(e as Error).message}`;
    return;
  }
  letztesBild = auto?.bild;
  letztesSram = sram ? new Uint8Array(sram.daten) : null;
  meldung.textContent = '';
  setTimeout(() => {
    if (auto && fortsetzen) { emu.ladeZustand(new Uint8Array(auto.daten)); sage('Fortgesetzt'); }
    setTimeout(() => { bereit = true; }, 1500);
  }, 150);
  setInterval(() => { if (!menue.open && !document.hidden) sichereSram().catch(() => {}); }, 5000);
  setInterval(() => { if (!menue.open && !document.hidden) void sichereAlles(); }, 30_000);
  setTimeout(async () => spielbildAlsCover(await emu.spielbild(), false), 15_000);
  setInterval(() => {
    if (Date.now() > hinweisBis) meldung.textContent = emu.tonZustand() === 'running' || menue.open ? '' : 'Tippe irgendwo für Ton';
  }, 500);
}

async function zurBibliothek() {
  meldung.textContent = 'Speichert …';
  hinweisBis = Infinity;
  await sichereAlles();
  location.reload(); // EmulatorJS kann pro Seitenaufruf nur ein Spiel
}

export function menueEinrichten(tasten: TastenZustand) {
  let bild: Blob | null = null;

  const plaetze = async () => {
    const id = spiel!.id;
    const zeilen = await Promise.all((['1', '2', '3'] as Platz[]).map(async (p) => {
      const s = await stand(id, p);
      const speichern = async () => {
        if (s && !confirm(`Platz ${p} überschreiben?`)) return;
        const z = emu.leseZustand();
        try {
          if (!z) throw new Error('Zustand nicht lesbar');
          await standSpeichern(id, p, z, letztesBild);
          $('menue-info').textContent = `Auf Platz ${p} gespeichert`;
        } catch { $('menue-info').textContent = 'Speichern hat nicht geklappt.'; }
        await plaetze();
      };
      const knopf = (text: string, klasse: string, f: () => void) => { const k = el('button', klasse, text); k.onclick = f; return k; };
      if (!s) { // leerer Platz: die ganze Karte ist der Speichern-Knopf
        const k = knopf('Speichern', 'leer', speichern);
        k.insertAdjacentHTML('afterbegin', symbol('plus', 18));
        k.setAttribute('aria-label', `Auf Platz ${p} speichern`);
        return el('div', 'platz', el('b', '', p), k);
      }
      const vorschau = el('div', 'vorschau');
      if (s.bild) { const i = new Image(); i.src = s.bild; i.alt = ''; vorschau.append(i); }
      const laden = knopf('Laden', 'rot', () => {
        menue.close(); // startet das Spiel wieder
        emu.ladeZustand(new Uint8Array(s.daten));
        sage(`Platz ${p} geladen`);
      });
      const wann = new Date(s.zeit).toLocaleString('de-CH', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' });
      return el('div', 'platz', vorschau, el('small', '', `${p} · ${wann.replace(',', '')}`), laden, knopf('Ersetzen', 'ersetzen', speichern));
    }));
    $('plaetze').replaceChildren(...zeilen);
  };
  const schalter = () => {
    $('m-schnell').setAttribute('aria-pressed', String(schnell));
    $('m-ton').setAttribute('aria-pressed', String(tonAn()));
  };

  $('aus').onclick = async () => {
    if (!spiel) return;
    if (!bereit) { if (meldung.textContent?.startsWith('Fehler')) location.reload(); return; }
    tasten.allesLos();
    bild = await emu.spielbild(); // geht nur, solange das Spiel läuft
    emu.pause();
    if (bild) letztesBild = (await zeichne(bild, 240).catch(() => null))?.toDataURL('image/png') ?? letztesBild;
    $('menue-titel').textContent = anzeige(spiel.titel);
    $('menue-info').textContent = '';
    schalter();
    await plaetze();
    menue.showModal();
    void sichereAlles();
  };
  menue.addEventListener('close', () => emu.weiter());
  menue.addEventListener('click', (e) => { if (e.target === menue && e.clientY < menue.getBoundingClientRect().top) menue.close(); });
  $('m-weiter').onclick = () => menue.close();
  $('m-schnell').onclick = () => { schnell = !schnell; emu.schnell(schnell); schalter(); };
  $('m-ton').onclick = () => { localStorage.setItem('ton', tonAn() ? 'aus' : 'an'); emu.lautstaerke(tonAn()); schalter(); };
  $('m-neu').onclick = () => { if (confirm('Spiel neu starten? Nicht Gespeichertes geht verloren.')) { menue.close(); emu.neustart(); } };
  $('m-bibliothek').onclick = async () => { await spielbildAlsCover(bild, true); await zurBibliothek(); };

  // App-Wechsel: zuerst sichern, dann anhalten. Beim Zurückkommen weiter, ausser das Menü ist offen.
  const weg = () => { void sichereAlles(); emu.pause(); emu.tonAnhalten(); };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) weg(); else if (spiel && !menue.open) emu.weiter();
  });
  window.addEventListener('pagehide', weg);
}
