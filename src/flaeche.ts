// iOS meldet einer App auf dem Home-Bildschirm eine zu kleine Höhe: Es fehlt genau die Statusleiste,
// unten bleibt ein leerer Streifen. Darum rechnen wir mit der Höhe des ganzen Bildschirms.
export function hoehe(): number {
  const app = (navigator as Navigator & { standalone?: boolean }).standalone === true;
  const hoch = innerHeight > innerWidth;
  // nur kleine Unterschiede ausgleichen, sonst ist es z. B. die Tastatur
  return app && hoch && screen.height - innerHeight < 70 ? Math.max(innerHeight, screen.height) : innerHeight;
}
export function flaecheSetzen() {
  document.body.style.setProperty('--hoehe', `${hoehe()}px`);
}
/** Die Seite selbst darf nie verrutschen (nur Bibliothek und Menüs scrollen). Ausnahme: beim Tippen mit der Tastatur. */
export function festhalten() {
  const zurueck = () => { if (scrollY && !document.activeElement?.matches('input[type="search"]')) scrollTo(0, 0); };
  addEventListener('scroll', zurueck, { passive: true });
  document.addEventListener('focusout', () => setTimeout(zurueck, 50));
}
