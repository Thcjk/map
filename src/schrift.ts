// Eigene Strichschrift als SVG-Pfade: überall gleich und in jeder Grösse scharf, ohne Schriftdatei.
// Jeder Buchstabe: [Breite, Pfad] in einem 10 Einheiten hohen Feld.
type Schrift = Record<string, [number, string]>;

/** Geometrisch wie die Beschriftung der Vorlage (OFF, BATTERY …) */
const GEO: Schrift = {
  A: [8, 'M0 10L4 0L8 10M1.4 6.6H6.6'], B: [5.6, 'M0 4.6H2.6a2.3 2.3 0 0 0 0-4.6H0V10H3a2.7 2.7 0 0 0 0-5.4'],
  C: [8.6, 'M8.6 1.9A4.75 5 0 1 0 8.6 8.1'], D: [7.5, 'M0 0H2.5A5 5 0 0 1 2.5 10H0Z'], E: [5, 'M5 0H0V10H5M0 4.8H4.6'],
  F: [5, 'M5 0H0V10M0 4.8H4.4'], H: [7, 'M0 0V10M7 0V10M0 4.8H7'], G: [9, 'M8.6 1.9A4.8 5 0 1 0 9 6.4V5.4H5.2'], I: [0, 'M0 0V10'], L: [4.5, 'M0 0V10H4.5'],
  M: [9.4, 'M0 10L1.2 0L4.7 7.5L8.2 0L9.4 10'], N: [7, 'M0 10V0L7 10V0'], O: [10, 'M5 0A5 5 0 1 1 4.99 0Z'],
  P: [5.3, 'M0 10V0H2.6a2.7 2.7 0 0 1 0 5.4H0'], R: [5.6, 'M0 10V0H2.6a2.7 2.7 0 0 1 0 5.4H0M2.6 5.4L5.6 10'],
  S: [5.3, 'M4.9 1.7C4-.6 .5-.4 .5 2.4C.5 5.4 5.3 4.4 5.3 7.5C5.3 10.7 .8 10.8 0 7.9'], T: [6, 'M0 0H6M3 0V10'],
  U: [6.6, 'M0 0V6.7a3.3 3.3 0 0 0 6.6 0V0'], W: [12, 'M0 0L3 10L6 1L9 10L12 0'], X: [7, 'M0 0L7 10M7 0L0 10'],
  Y: [7, 'M0 0L3.5 5V10M7 0L3.5 5'], '•': [2.6, 'M1.3 4.3a.7 .7 0 1 0 .01 0Z'], '<': [5, 'M5 1.2L0 5L5 8.8Z'], '>': [5, 'M0 1.2L5 5L0 8.8Z'], ' ': [3, ''],
};
/** Eckig mit runden Ecken wie SELECT und START */
const ECKIG: Schrift = {
  A: [6, 'M0 10V2.5Q0 0 2.5 0H3.5Q6 0 6 2.5V10M0 5.6H6'], B: [6, 'M0 4.7H3.6Q5.6 4.7 5.6 2.4Q5.6 0 3.6 0H0V10H3.6Q6 10 6 7.3Q6 4.7 3.6 4.7'],
  S: [5.8, 'M5.6 0H2.2Q0 0 0 2.4Q0 4.8 2.2 4.8H3.6Q5.8 4.8 5.8 7.4Q5.8 10 3.6 10H0'], E: [5.4, 'M5.4 0H2Q0 0 0 2V8Q0 10 2 10H5.4M0 4.8H4.8'],
  L: [5, 'M0 0V8Q0 10 2 10H5'], C: [5.4, 'M5.4 0H2Q0 0 0 2V8Q0 10 2 10H5.4'], T: [6, 'M0 0H6M3 0V10'],
  R: [5.8, 'M0 10V0H3.6Q5.6 0 5.6 2.6Q5.6 5.2 3.6 5.2H0M3.4 5.2L5.8 10'], M: [7, 'M0 10V0L3.5 5L7 0V10'],
  G: [6, 'M6 0H2.4Q0 0 0 2.4V7.6Q0 10 2.4 10H3.6Q6 10 6 7.6V5.2H3.4'], O: [6, 'M2.4 0H3.6Q6 0 6 2.4V7.6Q6 10 3.6 10H2.4Q0 10 0 7.6V2.4Q0 0 2.4 0Z'],
  Y: [6, 'M0 0V2.4Q0 5 3 5Q6 5 6 2.4V0M3 5V10'], P: [5.6, 'M0 10V0H3.4Q5.6 0 5.6 2.7Q5.6 5.4 3.4 5.4H0'], W: [8, 'M0 0V8Q0 10 2 10Q4 10 4 8V3M4 8Q4 10 6 10Q8 10 8 8V0'],
  ' ': [3, ''],
};

/** Liefert SVG-Pfade und die Gesamtbreite für einen Text; `strich` = Liniendicke in Schrift-Einheiten. */
export function schreibe(text: string, art: 'geo' | 'eckig', strich: number, abstand = 2.2) {
  let x = strich / 2, svg = '';
  for (const z of text) {
    const [b, pfad] = (art === 'geo' ? GEO : ECKIG)[z];
    const voll = z === '<' || z === '>';
    if (pfad) svg += `<path transform="translate(${x.toFixed(2)} 0)" d="${pfad}"${voll ? ' fill="currentColor"' : ''}/>`;
    x += b + strich + abstand - 1;
  }
  return { breite: x - abstand + 1 - strich / 2, svg: `<g fill="none" stroke="currentColor" stroke-width="${strich}" stroke-linecap="${art === 'geo' ? 'butt' : 'round'}" stroke-linejoin="round">${svg}</g>` };
}

/** Text als eigenes SVG-Bild mit Höhe in Pixeln (Grossbuchstaben). */
export function textBild(text: string, art: 'geo' | 'eckig', hoehe: number, strich: number, abstand?: number) {
  const t = schreibe(text, art, strich, abstand);
  const b = t.breite + 1, h = 10 + strich;
  return `<svg class="text" aria-hidden="true" width="${((b * hoehe) / 10).toFixed(1)}" height="${((h * hoehe) / 10).toFixed(1)}" viewBox="0 ${-strich / 2} ${b.toFixed(1)} ${h}">${t.svg}</svg>`;
}

/** Schriftzug "GAME BOY" des Original-Designs */
export function schriftzug(hoehe: number) {
  const t = schreibe('GAME BOY', 'geo', 1.7, 2.1), breite = t.breite * 1.4 + 7;
  return `<svg class="text" role="img" aria-label="GAME BOY" height="${hoehe}" width="${((breite * hoehe) / 20).toFixed(1)}" viewBox="0 0 ${breite.toFixed(1)} 20">
    <g transform="translate(3.6 2.6) skewX(-11) scale(1.4)">${t.svg}</g></svg>`;
}

/** Eckige Schrift, bei der jeder Buchstabe eine eigene Farbe haben darf */
export function buchstaben(text: string, strich: number, farbe: (i: number) => string, abstand: number) {
  let x = 0, svg = '';
  [...text].forEach((z, i) => {
    const [b, pfad] = ECKIG[z];
    if (pfad) svg += `<path transform="translate(${x.toFixed(2)} 0)" d="${pfad}" stroke="${farbe(i)}"/>`;
    x += b + abstand + 1.6;
  });
  return { breite: x - abstand - 1.6, svg: `<g fill="none" stroke-width="${strich}" stroke-linecap="round" stroke-linejoin="round">${svg}</g>` };
}
