// Zeichnet die Designs mit Umrisslinien (alle ausser "Original"). Lage der Tasten kommt fertig aus geraet.ts.
import type { Design } from './designs';
import { buchstaben, schreibe } from './schrift';

export interface P { x: number; y: number }
export interface Lage { w: number; h: number; hGanz: number; unten: number; k: number; K: P; A: P; B: P; Se: P; St: P; arm: number; halb: number; r: number; gba: boolean }

const n = (x: number) => x.toFixed(1);
const WINKEL = -24.5;
const an = (p: P, inhalt: string, winkel = 0) => `<g transform="translate(${n(p.x)} ${n(p.y)})${winkel ? ` rotate(${winkel})` : ''}">${inhalt}</g>`;
const rund = (x: number, y: number, b: number, h: number, r: number, rest: string) =>
  `<rect x="${n(x)}" y="${n(y)}" width="${n(b)}" height="${n(h)}" rx="${n(r)}" ${rest}/>`;
const wort = (t: string, x: number, y: number, hoehe: number, farbe: string, strich = 2.1) => {
  const s = schreibe(t, 'eckig', strich), f = hoehe / 10;
  return `<g color="${farbe}" transform="translate(${n(x - (s.breite * f) / 2)} ${n(y - hoehe / 2)}) scale(${f.toFixed(3)})">${s.svg}</g>`;
};
const kreuzPfad = (a: number, h: number, e: number) =>
  `M${n(-h + e)} ${n(-a)}H${n(h - e)}q${e} 0 ${e} ${e}V${n(-h)}H${n(a - e)}q${e} 0 ${e} ${e}V${n(h - e)}q0 ${e} ${-e} ${e}H${n(h)}V${n(a - e)}q0 ${e} ${-e} ${e}H${n(-h + e)}q${-e} 0 ${-e} ${-e}V${n(h)}H${n(-a + e)}q${-e} 0 ${-e} ${-e}V${n(-h + e)}q0 ${-e} ${e} ${-e}H${n(-h)}V${n(-a + e)}q0 ${-e} ${e} ${-e}Z`;

/** Steuerkreuz, A/B, Select/Start, Lautsprecher und bei GBA L/R */
export function konturBedienung(d: Design, l: Lage): string {
  const c = d.kontur!, { k, K, A, B, Se, St, arm, halb, r, w, h } = l;
  const rand = `stroke="${c.linie}" stroke-width="${c.strich}"`;
  const pop = d.id === 'pop', tuerkis = d.id === 'tuerkis', klassik = d.id === 'klassik';
  let s = '';

  // Lautsprecher
  const sx = 0.677 * w, sy = Math.min(Se.y + 30 * k, h - 74 * k), v = { x: 23 * k, y: 51 * k };
  for (let i = 0; i < 6; i++) {
    const x = sx + i * 18 * k, y = sy - i * 8.2 * k, zug = `M${n(x)} ${n(y)}l${n(v.x)} ${n(v.y)}`;
    if (tuerkis) s += `<path d="${zug}" stroke="${c.schlitz}" stroke-width="${n(8.5 * k)}"/><path d="${zug}" stroke="#7D706C" stroke-width="${n(2 * k)}"/>`;
    else if (pop) s += `<path d="${zug}" stroke="${c.linie}" stroke-width="${n(8 * k)}"/><path d="${zug}" stroke="${d.css.koerper}" stroke-width="${n(4 * k)}"/>`;
    else s += `<path d="${zug}" stroke="${c.licht}" stroke-width="${n(8 * k)}" opacity=".55" transform="translate(1.6 1)"/><path d="${zug}" stroke="${c.schlitz}" stroke-width="${n(7 * k)}"/>`;
  }
  s = `<g stroke-linecap="round" fill="none">${s}</g>`;

  // Steuerkreuz
  let kreuz = '', basis = '';
  if (c.kreuzForm === 'kreis') {
    basis = `<circle r="${n(arm + 11 * k)}" fill="${c.mulde}" ${rand}/>`;
    kreuz = `<path d="${kreuzPfad(arm - 3 * k, halb - 2 * k, 3)}" fill="${c.kreuz}" ${rand}/>
      <path d="M${n(-halb + 7)} ${n(-arm + 13)}v-5h${n(2 * halb - 14)}v5M${n(-arm + 9)} ${n(-halb + 12)}v-5h${n(arm - halb - 10)}M${n(halb + 2)} ${n(-halb + 7)}h${n(arm - halb - 11)}v5" fill="none" stroke="${c.licht}" stroke-width="${n(3 * k)}"/>
      <circle r="${n(12 * k)}" fill="${c.kreuzMitte}" ${rand}/><path d="M${n(2 * k)} ${n(-6 * k)}a${n(6 * k)} ${n(6 * k)} 0 1 0 0 ${n(12 * k)}" fill="none" stroke="${c.licht}" stroke-width="${n(2.6 * k)}"/>`;
  } else if (c.kreuzForm === 'hart') {
    const pf = (g: number) => `<path transform="rotate(${g}) translate(0 ${n(-arm + 17 * k)})" d="M${n(-5 * k)} ${n(4.5 * k)}L0 ${n(-6 * k)}L${n(5 * k)} ${n(4.5 * k)}Z" fill="${c.kreuzMitte}"/>`;
    kreuz = `<path d="${kreuzPfad(arm + 2, halb + 3, 6)}" fill="${c.linie}"/><path d="${kreuzPfad(arm - 5 * k, halb - 3 * k, 4)}" fill="none" stroke="${c.knopf}" stroke-width="2.4"/>
      <path d="${kreuzPfad(arm - 5 * k, halb - 3 * k, 4)}" fill="none" stroke="${d.css.koerper}" stroke-width="2.4" clip-path="url(#halb)"/>
      ${[0, 90, 180, 270].map(pf).join('')}<circle r="${n(6.5 * k)}" fill="${c.kreuzMitte}"/>`;
  } else {
    basis = `<circle r="${n(arm + 10 * k)}" fill="url(#mulde)"/>`;
    const rille = [0, 90, 180, 270].map((g) => `<g transform="rotate(${g})" stroke="#FFFFFF" stroke-opacity=".16" stroke-width="${n(2.6 * k)}" stroke-linecap="round">${[0, 7, 14].map((q) => `<path d="M${n(-9 * k)} ${n(-arm + (11 + q) * k)}h${n(18 * k)}"/>`).join('')}</g>`).join('');
    kreuz = `<path d="${kreuzPfad(arm, halb, 5)}" transform="translate(0 4)" fill="#000" opacity=".28"/><path d="${kreuzPfad(arm, halb, 5)}" fill="${c.kreuz}"/>
      <path d="${kreuzPfad(arm - 1.2, halb - 1.2, 4)}" fill="none" stroke="#FFFFFF" stroke-opacity=".17" stroke-width="1.6"/>${rille}<circle r="${n(12.5 * k)}" fill="${c.kreuzMitte}"/>`;
  }
  s += an(K, `${basis}<g id="kreuz">${kreuz}</g>`);

  // A und B
  const strecke = `M${n(B.x)} ${n(B.y)}L${n(A.x)} ${n(A.y)}`;
  if (c.abForm === 'pille') {
    if (tuerkis) s += `<path d="${strecke}" stroke="${c.linie}" stroke-width="${n(2 * r + 22 * k + 2 * c.strich)}" stroke-linecap="round"/>`;
    s += `<path d="${strecke}" stroke="${c.mulde}" stroke-width="${n(2 * r + 22 * k)}" stroke-linecap="round"/>`;
  }
  const knopf = (t: 'a' | 'b', p: P) => {
    const q = r + (c.abForm === 'einzeln' ? 1.5 * k : 0);
    let unten = '', innen = '';
    if (pop) { unten = `<circle cx="-3" cy="5" r="${n(q)}" fill="${c.linie}"/>`;
      innen = `<circle r="${n(q)}" fill="${c.knopf}" ${rand}/><path d="M${n(-q * 0.3)} ${n(-q * 0.8)}A${n(q * 0.86)} ${n(q * 0.86)} 0 0 1 ${n(q * 0.8)} ${n(q * 0.3)}" fill="none" stroke="${c.knopfGlanz}" stroke-width="3" stroke-linecap="round"/>`; }
    else if (tuerkis) innen = `<circle r="${n(q)}" fill="${c.knopf}" ${rand}/><path d="M${n(q * 0.72)} ${n(q * 0.1)}A${n(q * 0.72)} ${n(q * 0.72)} 0 0 1 ${n(-q * 0.5)} ${n(q * 0.52)}" fill="none" stroke="#CC3D26" stroke-width="${n(4 * k)}"/>
      <path d="M${n(-q * 0.66)} ${n(q * 0.16)}A${n(q * 0.68)} ${n(q * 0.68)} 0 0 1 ${n(q * 0.6)} ${n(-q * 0.32)}" fill="none" stroke="${c.knopfGlanz}" stroke-width="${n(3.4 * k)}"/>`;
    else { unten = `<circle r="${n(q + 5 * k)}" fill="url(#mulde)"/><circle cy="4" r="${n(q)}" fill="#000" opacity=".28"/>`;
      innen = `<circle r="${n(q)}" fill="${c.knopf}"/><circle r="${n(q)}" fill="url(#woelbung)"/>${klassik ? '' : wort(t.toUpperCase(), 0, 0, 15 * k, '#B9ABD8', 1.8)}`; }
    return an(p, `${unten}<g class="taste" data-taste="${t}">${innen}</g>`);
  };
  s += knopf('b', B) + knopf('a', A);
  if (d.id !== 'lila') for (const [t, p] of [['B', B], ['A', A]] as const) {
    if (pop) s += an({ x: p.x + 6 * k, y: p.y + 45 * k }, `<circle r="${n(9.5 * k)}" fill="${c.licht}" ${rand}/>${wort(t, 0, 0, 8.5 * k, c.linie, 2.2)}`);
    else s += an({ x: p.x + 22 * k, y: p.y + (tuerkis ? 54 : 48) * k }, wort(t, 0, 0, 11 * k, c.text), WINKEL);
  }

  // Select und Start
  for (const [t, p] of [['select', Se], ['start', St]] as const) {
    const b = 27 * k, q = 7 * k;
    let m = '', davor = '';
    if (tuerkis) m = rund(-b, -q - 1, 2 * b, 2 * q + 2, q + 1, `fill="${c.pille}" ${rand}`) + `<path d="M${n(-b + 9)} -2.5H${n(b * 0.35)}M${n(b * 0.55)} -2.5H${n(b - 8)}" stroke="#fff" stroke-width="${n(2.8 * k)}"/>`;
    else if (pop) { davor = rund(-b - 4, -q + 5, 2 * b, 2 * q, q, `fill="${c.linie}"`); m = rund(-b, -q, 2 * b, 2 * q, q, `fill="${c.pille}" ${rand}`); }
    else { davor = rund(-b - 5 * k, -q - 4 * k, 2 * b + 10 * k, 2 * q + 8 * k, q + 4 * k, `fill="${c.mulde}"`); m = rund(-b, -q + 2, 2 * b, 2 * q, q, 'fill="#000" opacity=".25"') + rund(-b, -q, 2 * b, 2 * q, q, `fill="${c.pille}"`) + `<path d="M${n(-b + 8)} ${n(-q + 3.5)}H${n(b - 8)}" stroke="#fff" stroke-opacity=".3" stroke-width="2" stroke-linecap="round"/>`; }
    s += an(p, `${davor}<g class="taste" data-taste="${t}">${m}</g>${wort(t.toUpperCase(), 0, 22 * k, 9.5 * k, c.text)}`, WINKEL);
  }

  // Schultertasten
  if (l.gba) for (const t of ['l', 'r'] as const) {
    const b = 94 * k, x = t === 'l' ? 8 : w - 8 - b;
    const hart = pop ? rund(x - 3, 8, b, 38, 12, `fill="${c.linie}"`) : '';
    const farbe = pop ? c.pille : klassik ? '#85857F' : c.kreuz;
    s += `${hart}<g class="taste" data-taste="${t}">${rund(x, 4, b, 38, 12, `fill="${farbe}" ${rand}`)}
      <path d="M${n(x + 14)} 10.5H${n(x + b - 14)}" stroke="${pop ? c.licht : '#fff'}" stroke-opacity="${tuerkis || pop ? 1 : 0.3}" stroke-width="2.6" stroke-linecap="round"/>${wort(t.toUpperCase(), x + b / 2, 25, 13, pop ? c.linie : '#FFFFFF')}</g>`;
  }
  return `<defs><clipPath id="halb"><path d="M-99 99L99 -99H-99Z" transform="rotate(180)"/></clipPath>
    <linearGradient id="mulde" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#000" stop-opacity=".2"/><stop offset=".5" stop-color="#000" stop-opacity=".07"/><stop offset="1" stop-color="#fff" stop-opacity=".3"/></linearGradient>
    <radialGradient id="woelbung" cx=".36" cy=".3" r=".8"><stop stop-color="#fff" stop-opacity=".34"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></radialGradient></defs>${s}`;
}

/** Gehäuse hinter allem: Kanten, Schalterleiste und Schmuck. `leiste` = Unterkante der OFF/ON-Leiste. */
export function konturGehaeuse(d: Design, w: number, h: number, oben: number, unten: number): string {
  const c = d.kontur!, leiste = oben + 46, l = `stroke="${c.linie}" stroke-width="${c.strich}" fill="none"`;
  const ecke = `M${n(w * 0.42)} ${n(h)}L${n(w)} ${n(h - unten - w * 0.3)}V${n(h)}Z`;
  const phones = (farbe: string) => { const y = h - unten - 14, x = w * 0.45;
    return `<path d="M${n(x - 12)} ${n(y)}V${n(h)}M${n(x)} ${n(y)}V${n(h)}M${n(x + 12)} ${n(y)}V${n(h)}" stroke="${c.linie}" stroke-width="${d.id === 'tuerkis' ? 5 : 2}"/>${rund(x - 30, y - 8, 60, 16, 8, `fill="${farbe}" stroke="${c.linie}" stroke-width="${c.strich}"`)}`; };
  let s = '';
  if (d.id === 'tuerkis') {
    s = `<path d="${ecke}" fill="${c.mulde}"/><path d="M${n(w * 0.1)} 0V${leiste}M${n(w * 0.9)} 0V${leiste}M0 ${leiste - 2}H${n(w)}" ${l}/>
      <path d="M${n(w * 0.1 - 5)} 0V${leiste - 5}M${n(w * 0.9 - 5)} 0V${leiste - 5}M9 ${leiste + 3}H${n(w)}M5 ${leiste + 3}V${n(h * 0.8)}M5 ${n(h * 0.82)}v14" stroke="#fff" stroke-width="4" fill="none"/>
      <path d="M${n(w * 0.17 + 8)} 0V${leiste - 24}m11 0V0m11 0V${leiste - 24}" ${l}/>${phones(c.mulde)}`;
  } else if (d.id === 'pop') {
    const farben = ['#0D0B0A', '#1BA5BF', '#E8688F', '#EFB32A', '#EFB32A', '#0AA648', '#1BA5BF', '#1BA5BF', '#E8688F'], b = (w * 0.62) / 9, y = oben + 3;
    s = `<rect width="${n(w)}" height="${y + 40}" fill="#FF6426"/>${farben.map((f, i) => `<rect x="${n(w * 0.19 + i * b)}" y="-3" width="${n(b)}" height="${y + 30}" fill="${f}" stroke="#0D0B0A" stroke-width="1.6"/>`).join('')}
      <path d="M1.2 ${h + 9}V${y + 22}q0 -22 22 -22H${n(w - 23)}q22 0 22 22V${h + 9}Z" fill="${d.css.koerper}" ${l.replace('fill="none"', '')}/>
      <path d="M4.5 ${n(h)}V${y + 24}q0 -19 19 -19" fill="none" stroke="#E8688F" stroke-width="4"/><path d="M26 ${y + 4}H${n(w - 24)}q19 0 19 19V${n(h)}" fill="none" stroke="${c.licht}" stroke-width="3"/>
      <path d="M1 ${leiste - 3}H${n(w - 1)}M${n(w * 0.86)} ${y}V${leiste - 3}" ${l}/><circle cx="${n(w * 0.93)}" cy="${n((y + leiste) / 2)}" r="7" ${l}/>${phones(c.licht)}`;
  } else {
    const licht = `stroke="${c.licht}" stroke-width="1.6" fill="none"`;
    if (d.id === 'lila') s = platine(w, h);
    else s = `<path d="${ecke}" fill="#000" opacity=".05"/>`;
    s += `<path d="M${n(w * 0.1)} 0V${leiste}M${n(w * 0.9)} 0V${leiste}M0 ${leiste - 2}H${n(w)}" stroke="${c.linie}" stroke-width="3" opacity=".75"/><path d="M${n(w * 0.1 + 2.4)} 0V${leiste - 4}M${n(w * 0.9 + 2.4)} 0V${leiste - 4}M0 ${leiste + 0.6}H${n(w)}" ${licht}/>${phones(d.css.schalter)}`;
  }
  return `<svg width="${n(w)}" height="${n(h)}" aria-hidden="true">${s}</svg>`;
}

/** Durchsichtiges Gehäuse: Platine mit Leiterbahnen, Chips und Schrauben, die leicht durchscheinen */
function platine(w: number, h: number) {
  let bahnen = '', punkte = '';
  for (let i = 0; i < 26; i++) { // fester Ablauf statt Zufall: sieht jedes Mal gleich aus
    const x = (i * 71) % w, y = h * 0.42 + ((i * 137) % (h * 0.56)), a = 24 + ((i * 29) % 60), b = 12 + ((i * 17) % 26), re = i % 2 ? 1 : -1;
    bahnen += `M${n(x)} ${n(y)}h${n(a * re)}l${n(b * re)} ${n(b)}v${n(a * 0.7)}`;
    punkte += `<circle cx="${n(x)}" cy="${n(y)}" r="3.4"/><circle cx="${n(x + (a + b) * re)}" cy="${n(y + b + a * 0.7)}" r="3.4"/>`;
  }
  const chip = (x: number, y: number, b: number, hh: number) => `<g transform="translate(${n(x)} ${n(y)})"><path d="${Array.from({ length: Math.floor(b / 9) }, (_, i) => `M${5 + i * 9} -5V${hh + 5}`).join('')}" stroke="#C9BDEB" stroke-width="3" opacity=".5"/><rect width="${n(b)}" height="${hh}" rx="3" fill="#2A1D50" opacity=".75"/><circle cx="8" cy="8" r="2.5" fill="#8C74C9"/></g>`;
  const schraube = (x: number, y: number) => `<g transform="translate(${n(x)} ${n(y)})" opacity=".8"><circle r="8" fill="#9C88CC"/><circle r="8" fill="none" stroke="#3B2870" stroke-width="1.5"/><path d="M-5 -3L5 3M5 -3L-5 3" stroke="#3B2870" stroke-width="2.2"/></g>`;
  return `<defs><linearGradient id="lila" x1="0" y1="0" x2=".5" y2="1"><stop stop-color="#8E6FD0"/><stop offset=".5" stop-color="#7455B6"/><stop offset="1" stop-color="#5B3F9C"/></linearGradient></defs>
    <rect width="${n(w)}" height="${n(h)}" fill="url(#lila)"/><path d="M14 ${n(h * 0.4)}H${n(w - 14)}V${n(h * 0.86)}l-34 34H14Z" fill="#3F6E6A" opacity=".34"/>
    <g opacity=".5"><path d="${bahnen}" stroke="#A9D0C0" stroke-width="2" fill="none" opacity=".55"/><g fill="#D9C98A" opacity=".75">${punkte}</g></g>
    ${chip(w * 0.43, h * 0.63, 74, 40)}${chip(w * 0.06, h * 0.85, 92, 26)}<circle cx="${n(w * 0.84)}" cy="${n(h * 0.9)}" r="${n(w * 0.13)}" fill="#2A1D50" opacity=".4"/><circle cx="${n(w * 0.84)}" cy="${n(h * 0.9)}" r="${n(w * 0.05)}" fill="#8C74C9" opacity=".45"/>
    ${schraube(20, h * 0.6)}${schraube(w - 20, h * 0.61)}${schraube(22, h - 44)}<path d="M${n(w * 0.62)} 0L${n(w * 0.2)} ${n(h)}H${n(w * 0.36)}L${n(w * 0.78)} 0Z" fill="#fff" opacity=".055"/>`;
}

/** Schriftzug "GAME BOY" im Stil des Designs */
export function konturSchriftzug(d: Design, hoehe: number, bibliothek = false): string {
  const c = d.kontur!, bunt = ['#FF5C7A', '#FFC145', '#6FE07F', '#5CC8FF', '', '#FF9F4A', '#C79BFF', '#FFE45C'];
  const dunkel = bibliothek ? d.css.dunkel : c.linie;
  if (d.id === 'pop') { const f = (b: number, farbe: string) => buchstaben('GAME BOY', b, () => farbe, 3.4); return rahmen(`${f(6.2, '#0D0B0A').svg}${f(2.7, bibliothek ? '#E8688F' : '#F3E8BF').svg}`, f(6.2, '').breite, hoehe, 0); }
  const farbe = (i: number) => (d.id === 'lila' && !bibliothek ? bunt[i] : d.id === 'klassik' ? c.text : dunkel);
  const s = buchstaben('GAME BOY', d.id === 'tuerkis' ? 3 : 2.7, farbe, 2.6);
  return rahmen(s.svg, s.breite, hoehe, d.id === 'klassik' ? -12 : 0);
}
const rahmen = (svg: string, b: number, hoehe: number, schief: number) =>
  `<svg class="text" role="img" aria-label="GAME BOY" height="${hoehe}" width="${n(((b + 8) * hoehe) / 17)}" viewBox="-3 -3.5 ${n(b + 8)} 17"><g transform="${schief ? `translate(2.4 0) skewX(${schief})` : ''}">${svg}</g></svg>`;
