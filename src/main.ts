import './style.css';
import { hintergrund, starte, systemAusName, taste, tonWecken, tonZustand } from './emulator';
import { verbindeTasten } from './eingabe';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const auswahl = $('auswahl');
const meldung = $('meldung');

verbindeTasten($('bedienung'), taste);

async function los(datei: File) {
  const system = systemAusName(datei.name);
  if (!system) { meldung.textContent = 'Bitte eine Datei mit .gb, .gbc oder .gba wählen.'; return; }
  document.body.dataset.system = system;
  // Safari: Ton auch dann abspielen, wenn der Stummschalter am iPhone an ist.
  const nav = navigator as Navigator & { audioSession?: { type: string } };
  if (nav.audioSession) nav.audioSession.type = 'playback';
  auswahl.hidden = true;
  meldung.textContent = 'Lädt …';
  try {
    await starte(datei, system);
    meldung.textContent = '';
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
    meldung.textContent = 'Lädt …';
    const antwort = await fetch(pfad).catch(() => null);
    if (!antwort?.ok) { meldung.textContent = 'Testspiel nicht erreichbar.'; return; }
    await los(new File([await antwort.arrayBuffer()], pfad.split('/').pop()!));
  });
$<HTMLInputElement>('datei').addEventListener('change', (e) => {
  const datei = (e.target as HTMLInputElement).files?.[0];
  if (datei) void los(datei);
});

for (const ereignis of ['pointerdown', 'pointerup', 'touchend', 'click'])
  document.addEventListener(ereignis, tonWecken, { capture: true, passive: true });
document.addEventListener('visibilitychange', () => hintergrund(document.hidden));
window.addEventListener('pagehide', () => hintergrund(true));
