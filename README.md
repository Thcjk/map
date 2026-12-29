# Taschenkonsole

Emulator als Web-App fürs iPhone (Hochformat) für Game Boy, Game Boy Color und Game Boy Advance.
Stand: **Prototyp (Schritt 1 von 4)**. App: https://thcjk.github.io/map/

## Befehle
- `npm install`, dann `npm run dev`: App lokal starten
- `npm test`: Tests der Tastenlogik
- `npm run build`: fertige App nach `dist/`

## Lizenzen
| Teil | Lizenz | Quelle |
|---|---|---|
| Diese App | GPL-3.0-or-later | dieses Repo |
| EmulatorJS 4.2.3 | GPL-3.0 | https://github.com/EmulatorJS/EmulatorJS |
| Kern gambatte (GB/GBC) | GPL-2.0 | https://github.com/EmulatorJS/gambatte-libretro |
| Kern mGBA (GBA) | MPL-2.0 | https://github.com/EmulatorJS/mgba |
| RetroArch (in beiden Kernen enthalten) | GPL-3.0 | https://github.com/EmulatorJS/RetroArch |

Volltexte liegen in `vendor/`. Die Kerne sind unveränderte Dateien aus den npm-Paketen
`@emulatorjs/core-gambatte` und `@emulatorjs/core-mgba` 4.2.3.

### Testspiele (nur im Prototyp, werden in Schritt 3 entfernt)
- **µCity** (GBC) von Antonio Niño Díaz: Code GPL-3.0-or-later, Grafik und Musik CC BY-SA 4.0,
  GBT Player BSD-2-Clause. Unverändert gebaut aus https://github.com/AntonioND/ucity,
  Commit `71fb08e7ca53fe4228e66316968d9c6bea3439ba`.
- **Sternenfang** (GBA): eigenes Testspiel (MIT), Quellcode in `homebrew/sternenfang/`.

Kommerzielle Spiele und BIOS-Dateien sind nicht enthalten.
