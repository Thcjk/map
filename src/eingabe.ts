// Verbindet die Touch-Flächen (data-zone) mit den Tasten. Pointer Events, mehrere Finger gleichzeitig.
import { aOderB, richtungen, TastenZustand, type Punkt, type Taste } from './tasten';

const mitte = (el: Element): Punkt => {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
};

export function verbindeTasten(bereich: HTMLElement, melde: (t: Taste, an: boolean) => void): TastenZustand {
  const bild = (t: Taste) => bereich.querySelector(`[data-taste="${t}"]`);
  const zustand = new TastenZustand((t, an) => {
    bild(t)?.classList.toggle('gedrueckt', an);
    if (t === 'hoch' || t === 'runter' || t === 'links' || t === 'rechts')
      bereich.querySelector('#kreuz')!.classList.toggle(t, an);
    melde(t, an);
  });
  // Ein Finger bleibt in der Zone, in der er aufgesetzt hat; darin darf er frei rutschen.
  const zonen = new Map<number, HTMLElement>();

  const werte = (e: PointerEvent, zone: HTMLElement): Taste[] => {
    const p = { x: e.clientX, y: e.clientY };
    if (zone.dataset.zone === 'kreuz') {
      const m = mitte(bereich.querySelector('#kreuz')!);
      return richtungen(p.x - m.x, p.y - m.y, 10);
    }
    if (zone.dataset.zone === 'ab') return aOderB(p, mitte(bild('a')!), mitte(bild('b')!));
    const r = zone.getBoundingClientRect(); // einzelne Taste: gilt, solange der Finger ungefähr darauf liegt
    const drauf = p.x > r.left - 16 && p.x < r.right + 16 && p.y > r.top - 16 && p.y < r.bottom + 16;
    return drauf ? [zone.dataset.zone as Taste] : [];
  };

  bereich.addEventListener('pointerdown', (e) => {
    const zone = (e.target as Element).closest<HTMLElement>('[data-zone]');
    if (!zone) return;
    zonen.set(e.pointerId, zone);
    zustand.setze(e.pointerId, werte(e, zone));
  });
  // Auf window hören: So geht kein Loslassen verloren, auch wenn der Finger die Fläche verlässt.
  window.addEventListener('pointermove', (e) => {
    const zone = zonen.get(e.pointerId);
    if (zone) zustand.setze(e.pointerId, werte(e, zone));
  });
  const ende = (e: PointerEvent) => { zonen.delete(e.pointerId); zustand.loslassen(e.pointerId); };
  window.addEventListener('pointerup', ende);
  window.addEventListener('pointercancel', ende);

  const allesLos = () => { zonen.clear(); zustand.allesLos(); };
  window.addEventListener('blur', allesLos);
  window.addEventListener('pagehide', allesLos);
  document.addEventListener('visibilitychange', allesLos);

  // iOS: Lupe, Doppeltipp-Zoom, Scrollen und Kontextmenü unterbinden.
  bereich.addEventListener('touchstart', (e) => {
    if ((e.target as Element).closest('[data-zone]')) e.preventDefault(); // OFF/ON soll normal klickbar bleiben
  }, { passive: false });
  document.addEventListener('touchmove', (e) => {
    if (!(e.target as Element).closest?.('#bibliothek, dialog')) e.preventDefault(); // nur Bibliothek und Menüs dürfen scrollen
  }, { passive: false });
  document.addEventListener('gesturestart', (e) => e.preventDefault());
  document.addEventListener('contextmenu', (e) => e.preventDefault());
  return zustand;
}
