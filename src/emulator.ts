// Dünne Schicht um EmulatorJS 4.2.3. Alle benutzten Namen stehen in vendor/emulatorjs/
// (loader.js, src/emulator.js, src/GameManager.js).
import { TASTEN_NUMMER, type Taste } from './tasten';

export type System = 'gb' | 'gba';

interface Ejs {
  started: boolean;
  paused: boolean;
  failedToStart: boolean;
  textElem: HTMLElement | null;
  functions: Record<string, (() => void)[]>; // angemeldete Ereignisse, siehe on()/callEvent()
  play(): void;
  pause(): void;
  setVolume(v: number): void;
  Module?: { AL?: { currentCtx?: { audioCtx?: AudioContext } } };
  gameManager?: {
    functions: { simulateInput(spieler: number, taste: number, wert: number): void };
    saveSaveFiles(): void;
    screenshot(): Promise<Uint8Array>;
    FS: { syncfs(laden: boolean, fertig: (fehler?: unknown) => void): void };
  };
}
declare global { interface Window { EJS_emulator?: Ejs; [name: `EJS_${string}`]: unknown } }

export function systemAusName(name: string): System | null {
  const endung = name.toLowerCase().split('.').pop();
  return endung === 'gba' ? 'gba' : endung === 'gb' || endung === 'gbc' ? 'gb' : null;
}

const ejs = () => window.EJS_emulator;

/** Startet ein Spiel. EmulatorJS läuft pro Seitenaufruf nur einmal; für ein anderes Spiel Seite neu laden. */
export function starte(datei: File, system: System): Promise<void> {
  Object.assign(window, {
    EJS_player: '#spiel',
    EJS_core: system, // "gb" → gambatte, "gba" → mgba
    EJS_gameUrl: datei,
    EJS_gameName: datei.name.replace(/\.[^.]+$/, ''),
    EJS_pathtodata: new URL('ejs/', document.baseURI).href,
    EJS_startOnLoaded: true,
    EJS_threads: false, // GitHub Pages sendet keine COOP/COEP-Header
    EJS_volume: 1,
    EJS_noAutoFocus: true,
    EJS_disableDatabases: true, // keine Zweitkopie von Spiel und Kern im Browser
    EJS_disableLocalStorage: true,
    EJS_disableAutoLang: false, // heisst im Lader: keine Sprachdatei nachladen
  });
  return new Promise((ok, fehler) => {
    window.EJS_onGameStart = () => {
      clearInterval(warten);
      // Wichtig: Beim Verlassen der Seite ("exit") hängt EmulatorJS 4.2.3 den Ordner /data/saves aus
      // und gleicht ihn danach noch mit dem Browserspeicher ab – das löscht ALLE Spielstände.
      // Wir sichern selbst (hintergrund() und alle 10 s), also diese Routine entfernen.
      ejs()!.functions.exit = [];
      setInterval(() => { if (!ejs()!.paused) ejs()!.gameManager!.saveSaveFiles(); }, 10_000);
      ok();
    };
    const warten = setInterval(() => {
      if (!ejs()?.failedToStart) return;
      clearInterval(warten);
      fehler(new Error(ejs()?.textElem?.innerText || 'Spiel konnte nicht starten'));
    }, 300);
    const s = document.createElement('script');
    s.src = 'ejs/loader.js';
    s.onerror = () => { clearInterval(warten); fehler(new Error('Emulator konnte nicht geladen werden')); };
    document.head.append(s);
  });
}

export function taste(t: Taste, an: boolean) {
  if (ejs()?.started) ejs()!.gameManager!.functions.simulateInput(0, TASTEN_NUMMER[t], an ? 1 : 0);
}

/** Zustand der Tonausgabe; iOS kennt zusätzlich "interrupted" (Anruf, App-Wechsel). */
export const tonZustand = (): string => ejs()?.Module?.AL?.currentCtx?.audioCtx?.state ?? 'kein Ton';

/** iOS erlaubt Ton nur aus einem Tippen heraus, darum bei jedem Tippen aufrufen. */
export function tonWecken() {
  const ctx = ejs()?.Module?.AL?.currentCtx?.audioCtx;
  if (ctx && ctx.state !== 'running') ctx.resume().catch(() => {});
}

export function hintergrund(weg: boolean) {
  const e = ejs();
  if (!e?.started) return;
  if (weg) {
    e.gameManager!.saveSaveFiles(); // Spielstand des Moduls in den Browserspeicher (/data/saves)
    e.pause();
  } else {
    e.play();
    tonWecken();
  }
}

/** Sichert den Spielstand und wartet, bis er im Browserspeicher liegt (höchstens 2 Sekunden). */
export async function beenden() {
  hintergrund(true);
  const e = ejs();
  if (!e?.started) return;
  await Promise.race([
    new Promise<void>((ok) => e.gameManager!.FS.syncfs(false, () => ok())),
    new Promise<void>((ok) => setTimeout(ok, 2000)),
  ]);
}

/** Aktuelles Spielbild als PNG, oder null, wenn es nicht rechtzeitig kommt (braucht ein laufendes Spiel). */
export async function spielbild(): Promise<Blob | null> {
  const e = ejs();
  if (!e?.started || e.paused) return null;
  const png = await Promise.race([
    e.gameManager!.screenshot().catch(() => null),
    new Promise<null>((ok) => setTimeout(() => ok(null), 1000)),
  ]);
  return png && new Blob([png.slice()], { type: 'image/png' });
}
