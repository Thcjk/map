# GAME BOY

Emulator als Web-App fürs iPhone (Hochformat) für Game Boy, Game Boy Color und Game Boy Advance.
App: https://thcjk.github.io/map/

## Zum Home-Bildschirm
1. Die Adresse in **Safari** öffnen.
2. Teilen-Symbol antippen, dann **«Zum Home-Bildschirm»**, dann **«Hinzufügen»**.
3. Die App über das neue Symbol öffnen. Nach dem ersten Öffnen mit Internet läuft sie auch offline.

Safari und die App auf dem Home-Bildschirm haben getrennte Speicher: Spiele immer dort importieren, wo du spielst.

## Bedienung
- **Roter Knopf +**: Spiele aus der Dateien-App importieren (`.gb`, `.gbc`, `.gba`, `.zip`). Sie bleiben auf dem Gerät.
- **Cover**: wird automatisch gesucht. Über **⋯** ein anderes suchen, ein eigenes Bild wählen, umbenennen oder löschen.
- **OFF • ON** im Spiel: Menü mit 3 Speicherplätzen, Schnellvorlauf, Ton, Neustart und Bibliothek.
- **Design**: 5 Designs zur Wahl, unten in der Bibliothek oder im Menü. Wechselt sofort, auch mitten im Spiel.
- **Automatisch gesichert** wird alle 30 Sekunden, beim App-Wechsel und im Menü. Das Spiel geht genau dort weiter.
- **Spielstände sichern** erstellt eine Datei mit allen Spielständen. Ab und zu machen: Wer die Websitedaten löscht, verliert sonst alles.

## Datenschutz
Spiele und Spielstände verlassen das Gerät nicht. Für ein Cover ruft die App das passende Bild bei GitHub ab
(Sammlung `libretro-thumbnails`); GitHub sieht dabei, welches Bild geladen wird.

## Befehle
`npm install` · `npm run dev` (lokal starten) · `npm test` · `npm run build` (nach `dist/`)

## Lizenzen
| Teil | Lizenz | Quelle |
|---|---|---|
| Diese App | GPL-3.0-or-later | dieses Repo |
| EmulatorJS 4.2.3 | GPL-3.0 | https://github.com/EmulatorJS/EmulatorJS |
| Kern gambatte (GB/GBC) | GPL-2.0 | https://github.com/EmulatorJS/gambatte-libretro |
| Kern mGBA (GBA) | MPL-2.0 | https://github.com/EmulatorJS/mgba |
| RetroArch (in beiden Kernen) | GPL-3.0 | https://github.com/EmulatorJS/RetroArch |
| Pixelify Sans (Schrift) | OFL-1.1 | https://github.com/eifetx/Pixelify-Sans |
| fflate (ZIP) | MIT | https://github.com/101arrowz/fflate |

Volltexte liegen in `vendor/`. Die Kerne sind unveränderte Dateien aus den npm-Paketen `@emulatorjs/core-*` 4.2.3.
Es werden keine Spiele und kein BIOS mitgeliefert. `homebrew/sternenfang` ist ein eigenes Testspiel (MIT) für die Entwicklung.
