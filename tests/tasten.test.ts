import { expect, test } from 'vitest';
import { aOderB, richtungen, TastenZustand } from '../src/tasten';
import { systemAusName } from '../src/emulator';

test('Steuerkreuz: gerade, diagonal, Mitte', () => {
  expect(richtungen(40, 5, 10)).toEqual(['rechts']);
  expect(richtungen(-3, -40, 10)).toEqual(['hoch']);
  expect(richtungen(-30, 30, 10)).toEqual(['links', 'runter']);
  expect(richtungen(3, 3, 10)).toEqual([]);
});
test('A und B: Rollen über die Mitte drückt beide', () => {
  const a = { x: 100, y: 0 }, b = { x: 0, y: 0 };
  expect(aOderB({ x: 5, y: 0 }, a, b)).toEqual(['b']);
  expect(aOderB({ x: 50, y: 0 }, a, b)).toEqual(['a', 'b']);
  expect(aOderB({ x: 90, y: 0 }, a, b)).toEqual(['a']);
});
test('Zwei Finger auf derselben Taste: erst los, wenn beide weg sind; Notbremse löst alles', () => {
  const log: string[] = [];
  const z = new TastenZustand((t, an) => log.push((an ? '+' : '-') + t));
  z.setze(1, ['a']); z.setze(2, ['a', 'b']); z.loslassen(1);
  expect(log).toEqual(['+a', '+b']);
  z.allesLos(); z.loslassen(2);
  expect(log).toEqual(['+a', '+b', '-a', '-b']);
});
test('System aus der Dateiendung', () => {
  expect(systemAusName('X.GBA')).toBe('gba');
  expect(systemAusName('x.gbc')).toBe('gb');
  expect(systemAusName('x.zip')).toBeNull();
});
