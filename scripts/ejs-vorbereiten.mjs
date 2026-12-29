// Stellt EmulatorJS für die App bereit (Ergebnis: public/ejs, nicht im Repo).
// Die Quelldateien liegen unverändert in vendor/. Der EmulatorJS-Lader erwartet eine
// zusammengefasste Datei "emulator.min.js"; wir hängen die Skripte in seiner Reihenfolge aneinander.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';

const ziel = 'public/ejs';
const skripte = ['emulator', 'nipplejs', 'shaders', 'storage', 'gamepad', 'GameManager', 'socket.io.min', 'compression'];

rmSync(ziel, { recursive: true, force: true });
mkdirSync(`${ziel}/cores/reports`, { recursive: true });
writeFileSync(`${ziel}/emulator.min.js`, skripte.map((s) => readFileSync(`vendor/emulatorjs/src/${s}.js`, 'utf8')).join('\n;\n'));
cpSync('vendor/emulatorjs/emulator.css', `${ziel}/emulator.min.css`);
cpSync('vendor/emulatorjs/loader.js', `${ziel}/loader.js`);
cpSync('vendor/emulatorjs/LICENSE', `${ziel}/LICENSE.txt`);
cpSync('vendor/emulatorjs/compression', `${ziel}/compression`, { recursive: true });
for (const kern of ['gambatte', 'mgba']) {
  cpSync(`vendor/cores/${kern}-legacy-wasm.data`, `${ziel}/cores/${kern}-legacy-wasm.data`);
  cpSync(`vendor/cores/${kern}.json`, `${ziel}/cores/reports/${kern}.json`);
  cpSync(`vendor/cores/LICENSE-${kern}.txt`, `${ziel}/cores/LICENSE-${kern}.txt`);
}
