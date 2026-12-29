/** Zeichnet ein Bild auf höchstens `max` Pixel Kantenlänge; so bleibt der Speicher klein. */
export async function zeichne(blob: Blob, max: number) {
  const url = URL.createObjectURL(blob);
  try {
    const bild = new Image();
    bild.src = url;
    await bild.decode();
    const f = Math.min(1, max / Math.max(bild.naturalWidth, bild.naturalHeight));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(bild.naturalWidth * f));
    c.height = Math.max(1, Math.round(bild.naturalHeight * f));
    c.getContext('2d')!.drawImage(bild, 0, 0, c.width, c.height);
    return c;
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Texte immer als Text einsetzen (append), nie als HTML: So können Dateinamen nichts einschleusen. */
export function el(art: string, klasse: string, ...inhalt: (Node | string)[]) {
  const e = document.createElement(art);
  e.className = klasse;
  e.append(...inhalt);
  return e;
}
