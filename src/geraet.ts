// Zeichnet das Gerät nach der Vorlage und legt fest, wo die Tasten und ihre Trefferflächen liegen.
// Alle Lagen sind Anteile der Vorlage; ein einziger Ort für Bild UND Berührung, damit nichts auseinanderläuft.
import { hoehe as bildschirmhoehe } from './flaeche';
import { BILD, type System } from './masse';
import { designMitId } from './designs';
import { konturBedienung, konturGehaeuse, konturSchriftzug } from './kontur';
import { schreibe, schriftzug, textBild } from './schrift';

const $ = <T extends Element = HTMLElement>(s: string) => document.querySelector<T>(s)!;
const DUNKEL = '#360E31', ROT = '#85002F', LINIE = '#C0BBA1', SCHATTEN = '#DFD8BE', RAND = '#FAF6E2', LILA = '#7A5778';
let design = designMitId(null);
const WINKEL = -24.5; // Schräglage von A/B, Select/Start, Lautsprecher und Schatten

const n = (x: number) => x.toFixed(1);
const gedreht = (x: number, y: number, inhalt: string) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${WINKEL})">${inhalt}</g>`;
/** Langer weicher Schatten: läuft in gedrehter Lage gerade "nach unten" aus. */
const schatten = (links: number, breite: number, laenge: number) =>
  `<rect x="${n(links)}" y="0" width="${n(breite)}" height="${n(laenge)}" fill="url(#auslauf)"/>`;
const text = (t: string, x: number, y: number, hoehe: number, farbe: string, art: 'geo' | 'eckig' = 'eckig', strich = 2.1) => {
  const s = schreibe(t, art, strich);
  const f = hoehe / 10;
  return `<g color="${farbe}" transform="translate(${n(x - (s.breite * f) / 2)} ${n(y - hoehe / 2)}) scale(${f.toFixed(3)})">${s.svg}</g>`;
};

function bedienung(w: number, hGanz: number, unten: number, gba: boolean) {
  const k = Math.min(1.08, Math.max(0.86, w / 430));
  const oben = gba ? 46 : 0;
  const h = hGanz - unten;
  const y = (anteil: number) => oben + anteil * (h - oben);
  // Mittelpunkte aus der Vorlage
  const K = { x: Math.max(0.209 * w, 72 * k), y: Math.max(y(0.37), oben + 68 * k) };
  const B = { x: 0.684 * w, y: Math.max(y(0.39), oben + 70 * k) };
  const A = { x: B.x + 68 * k, y: B.y - 31 * k };
  const Se = { x: 0.374 * w, y: Math.max(y(0.605), K.y + 66 * k) }, St = { x: 0.542 * w, y: Se.y };
  const arm = 59 * k, halb = 20 * k, r = 27 * k, e = 4 * k;

  const kreuz = `M${-halb + e} ${-arm}H${halb - e}q${e} 0 ${e} ${e}V${-halb}H${arm - e}q${e} 0 ${e} ${e}V${halb - e}q0 ${e} ${-e} ${e}H${halb}V${arm - e}q0 ${e} ${-e} ${e}H${-halb + e}q${-e} 0 ${-e} ${-e}V${halb}H${-arm + e}q${-e} 0 ${-e} ${-e}V${-halb + e}q0 ${-e} ${e} ${-e}H${-halb}V${-arm + e}q0 ${-e} ${e} ${-e}Z`;
  const pfeil = (g: number) => `<path transform="rotate(${g}) translate(0 ${n(-arm - 9 * k)})" d="M-4 4L0-3L4 4Z" fill="${SCHATTEN}"/>`;
  const glanz = (x: number, yy: number, b: number) => `<rect x="${n(x)}" y="${n(yy)}" width="${n(b)}" height="${n(3 * k)}" rx="1.4" fill="#CDB4C6"/>`;
  // Schatten des Kreuzes: zwischen linkem unteren und rechtem oberen Eck, Richtung wie bei den Knöpfen
  const d = { x: Math.sin(-WINKEL * Math.PI / 180) * 108 * k, y: Math.cos(WINKEL * Math.PI / 180) * 108 * k };
  const kreuzSchatten = `<path d="M${n(-arm)} ${n(halb - 6)}l${n(d.x)} ${n(d.y)}L${n(arm + d.x)} ${n(-halb + 6 + d.y)}L${n(arm)} ${n(-halb + 6)}Z" fill="url(#auslauf2)"/>`;

  const knopf = (t: 'a' | 'b', p: { x: number; y: number }) => `
    <g transform="translate(${n(p.x)} ${n(p.y)})"><g class="taste" data-taste="${t}">
      <circle r="${n(r)}" fill="${ROT}" stroke="${RAND}" stroke-width="2"/>
      <path d="M${n(-r * 0.72)} ${n(-r * 0.36)}A${n(r * 0.8)} ${n(r * 0.8)} 0 0 1 ${n(-r * 0.12)} ${n(-r * 0.79)}" fill="none" stroke="#F0C9D2" stroke-width="${n(2.6 * k)}" stroke-linecap="round"/>
    </g></g>`;
  const pille = (t: 'select' | 'start', p: { x: number; y: number }) => gedreht(p.x, p.y, `
      <rect x="${n(-31 * k)}" y="${n(-11 * k)}" width="${n(62 * k)}" height="${n(22 * k)}" rx="${n(11 * k)}" fill="${SCHATTEN}" opacity=".75" stroke="${RAND}" stroke-width="1.5"/>
      <g class="taste" data-taste="${t}"><rect x="${n(-25 * k)}" y="${n(-5.5 * k)}" width="${n(50 * k)}" height="${n(11 * k)}" rx="${n(5.5 * k)}" fill="${DUNKEL}"/></g>
      ${text(t.toUpperCase(), 2 * k, 20 * k, 9.5 * k, DUNKEL)}`);
  const schulter = (t: 'l' | 'r') => {
    const b = 94 * k, x = t === 'l' ? 8 : w - 8 - b;
    return `<g>${gedreht(x + b / 2, 24, schatten(-b * 0.44, b * 0.88, 62))}<g class="taste" data-taste="${t}">
      <rect x="${n(x)}" y="3" width="${n(b)}" height="40" rx="13" fill="${DUNKEL}" stroke="${RAND}" stroke-width="2"/>
      <rect x="${n(x + 13)}" y="7.5" width="${n(b - 26)}" height="3" rx="1.5" fill="#CDB4C6"/>
      ${text(t.toUpperCase(), x + b / 2, 25, 13, '#F2EFD0')}</g></g>`;
  };

  // Lautsprecher: 5 dunkle Schlitze, einer hell links davon
  const sx = 0.677 * w, sy = Math.min(y(0.68), h - 78 * k);
  const v = { x: 23 * k, y: 51 * k };
  let schlitze = '';
  for (let i = -1; i < 5; i++) {
    const x = sx + i * 21.3 * k, yy = sy - i * 9.9 * k;
    schlitze += `<path d="M${n(x + (i < 0 ? 0 : 8))} ${n(yy + (i < 0 ? 0 : 18))}L${n(x + v.x * 1.34)} ${n(yy + v.y * 1.34)}" stroke="#D3CCB0" stroke-width="${n(7 * k)}"/>`;
    if (i >= 0) schlitze += `<path d="M${n(x)} ${n(yy)}l${n(v.x)} ${n(v.y)}" stroke="${DUNKEL}" stroke-width="${n(4.2 * k)}"/>`;
  }
  const knopfSchatten = [B, A].map((p) => gedreht(p.x, p.y, schatten(-r, 2 * r, 98 * k))).join('');
  const px = 0.441 * w, py = Math.min(y(0.875), h - 13);

  const original = () => `<svg width="${n(w)}" height="${n(hGanz)}" viewBox="0 0 ${n(w)} ${n(hGanz)}" aria-hidden="true">
    <defs>
      <linearGradient id="auslauf" x1="0" y1="0" x2="0" y2="1"><stop offset=".2" stop-color="#D6CFB2"/><stop offset="1" stop-color="#D6CFB2" stop-opacity="0"/></linearGradient>
      <clipPath id="flaeche">${gedreht((A.x + B.x) / 2, (A.y + B.y) / 2, '').replace('</g>', '').replace('<g ', '<rect x="' + n(-37 * k - r - 9 * k) + '" y="' + n(-r - 9 * k) + '" width="' + n(2 * (46 * k + r)) + '" height="' + n(2 * r + 18 * k) + '" rx="' + n(r + 9 * k) + '" ').replace(/>$/, '/>')}</clipPath>
      <linearGradient id="auslauf2" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${n(d.x)}" y2="${n(d.y)}"><stop offset=".15" stop-color="#D6CFB2"/><stop offset="1" stop-color="#D6CFB2" stop-opacity="0"/></linearGradient>
    </defs>
    <path d="M${n(0.347 * w - unten * 2.1)} ${n(hGanz)}L${n(w)} ${n(h - 0.309 * w)}V${n(hGanz)}Z" fill="${SCHATTEN}"/>
    ${knopfSchatten}<g stroke-linecap="round">${schlitze}</g>
    <g stroke="${LINIE}" stroke-width="${n(7.5 * k)}">${[-15, 0, 15].map((dx) => `<path d="M${n(px + dx * k)} ${n(py)}V${n(hGanz)}"/>`).join('')}</g>
    <rect x="${n(px - 38 * k)}" y="${n(py - 9.5 * k)}" width="${n(76 * k)}" height="${n(19 * k)}" rx="${n(9.5 * k)}" fill="${LINIE}"/>
    ${text('PHONES', px, py, 9 * k, '#F2EFD0', 'geo', 1.5)}
    <g transform="translate(${n(K.x)} ${n(K.y)})">${kreuzSchatten}${[0, 90, 180, 270].map(pfeil).join('')}
      <g id="kreuz"><path d="${kreuz}" fill="${DUNKEL}" stroke="${RAND}" stroke-width="2"/>
        ${glanz(-halb + 4, -arm + 3.5, 2 * halb - 8)}${glanz(-arm + 4, -halb + 3.5, arm - halb - 5)}${glanz(halb + 1, -halb + 3.5, arm - halb - 5)}
        <circle r="${n(17 * k)}" fill="${LILA}"/></g></g>
    <path d="M${n(B.x)} ${n(B.y)}L${n(A.x)} ${n(A.y)}" stroke="${RAND}" stroke-width="${n(2 * r + 21 * k)}" stroke-linecap="round"/>
    <path d="M${n(B.x)} ${n(B.y)}L${n(A.x)} ${n(A.y)}" stroke="#E4DFC1" stroke-width="${n(2 * r + 18 * k)}" stroke-linecap="round"/>
    <g clip-path="url(#flaeche)">${knopfSchatten}</g>
    ${knopf('b', B)}${knopf('a', A)}
    ${gedreht(B.x + 21 * k, B.y + 44 * k, text('B', 0, 0, 11 * k, DUNKEL))}${gedreht(A.x + 21 * k, A.y + 44 * k, text('A', 0, 0, 11 * k, DUNKEL))}
    ${pille('select', Se)}${pille('start', St)}
    ${gba ? schulter('l') + schulter('r') : ''}</svg>`;
  $('#zeichnung').innerHTML = !design.kontur ? original() : `<svg width="${n(w)}" height="${n(hGanz)}" aria-hidden="true">${
    konturBedienung(design, { w, h, hGanz, unten, k, K, A, B, Se, St, arm, halb, r, gba })}</svg>`;

  // Trefferflächen (immer grösser als das Sichtbare, mindestens 48 px). Spätere liegen über früheren.
  const lage = (zone: string, l: number, t: number, re: number, u: number) => {
    const z = $(`[data-zone="${zone}"]`);
    Object.assign(z.style, { left: `${l}px`, top: `${t}px`, width: `${re - l}px`, height: `${u - t}px` });
  };
  const g = 30 * k;
  lage('kreuz', 0, Math.max(oben, K.y - arm - g), K.x + arm + g, K.y + arm + g);
  lage('ab', B.x - r - g, Math.max(oben, A.y - r - g), w, B.y + r + g);
  const halbe = Math.max(24, (St.x - Se.x) / 2);
  lage('select', Se.x - halbe - 8, Se.y - 24, Se.x + halbe, Se.y + 34);
  lage('start', St.x - halbe, St.y - 24, St.x + halbe + 4, St.y + 34);
  lage('l', 0, 0, w * 0.36, 48);
  lage('r', w * 0.64, 0, w, 48);
}

/** Passt alles an Bildschirm und System an. Wird beim Start, beim Drehen und bei Systemwechsel aufgerufen. */
export function zeichneGeraet(system: System) {
  document.body.dataset.system = system;
  const gba = system === 'gba';
  const w = innerWidth, h = bildschirmhoehe(), dpr = devicePixelRatio;
  const stil = getComputedStyle($('#sicher'));
  const oben = parseFloat(stil.paddingTop) || 0, unten = parseFloat(stil.paddingBottom) || 0;
  $('#gehaeuse').innerHTML = design.kontur ? konturGehaeuse(design, w, h, oben, unten) : '';
  const [bw, bh] = BILD[system];
  // Spielbild so gross wie möglich, auf ganze Gerätepixel gerundet, Seitenverhältnis bleibt
  const seite = gba ? 11 + 11 : 47 + 13;
  const platzB = Math.min(w, 520) - 18 - seite;
  const platzH = h - oben - unten - 46 - 27 - (gba ? 30 : 32) - 30 - (gba ? 296 : 262);
  const breite = Math.floor(Math.min(platzB, (platzH * bw) / bh) * dpr) / dpr;
  const hoehe = Math.round(((breite * bh) / bw) * dpr) / dpr;
  Object.assign($('#bild').style, { width: `${breite}px`, height: `${hoehe}px` });
  const feld = $('#bedienung').getBoundingClientRect();
  bedienung(feld.width, feld.height, unten, gba);
}

/** Wechselt das Design: Farben für style.css setzen und alle Beschriftungen neu schreiben. */
export function setzeDesign(id: string | null) {
  design = designMitId(id);
  const wurzel = document.documentElement;
  wurzel.removeAttribute('style'); // Farben des vorherigen Designs weg, es gelten wieder die aus style.css
  for (const [name, wert] of Object.entries(design.css)) wurzel.style.setProperty(`--${name}`, wert);
  document.body.dataset.design = design.id;
  $('meta[name="theme-color"]').setAttribute('content', design.css.gehaeuse ?? '#F2EFD0');
  const zug = (h: number, bibliothek = false) => (design.kontur ? konturSchriftzug(design, h, bibliothek) : schriftzug(h));
  $('#aus').innerHTML = `<span>${textBild('<OFF • ON>', 'geo', 9.5, 1.5, 2.4)}</span>`;
  $('#stereo').innerHTML = design.id === 'original' || design.id === 'klassik' ? textBild('DOT MATRIX WITH STEREO SOUND', 'geo', 7, 1.5, 2.3)
    : design.id === 'tuerkis' ? '<i></i><i></i><i></i><i></i><i></i><i></i>' : '';
  $('#batterie').innerHTML = `<i></i>${textBild(design.id === 'lila' ? 'POWER' : 'BATTERY', 'geo', 6.4, 1.6, 2)}`;
  $('#schriftzug').innerHTML = zug(23);
  $('#logo').innerHTML = zug(31, true);
}
