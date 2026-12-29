# CLAUDE.md – GAME BOY
Der Nutzer lernt Webentwicklung: auf Deutsch (Schweizer «ss») einfach erklären, Code verständlich kommentieren.

PWA fürs iPhone, nur Hochformat: Emulator für GB/GBC (gambatte) und GBA (mgba). Vite + TypeScript, kein Backend,
GitHub Pages (Haupt-Branch `claude/wander-app-pwa-x1ezcd` veröffentlicht automatisch). EmulatorJS 4.2.3 selbst
gehostet, ohne Threads. Keine Spiele/BIOS mitliefern oder verlinken.

## Stand
Fertig: 5 Designs (umschaltbar), Bibliothek mit Covern, Menü, 3 Plätze + automatisches Fortsetzen, Export/Import, Offline.
Vom Nutzer auf dem iPhone bestätigt: Ton sauber, gut spielbar (auch im Stromsparmodus). App-Symbol im Tusche-Stil seines Home-Bildschirms.

## Aufbau
- `vendor/` unveränderte EmulatorJS-Dateien und Kerne; `scripts/ejs-vorbereiten.mjs` macht daraus `public/ejs`
- `src/takt.ts` 60 Schritte/s unabhängig von der Bildrate · `src/ton.ts` durchgehende Tonausgabe (AudioWorklet)
- `src/emulator.ts` Schicht um EmulatorJS · `src/spiel.ts` laufendes Spiel, Sichern, Menü
- `src/geraet.ts` zeichnet das Gerät (SVG) und legt die Trefferflächen fest · `src/schrift.ts` Strichschrift
- Neues Design: Eintrag in `src/designs.ts` (Farben + Formen), Zeichnung in `src/kontur.ts`; `src/designwahl.ts` ist der Dialog
- Bibliothek und Menüs: retro-modern (Steckmodule, Pixel-Symbole in `src/symbole.ts`, Schrift Pixelify nur für feste Wörter ohne Zahlen)
- `src/flaeche.ts` gleicht die zu kleine Höhe aus, die iOS einer Home-Bildschirm-App meldet (fehlte genau die Statusleiste)
- `src/tasten.ts` reine Tastenlogik · `src/eingabe.ts` Pointer Events
- `src/bibliothek.ts`, `src/import.ts`, `src/speicher.ts` (IndexedDB), `src/cover.ts`, `src/sicherung.ts`
- `public/cover/*.txt` Dateinamen aus libretro-thumbnails (nur echte Dateien, keine Verknüpfungen)
- `scripts/sw.js` Service Worker, `vite.config.js` setzt Version und Dateiliste ein

## Wissen aus dem Quellcode von EmulatorJS
- Eingabe: `gameManager.functions.simulateInput(0, nr, 0|1)`; B0 Select2 Start3 hoch4 runter5 links6 rechts7 A8 L10 R11
- Ereignis `exit` löscht alle Spielstände (Aushängen + Abgleich) → wird in `emulator.ts` entfernt
- Stromsparmodus: Safari zeichnet nur 30-mal/s → ohne `takt.ts` halbes Tempo und 42 % Tonlücken
- Ton: `Module.AL`; `scheduleSourceAudio`/`updateSourceTime` werden in `ton.ts` ersetzt
- Der Kern bestimmt seine Zeichengrösse über einen ResizeObserver → `emulator.ts` meldet die Originalauflösung
- ROM-Kennung = SHA-256-Anfang = Dateiname im Emulator, daran hängen alle Spielstände
