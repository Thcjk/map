// Reine Logik der Tasten (ohne Browser), damit sie sich testen lässt.
export type Taste = 'a' | 'b' | 'select' | 'start' | 'hoch' | 'runter' | 'links' | 'rechts' | 'l' | 'r';

/** Nummern für simulateInput, siehe initControlVars() in vendor/emulatorjs/src/emulator.js. */
export const TASTEN_NUMMER: Record<Taste, number> = {
  b: 0, select: 2, start: 3, hoch: 4, runter: 5, links: 6, rechts: 7, a: 8, l: 10, r: 11,
};

/**
 * Steuerkreuz: dx/dy = Abstand des Fingers von der Mitte (y nach unten), tot = Radius ohne Wirkung.
 * Acht Richtungen; die geraden sind mit 50° etwas breiter als die Diagonalen mit 40°.
 */
export function richtungen(dx: number, dy: number, tot: number): Taste[] {
  if (Math.hypot(dx, dy) < tot) return [];
  const grad = (Math.atan2(Math.abs(dy), Math.abs(dx)) * 180) / Math.PI;
  const rv: Taste[] = [];
  if (grad < 65) rv.push(dx > 0 ? 'rechts' : 'links');
  if (grad > 25) rv.push(dy > 0 ? 'runter' : 'hoch');
  return rv;
}

export interface Punkt { x: number; y: number }

/**
 * A und B: es zählt die nähere Taste. Liegt der Finger etwa in der Mitte, gelten beide,
 * so kann der Daumen von B nach A rollen, ohne B loszulassen.
 */
export function aOderB(p: Punkt, a: Punkt, b: Punkt): Taste[] {
  const da = Math.hypot(p.x - a.x, p.y - a.y);
  const db = Math.hypot(p.x - b.x, p.y - b.y);
  if (Math.abs(da - db) < Math.hypot(a.x - b.x, a.y - b.y) * 0.24) return ['a', 'b'];
  return da < db ? ['a'] : ['b'];
}

/** Merkt sich pro Finger die Tasten und meldet nur echte Änderungen. */
export class TastenZustand {
  private finger = new Map<number, Taste[]>();
  private gedrueckt = new Set<Taste>();
  constructor(private melde: (taste: Taste, an: boolean) => void) {}

  setze(finger: number, tasten: Taste[]) { this.finger.set(finger, tasten); this.abgleich(); }
  loslassen(finger: number) { if (this.finger.delete(finger)) this.abgleich(); }
  /** Notbremse: alles los, z. B. beim App-Wechsel. */
  allesLos() { this.finger.clear(); this.abgleich(); }

  private abgleich() {
    const neu = new Set([...this.finger.values()].flat());
    for (const t of [...this.gedrueckt]) if (!neu.has(t)) { this.gedrueckt.delete(t); this.melde(t, false); }
    for (const t of neu) if (!this.gedrueckt.has(t)) { this.gedrueckt.add(t); this.melde(t, true); }
  }
}
