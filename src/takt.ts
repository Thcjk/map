// Taktgeber: Das Spiel läuft immer mit 60 Schritten pro Sekunde, egal wie oft das iPhone zeichnet.
// Im Stromsparmodus zeichnet Safari nur 30-mal pro Sekunde; ohne diese Datei liefe das Spiel
// dann halb so schnell und der Ton hätte Lücken.

/** Reine Rechnung: wie viele Spielschritte sind nach `ms` Millisekunden fällig? */
export class Takt {
  private schuld = 0; // noch nicht ausgeführte Schritte (Bruchteile bleiben stehen)
  tempo = 1;
  schritte(ms: number): number {
    if (ms > 250) { this.schuld = 0; return 1; } // war pausiert: nichts nachholen
    this.schuld = Math.min(this.schuld + (ms * 60 * this.tempo) / 1000, 6 * this.tempo);
    const n = Math.min(Math.max(0, Math.round(this.schuld)), 4 * this.tempo);
    this.schuld -= n;
    return n;
  }
  leer() { this.schuld = 0; }
}

export const takt = new Takt();

/** Ersetzt requestAnimationFrame, bevor der Emulator startet (er ruft damit seinen nächsten Schritt auf). */
export function taktInstallieren() {
  const echt = window.requestAnimationFrame.bind(window);
  let warteschlange: FrameRequestCallback[] = [];
  let geplant = false, zuletzt = performance.now(), id = 0;
  const planen = () => { if (!geplant) { geplant = true; echt(bild); } };
  const bild = () => {
    geplant = false;
    const jetzt = performance.now();
    const n = takt.schritte(jetzt - zuletzt);
    zuletzt = jetzt;
    for (let i = 0; i < n; i++) {
      const liste = warteschlange;
      if (!liste.length) { takt.leer(); break; } // Emulator wartet selbst, z. B. weil genug Ton da ist
      warteschlange = [];
      for (const f of liste) f(performance.now());
    }
    if (warteschlange.length) planen();
  };
  window.requestAnimationFrame = (f) => { warteschlange.push(f); planen(); return ++id; };
}
