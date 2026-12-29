/** Originalauflösung der Bildschirme in Pixeln. */
export const BILD = { gb: [160, 144], gba: [240, 160] } as const;

export type System = 'gb' | 'gba';

export function systemAusName(name: string): System | null {
  const endung = name.toLowerCase().split('.').pop();
  return endung === 'gba' ? 'gba' : endung === 'gb' || endung === 'gbc' ? 'gb' : null;
}
