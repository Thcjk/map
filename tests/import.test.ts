import { expect, test } from 'vitest';
import { zipSync } from 'fflate';
import { leseDatei } from '../src/import';

const rom = new Uint8Array(1024).fill(7);
test('einzelne Datei', () => {
  expect(leseDatei('Mein. Spiel.GBC', rom)[0]).toMatchObject({ titel: 'Mein. Spiel', endung: 'gbc', system: 'gb' });
});
test('ZIP: nur Spiele, auch aus Unterordnern', () => {
  const zip = zipSync({ 'ordner/a.gba': rom, 'b.gb': rom, 'lies.txt': rom, '__MACOSX/._a.gba': rom });
  expect(leseDatei('x.zip', zip).map((r) => r.titel + r.system).sort()).toEqual(['agba', 'bgb']);
});
test('verständliche Fehler', () => {
  expect(() => leseDatei('x.txt', rom)).toThrow('keine .gb');
  expect(() => leseDatei('x.zip', rom)).toThrow('entpacken');
  expect(() => leseDatei('x.zip', zipSync({ 'a.txt': rom }))).toThrow('kein Spiel');
  expect(() => leseDatei('x.gba', new Uint8Array(3))).toThrow('Grösse');
});
