import './style.css';
import { bibliothek } from './bibliothek';
import { designwahl } from './designwahl';
import { verbindeTasten } from './eingabe';
import { taste, tonWecken } from './emulator';
import { festhalten } from './flaeche';
import { menueEinrichten, spielen } from './spiel';
import { symboleEinsetzen } from './symbole';

festhalten();
symboleEinsetzen();
designwahl(); // zeichnet das Gerät im gewählten Design
menueEinrichten(verbindeTasten(document.getElementById('bedienung')!, taste));
bibliothek(spielen);

for (const ereignis of ['pointerdown', 'pointerup', 'touchend', 'click'])
  document.addEventListener(ereignis, tonWecken, { capture: true, passive: true });

// Offline-Betrieb (nur in der fertigen App, nicht beim Entwickeln)
if (import.meta.env.PROD && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
