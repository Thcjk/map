// Dialog «Design»: kleine Vorschau antippen, das Design wechselt sofort (auch im laufenden Spiel).
import { el } from './bild';
import { DESIGNS, designMitId, type Design } from './designs';
import { flaecheSetzen } from './flaeche';
import { setzeDesign, zeichneGeraet } from './geraet';
import type { System } from './masse';

const gewaehlt = () => designMitId(localStorage.getItem('design')).id;

/** Neu zeichnen: beim Start, beim Wechsel und wenn sich der Bildschirm ändert */
export function zeichnen() {
  flaecheSetzen();
  zeichneGeraet((document.body.dataset.system as System) || 'gb');
}

/** Winziges Gerät in den Farben des Designs */
function vorschau({ css, kontur }: Design) {
  const f = (name: string, sonst: string) => css[name] ?? sonst;
  const knopf = kontur?.knopf ?? '#85002F', linie = kontur?.linie ?? '#C0BBA1';
  const schirm = f('leer', '#80C99B').match(/#\w{6}/g)!.pop();
  return `<svg viewBox="0 0 60 92" aria-hidden="true"><rect x="1.5" y="1.5" width="57" height="89" rx="9" fill="${f('koerper', '#F2EFD0')}" stroke="${linie}" stroke-width="1.5"/>
    <path d="M9 11H51a3 3 0 0 1 3 3V38a9 9 0 0 1-9 9H9a3 3 0 0 1-3-3V14a3 3 0 0 1 3-3Z" fill="${f('rahmen', '#360E31')}"/><rect x="13" y="16" width="35" height="26" fill="${schirm}"/>
    <path d="M14 57h6v6h6v6h-6v6h-6v-6H8v-6h6Z" fill="${kontur?.kreuz ?? '#360E31'}"/><circle cx="38" cy="68" r="5" fill="${knopf}"/><circle cx="49" cy="62" r="5" fill="${knopf}"/>
    <path d="M22 83l7-3M32 83l7-3" stroke="${kontur?.pille ?? '#360E31'}" stroke-width="2.6" stroke-linecap="round"/></svg>`;
}

export function designwahl() {
  const dialog = document.getElementById('designs') as HTMLDialogElement;
  const auswahl = document.getElementById('auswahl')!;
  const knoepfe = DESIGNS.map((d) => {
    const k = el('button', '') as HTMLButtonElement;
    k.innerHTML = vorschau(d);
    k.append(el('span', '', d.name));
    k.onclick = () => { localStorage.setItem('design', d.id); setzeDesign(d.id); zeichnen(); markieren(); };
    return k;
  });
  const markieren = () => knoepfe.forEach((k, i) => k.setAttribute('aria-pressed', String(DESIGNS[i].id === gewaehlt())));
  auswahl.replaceChildren(...knoepfe);
  markieren();
  for (const id of ['design', 'm-design']) document.getElementById(id)!.onclick = () => dialog.showModal();
  dialog.addEventListener('click', (e) => {
    const daneben = e.target === dialog && e.clientY < dialog.getBoundingClientRect().top;
    if (daneben || (e.target as Element).id === 'design-fertig') dialog.close();
  });
  setzeDesign(gewaehlt());
  zeichnen();
  window.addEventListener('resize', zeichnen);
}
