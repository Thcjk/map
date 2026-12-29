# Taschenkonsole

Emulator als Web-App fürs iPhone (Hochformat) für Game Boy, Game Boy Color und Game Boy Advance.
Stand: **Prototyp mit Bibliothek**. App: https://thcjk.github.io/map/

## Spiele laden
«+ Spiel importieren» antippen und in der Dateien-App `.gb`, `.gbc`, `.gba` oder `.zip` wählen. Die Spiele bleiben
auf dem Gerät (IndexedDB) und werden nirgends hochgeladen. OFF/ON sichert den Spielstand und führt zur Bibliothek zurück.

Das Cover ist automatisch das letzte Spielbild. Über «⋯» lässt sich ein eigenes Bild aus den Fotos wählen,
umbenennen oder löschen.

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
| fflate (entpackt .zip) | MIT | https://github.com/101arrowz/fflate |
| RetroArch (in beiden Kernen enthalten) | GPL-3.0 | https://github.com/EmulatorJS/RetroArch |

Volltexte liegen in `vendor/`. Die Kerne sind unveränderte Dateien aus den npm-Paketen
`@emulatorjs/core-gambatte` und `@emulatorjs/core-mgba` 4.2.3.

### Testspiele (nur im Prototyp, werden in Schritt 3 entfernt)
- **µCity** (GBC) von Antonio Niño Díaz: Code GPL-3.0-or-later, Grafik und Musik CC BY-SA 4.0,
  GBT Player BSD-2-Clause. Unverändert gebaut aus https://github.com/AntonioND/ucity,
  Commit `71fb08e7ca53fe4228e66316968d9c6bea3439ba`.
- **Sternenfang** (GBA): eigenes Testspiel (MIT), Quellcode in `homebrew/sternenfang/`.

Kommerzielle Spiele und BIOS-Dateien sind nicht enthalten.
