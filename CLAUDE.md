# CLAUDE.md – Taschenkonsole
Der Nutzer lernt Webentwicklung: auf Deutsch (Schweizer «ss») einfach erklären, Code verständlich kommentieren.

PWA fürs iPhone, nur Hochformat: Emulator für GB/GBC (gambatte) und GBA (mgba). Vite + TypeScript, kein Backend,
GitHub Pages. EmulatorJS 4.2.3 selbst gehostet, ohne Threads. Keine Spiele/BIOS mitliefern oder verlinken.

## Schritte (nach 1 und 2 stoppen, der Nutzer testet)
1. Prototyp: Testspiele, Ton, eigene Tasten (fertig, iPhone-Test des Nutzers offen)
2. Design nach Vorlage (nur SVG/CSS), Screenshots 375x667, 393x852, 440x956 vergleichen;
   Spielbild auf Gerätepixel ausrichten (Canvas läuft jetzt mit CSS-Pixeln)
3. Bibliothek (IndexedDB, .zip) ist auf Wunsch vorgezogen und fertig; offen: Menü (OFF/ON), 3 Savestates, Export/Import, Offline; Testspiele entfernen
4. Tests, README, Anleitung «Zum Home-Bildschirm»

## Design
Gehäuse #F2EFD0, Schatten #DFD8BE, Rahmen/Kreuz #360E31, A/B #85002F, leerer Bildschirm #80C99B, Linien #C0BBA1.
Vorlage zeigt: OFF/ON-Leiste mit Linien oben, «DOT MATRIX WITH STEREO SOUND», Battery-Lämpchen links, Rundung unten
rechts, «A happy CHILDHOOD™», Kreuz links, B/A schräg auf heller Fläche, Select/Start schräg, 5+1 Schlitze, PHONES unten.

## Aufbau
- `vendor/` unveränderte EmulatorJS-Dateien und Kerne; `scripts/ejs-vorbereiten.mjs` macht daraus `public/ejs`
- `src/tasten.ts` reine Tastenlogik · `src/eingabe.ts` Pointer Events · `src/emulator.ts` Schicht um EmulatorJS
- `src/import.ts` Dateien/ZIP lesen · `src/speicher.ts` IndexedDB · `src/bibliothek.ts` Liste
- ROM-Kennung = SHA-256-Anfang; Dateiname im Emulator = Kennung, daran hängt der Spielstand
- `homebrew/sternenfang` eigenes GBA-Testspiel

## Wissen aus dem Quellcode
- Eingabe: `gameManager.functions.simulateInput(0, nr, 0|1)`; B0 Select2 Start3 hoch4 runter5 links6 rechts7 A8 L10 R11
- Spielstand: `saveSaveFiles()`, `getSaveFile()`, `getSaveFilePath()`, `loadSaveFiles()`; Savestate: `getState()`/`loadState(u8)`
- EmulatorJS-Ereignis `exit` löscht alle Spielstände (Aushängen + Abgleich) → wird in `emulator.ts` entfernt
- Ton: `Module.AL.currentCtx.audioCtx`, muss aus einem Tippen heraus `resume()` bekommen
