import './style.css';
import { bibliothek } from './bibliothek';
import { verbindeTasten } from './eingabe';
import { taste, tonWecken } from './emulator';
import { beschrifte, zeichneGeraet } from './geraet';
import { menueEinrichten, spielen } from './spiel';
import type { System } from './masse';

beschrifte();
zeichneGeraet('gb');
window.addEventListener('resize', () => zeichneGeraet((document.body.dataset.system as System) || 'gb'));

menueEinrichten(verbindeTasten(document.getElementById('bedienung')!, taste));
bibliothek(spielen);

for (const ereignis of ['pointerdown', 'pointerup', 'touchend', 'click'])
  document.addEventListener(ereignis, tonWecken, { capture: true, passive: true });

// Offline-Betrieb (nur in der fertigen App, nicht beim Entwickeln)
if (import.meta.env.PROD && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
