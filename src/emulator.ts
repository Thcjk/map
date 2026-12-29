// Dünne Schicht um EmulatorJS 4.2.3. Alle benutzten Namen stehen in vendor/emulatorjs/
// (loader.js, src/emulator.js, src/GameManager.js).
import { BILD, type System } from './masse';
import { takt, taktInstallieren } from './takt';
import { TASTEN_NUMMER, type Taste } from './tasten';
import { tonInfo, tonInstallieren, type OpenAL } from './ton';

interface Dateisystem {
  mkdirTree(pfad: string): void;
  writeFile(pfad: string, daten: Uint8Array): void;
}
interface Ejs {
  started: boolean;
  paused: boolean;
  failedToStart: boolean;
  canvas: HTMLCanvasElement;
  textElem: HTMLElement | null;
  functions: Record<string, ((daten?: unknown) => void)[]>; // angemeldete Ereignisse, siehe on()/callEvent()
  on(ereignis: string, f: (daten: never) => void): void;
  play(): void;
  pause(): void;
  setVolume(v: number): void;
  Module?: { AL?: OpenAL };
  gameManager?: {
    functions: { simulateInput(spieler: number, taste: number, wert: number): void };
    getSaveFile(): Uint8Array | null;
    getState(): Uint8Array;
    loadState(daten: Uint8Array): void;
    screenshot(): Promise<Uint8Array>;
    restart(): void;
    setFastForwardRatio(faktor: number): void;
    toggleFastForward(an: 0 | 1): void;
  };
}
declare global { interface Window { EJS_emulator?: Ejs; [name: `EJS_${string}`]: unknown } }

const ejs = () => window.EJS_emulator;
const laufend = () => (ejs()?.started ? ejs()! : null);

/** Startet ein Spiel. EmulatorJS läuft pro Seitenaufruf nur einmal; für ein anderes Spiel Seite neu laden. */
export function starte(datei: File, system: System, sram: Uint8Array | null, ton: boolean): Promise<void> {
  const name = datei.name.replace(/\.[^.]+$/, '');
  Object.assign(window, {
    EJS_player: '#spiel',
    EJS_core: system, // "gb" → gambatte, "gba" → mgba
    EJS_gameUrl: datei,
    EJS_gameName: name,
    EJS_pathtodata: new URL('ejs/', document.baseURI).href,
    EJS_startOnLoaded: true,
    EJS_threads: false, // GitHub Pages sendet keine COOP/COEP-Header
    EJS_volume: ton ? 1 : 0,
    EJS_noAutoFocus: true,
    EJS_disableDatabases: true, // keine Zweitkopie von Spiel und Kern im Browser
    EJS_disableLocalStorage: true,
    EJS_disableAutoLang: false, // heisst im Lader: keine Sprachdatei nachladen
  });
  taktInstallieren();
  // Der Kern beobachtet die Grösse seiner Zeichenfläche und würde in Anzeigegrösse zeichnen. Wir melden ihm die
  // Originalauflösung (z. B. 240 x 160); vergrössert wird erst danach einmal durch CSS (image-rendering: pixelated).
  // Das ist schärfer und spart Rechenzeit.
  const [b, h] = BILD[system];
  const Original = window.ResizeObserver;
  window.ResizeObserver = class extends Original {
    constructor(f: ResizeObserverCallback) {
      super((eintraege, o) => f(eintraege.map((e) => (e.target !== ejs()?.canvas ? e : {
        target: e.target, contentRect: e.contentRect, borderBoxSize: e.borderBoxSize, contentBoxSize: e.contentBoxSize,
        devicePixelContentBoxSize: [{ inlineSize: b, blockSize: h }],
      })), o));
    }
  };
  window.EJS_ready = () => {
    // Grösserer Tonvorrat gegen Aussetzer, einzustellen vor dem Start des Kerns.
    const P = (window.EJS_GameManager as { prototype: { getRetroArchCfg(): string } }).prototype;
    const original = P.getRetroArchCfg;
    P.getRetroArchCfg = function () { return original.call(this).replace('audio_latency = 64', 'audio_latency = 192'); };
    // Spielstand des Moduls einsetzen, bevor das Spiel startet und ihn liest.
    ejs()!.on('saveDatabaseLoaded', (fs: Dateisystem) => {
      if (!sram) return;
      const ordner = `/data/saves/${system === 'gba' ? 'mGBA' : 'Gambatte'}`;
      fs.mkdirTree(ordner);
      fs.writeFile(`${ordner}/${name}.srm`, sram);
    });
  };
  return new Promise((ok, fehler) => {
    window.EJS_onGameStart = () => {
      clearInterval(warten);
      // Wichtig: Beim Verlassen der Seite ("exit") hängt EmulatorJS 4.2.3 den Ordner /data/saves aus
      // und gleicht ihn danach noch mit dem Browserspeicher ab – das löscht ALLE Spielstände.
      // Wir sichern selbst (spiel.ts), also diese Routine entfernen.
      ejs()!.functions.exit = [];
      const AL = ejs()!.Module?.AL;
      if (AL) tonInstallieren(AL).catch((e) => console.warn('Eigene Tonausgabe nicht möglich', e));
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

export const taste = (t: Taste, an: boolean) => laufend()?.gameManager!.functions.simulateInput(0, TASTEN_NUMMER[t], an ? 1 : 0);
export const pause = () => laufend()?.pause();
export const weiter = () => { laufend()?.play(); tonWecken(); };
export const neustart = () => laufend()?.gameManager!.restart();
export const lautstaerke = (an: boolean) => laufend()?.setVolume(an ? 1 : 0);

export function schnell(an: boolean) {
  const g = laufend()?.gameManager;
  if (!g) return;
  g.setFastForwardRatio(3);
  g.toggleFastForward(an ? 1 : 0); // der Kern wartet dann nicht mehr auf die Tonausgabe …
  takt.tempo = an ? 3 : 1; // … und der Taktgeber gibt dreimal so viele Schritte vor
}

/** Speicher des Moduls (Batterie-Spielstand) oder null, wenn das Spiel keinen hat. */
export const leseSram = () => laufend()?.gameManager!.getSaveFile() ?? null;
/** Kompletter Zustand des Spiels in diesem Moment. */
export function leseZustand(): Uint8Array | null {
  try { return laufend()?.gameManager!.getState() ?? null; } catch { return null; }
}
export const ladeZustand = (daten: Uint8Array) => laufend()?.gameManager!.loadState(daten);

/** Aktuelles Spielbild als PNG, oder null, wenn es nicht rechtzeitig kommt (braucht ein laufendes Spiel). */
export async function spielbild(): Promise<Blob | null> {
  const e = laufend();
  if (!e || e.paused) return null;
  const png = await Promise.race([
    e.gameManager!.screenshot().catch(() => null),
    new Promise<null>((ok) => setTimeout(() => ok(null), 800)),
  ]);
  return png && new Blob([png.slice()], { type: 'image/png' });
}

const ton = () => ejs()?.Module?.AL?.currentCtx?.audioCtx;
/** Zustand der Tonausgabe; iOS kennt zusätzlich "interrupted" (Anruf, App-Wechsel). */
export const tonZustand = (): string => ton()?.state ?? 'kein Ton';
/** iOS erlaubt Ton nur aus einem Tippen heraus, darum bei jedem Tippen aufrufen. */
export function tonWecken() {
  const ctx = ton();
  if (ctx && ctx.state !== 'running' && !document.hidden) ctx.resume().catch(() => {});
}
/** Im Hintergrund die Tonausgabe sauber anhalten; iOS bringt sie sonst manchmal stumm zurück. */
export const tonAnhalten = () => { void ton()?.suspend().catch(() => {}); };

(window as unknown as Record<string, unknown>).TON_INFO = () => tonInfo; // nur zum Messen in Tests
