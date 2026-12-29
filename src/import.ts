// Macht aus einer gewählten Datei (.gb, .gbc, .gba oder .zip) eine Liste von Spielen. Ohne Browser-Speicher, gut testbar.
import { unzipSync } from 'fflate';
import { systemAusName, type System } from './emulator';

export interface Rom { titel: string; endung: string; system: System; daten: Uint8Array }

const MAX = 32 * 1024 * 1024; // grösstes GBA-Modul: 32 MB

export function leseDatei(name: string, daten: Uint8Array): Rom[] {
  if (/\.zip$/i.test(name)) {
    let inhalt: Record<string, Uint8Array>;
    try {
      inhalt = unzipSync(daten, {
        filter: (f) => systemAusName(f.name) !== null && !f.name.startsWith('__MACOSX') && f.originalSize <= MAX,
      });
    } catch {
      throw new Error(`«${name}» lässt sich nicht entpacken.`);
    }
    const roms = Object.entries(inhalt).map(([n, d]) => rom(n, d));
    if (!roms.length) throw new Error(`In «${name}» ist kein Spiel (.gb, .gbc, .gba).`);
    return roms;
  }
  return [rom(name, daten)];
}

function rom(pfad: string, daten: Uint8Array): Rom {
  const name = pfad.split('/').pop()!;
  const system = systemAusName(name);
  if (!system) throw new Error(`«${name}» ist keine .gb-, .gbc-, .gba- oder .zip-Datei.`);
  if (daten.length < 512 || daten.length > MAX) throw new Error(`«${name}» hat keine gültige Grösse.`);
  const punkt = name.lastIndexOf('.');
  return { titel: name.slice(0, punkt) || name, endung: name.slice(punkt + 1).toLowerCase(), system, daten };
}
