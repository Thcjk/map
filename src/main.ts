import './style.css';
import { autoCover, bibliothek } from './bibliothek';
import { beenden, hintergrund, spielbild, starte, systemAusName, taste, tonWecken, tonZustand } from './emulator';
import { verbindeTasten } from './eingabe';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const meldung = $('meldung');

verbindeTasten($('bedienung'), taste);

let spielId = ''; // leer bei Testspielen

async function los(datei: File, id = '') {
  spielId = id;
  const system = systemAusName(datei.name);
  if (!system) return;
  document.body.dataset.system = system;
  // Safari: Ton auch dann abspielen, wenn der Stummschalter am iPhone an ist.
  const nav = navigator as Navigator & { audioSession?: { type: string } };
  if (nav.audioSession) nav.audioSession.type = 'playback';
  $('bibliothek').hidden = true;
  meldung.textContent = 'Lädt …';
  try {
    await starte(datei, system);
    meldung.textContent = '';
    setTimeout(async () => autoCover(spielId, await spielbild(), false), 15_000);
    setInterval(() => {
      const z = tonZustand();
      meldung.textContent = z === 'running' ? '' : 'Tippe irgendwo für Ton';
    }, 500);
  } catch (e) {
    meldung.textContent = `Fehler: ${(e as Error).message}`;
  }
}

for (const knopf of document.querySelectorAll<HTMLButtonElement>('[data-test]'))
  knopf.addEventListener('click', async () => {
    const pfad = knopf.dataset.test!;
    const antwort = await fetch(pfad).catch(() => null);
    if (!antwort?.ok) { $('info').textContent = 'Testspiel nicht erreichbar.'; return; }
    await los(new File([await antwort.arrayBuffer()], pfad.split('/').pop()!));
  });
bibliothek((datei, id) => void los(datei, id));

// OFF/ON: Spielstand sichern und zurück zur Bibliothek. Neu laden, weil EmulatorJS pro Seitenaufruf nur ein Spiel kann.
$('aus').addEventListener('click', async () => {
  $<HTMLButtonElement>('aus').disabled = true;
  meldung.textContent = 'Speichert …';
  const bild = await spielbild(); // vor dem Anhalten
  await beenden();
  await autoCover(spielId, bild, true);
  location.reload();
});

for (const ereignis of ['pointerdown', 'pointerup', 'touchend', 'click'])
  document.addEventListener(ereignis, tonWecken, { capture: true, passive: true });
document.addEventListener('visibilitychange', () => hintergrund(document.hidden));
window.addEventListener('pagehide', () => hintergrund(true));
