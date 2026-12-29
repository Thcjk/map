import { expect, test } from 'vitest';
import { anzeige, finde, kurz } from '../src/cover';
import { entpacke, packe } from '../src/sicherung';
import { Takt } from '../src/takt';

test('Cover: Titel säubern und den richtigen Namen finden', () => {
  expect(kurz('Pokemon Pinball - Ruby & Sapphire (U) [!]')).toBe('Pokemon Pinball - Ruby & Sapphire');
  const namen = ['Pokemon Pinball - Ruby _ Sapphire (Japan)', 'Pokemon Pinball - Ruby _ Sapphire (USA)', 'Pokemon Pinball (USA)', 'Pokemon - Ruby Version (USA)',
    'Super Mario Land (World)', 'Super Mario Land 2 - 6 Golden Coins (USA, Europe)', 'Tetris (Beta)', 'Tetris (World)'];
  expect(finde('Pokemon Pinball - Ruby & Sapphire (U)', namen)[0].name).toBe('Pokemon Pinball - Ruby _ Sapphire (USA)');
  expect(finde('Pokémon Ruby', namen)[0].name).toBe('Pokemon - Ruby Version (USA)');
  expect(finde('Super Mario Land', namen)[0].name).toBe('Super Mario Land (World)');
  expect(finde('tetris', namen)[0].name).toBe('Tetris (World)');
  expect(finde('Super Mario Land 3', namen)[0].wert).toBeLessThan(0.85);
  expect(finde('Mein Hobbyspiel', namen)).toEqual([]);
});

const lauf = (t: Takt, hz: number) => { let n = 0; for (let i = 0; i < hz * 2; i++) n += t.schritte(1000 / hz); return n / 2; };
test('Takt: immer 60 Schritte pro Sekunde, egal wie oft gezeichnet wird', () => {
  for (const hz of [30, 60, 90, 120]) expect(Math.abs(lauf(new Takt(), hz) - 60)).toBeLessThanOrEqual(1);
  const schnell = new Takt(); schnell.tempo = 3;
  expect(Math.abs(lauf(schnell, 30) - 180)).toBeLessThanOrEqual(2);
});
test('Takt: nach einer Pause wird nichts nachgeholt', () => { expect(new Takt().schritte(60_000)).toBe(1); });

test('Sicherung: hin und zurück, fremde Dateien werden abgelehnt', () => {
  const s = [{ schluessel: '0123456789abcdef/sram', daten: new Uint8Array([1, 2, 3]).buffer, zeit: 5 }, { schluessel: '../boese', daten: new Uint8Array(1).buffer, zeit: 5 }];
  expect(entpacke(packe(s))).toEqual([s[0]]);
  expect(() => entpacke(new Uint8Array(20))).toThrow('keine Sicherung');
});

test('Titel schön anzeigen', () => {
  expect(anzeige('Legend of Zelda, The - The Minish Cap (USA)')).toBe('The Legend of Zelda: The Minish Cap');
  expect(anzeige('Need for Speed - Underground 2 (E)')).toBe('Need for Speed: Underground 2');
  expect(anzeige('Tetris')).toBe('Tetris');
});
