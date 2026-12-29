// Alle Designs an einem Ort. `css` sind Farben für style.css (Gerät und Bibliothek),
// der Rest sagt der Zeichnung in kontur.ts, wie die Tasten aussehen. "original" zeichnet geraet.ts selbst.
export interface Kontur {
  linie: string; strich: number;           // Umrisslinie
  mulde: string;                           // Vertiefung um Kreuz und A/B, Ecke beim Lautsprecher
  kreuz: string; kreuzMitte: string; kreuzForm: 'kreis' | 'hart' | 'mulde';
  knopf: string; knopfGlanz: string; abForm: 'pille' | 'einzeln';
  pille: string; text: string; schlitz: string; licht: string;
}
export interface Design { id: string; name: string; css: Record<string, string>; kontur?: Kontur }

export const DESIGNS: Design[] = [
  { id: 'original', name: 'Original', css: {} },
  {
    id: 'tuerkis', name: 'Türkis',
    css: {
      koerper: '#4DC4AE', rahmen: '#82706F', rahmentext: '#514844', kante: '#514844', lampe: '#FF6A4D', schalter: '#5FA696', schaltertext: '#FFFFFF',
      leer: 'linear-gradient(120deg, transparent 22%, #EDF5DB 22% 40%, transparent 40% 62%, #EDF5DB 62% 68%, transparent 68% 72%, #EDF5DB 72% 84%, transparent 84%) #DCE9C5',
      gehaeuse: '#E8F3DA', schatten: '#C7E2D3', dunkel: '#463E3B', rot: '#E5492F', linie: '#4DC4AE', rand: '#FFFFFF', hell: '#F3F8E8', knopfgrau: '#A9DCCB',
    },
    kontur: { linie: '#514844', strich: 4, mulde: '#5FA696', kreuz: '#695D5A', kreuzMitte: '#695D5A', kreuzForm: 'kreis', knopf: '#F0563C', knopfGlanz: '#FFFFFF',
      abForm: 'pille', pille: '#695D5A', text: '#FFFFFF', schlitz: '#514844', licht: '#FFFFFF' },
  },
  {
    id: 'pop', name: 'Pop',
    css: {
      koerper: '#EFB32A', rahmen: '#7B84B8', rahmentext: '#0D0B0A', kante: '#0D0B0A', lampe: '#F6386B', schalter: '#F3E8BF', schaltertext: '#0D0B0A',
      leer: 'linear-gradient(132deg, transparent 34%, #F3E8BF 34% 66%, transparent 66%) #0D0B0A',
      gehaeuse: '#F6EBC4', schatten: '#F2C95C', dunkel: '#17130F', rot: '#E8688F', linie: '#1BA5BF', rand: '#17130F', hell: '#F6EBC4', knopfgrau: '#F2C95C', aufrot: '#17130F',
    },
    kontur: { linie: '#0D0B0A', strich: 2.4, mulde: '#D99A17', kreuz: '#0D0B0A', kreuzMitte: '#F3E8BF', kreuzForm: 'hart', knopf: '#E8688F', knopfGlanz: '#F9C3D0',
      abForm: 'einzeln', pille: '#7B84B8', text: '#0D0B0A', schlitz: '#0D0B0A', licht: '#F9DB85' },
  },
  {
    id: 'klassik', name: 'Klassik 1989',
    css: {
      koerper: '#CBC8BE', rahmen: '#6B6C7A', rahmentext: '#DAD8D2', kante: '#55565F', lampe: '#E3123F', schalter: '#96938A', schaltertext: '#F6F4EE',
      leer: '#9BAA2F',
      gehaeuse: '#DBD8CE', schatten: '#C5C1B5', dunkel: '#3B3C49', rot: '#98225A', linie: '#A7A498', rand: '#F1EFE8', hell: '#EFEDE6', knopfgrau: '#C0BCAF',
    },
    kontur: { linie: '#8F8C82', strich: 1.6, mulde: '#BDBAAF', kreuz: '#26262C', kreuzMitte: '#1C1C21', kreuzForm: 'mulde', knopf: '#98225A', knopfGlanz: '#CF7BA2',
      abForm: 'pille', pille: '#85857F', text: '#2B2F7C', schlitz: '#A19E93', licht: '#EDEBE4' },
  },
  {
    id: 'lila', name: 'Lila durchsichtig',
    css: {
      koerper: '#7657B8', rahmen: '#241F2E', rahmentext: '#C9BCE8', kante: '#17131F', lampe: '#FF3B5C', schalter: '#4E3788', schaltertext: '#E6DCFF',
      leer: 'linear-gradient(125deg, transparent 58%, #B9C3A6 58% 74%, transparent 74%) #A9B596',
      gehaeuse: '#EAE3F8', schatten: '#D2C5EE', dunkel: '#2F2350', rot: '#6A45B8', linie: '#A48FD6', rand: '#FFFFFF', hell: '#F1ECFC', knopfgrau: '#C9B9EC',
    },
    kontur: { linie: '#2B1F4D', strich: 1.6, mulde: '#5B4099', kreuz: '#2A2533', kreuzMitte: '#211D29', kreuzForm: 'mulde', knopf: '#2A2533', knopfGlanz: '#8E82A8',
      abForm: 'einzeln', pille: '#2A2533', text: '#EFE8FF', schlitz: '#2B1F4D', licht: '#B7A0EA' },
  },
];

export const designMitId = (id: string | null) => DESIGNS.find((d) => d.id === id) ?? DESIGNS[0];
