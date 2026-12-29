// Sternenfang – kleines eigenes Testspiel für den Game Boy Advance (MIT-Lizenz).
// Prüft alle zehn Tasten, den Ton und das Speichern (Rekord im SRAM).
typedef unsigned char u8; typedef unsigned short u16; typedef unsigned int u32;
#define REG16(a) (*(volatile u16 *)(a))
#define VRAM ((volatile u16 *)0x06000000)
#define SRAM ((volatile u8 *)0x0E000000)
#define RGB(r, g, b) ((r) | ((g) << 5) | ((b) << 10))
#define KEYS (~REG16(0x04000130) & 0x3FF)
enum { A = 1, B = 2, SELECT = 4, START = 8, RIGHT = 16, LEFT = 32, UP = 64, DOWN = 128, R = 256, L = 512 };

// Kennung, an der Emulatoren die Speicherart SRAM erkennen
__attribute__((section(".sram_id"), used, aligned(4))) static const char sramId[] = "SRAM_V113";

// Schrift 3x5: je Zeile 3 Bit, oberste Zeile zuerst
static const u16 digits[10] = {075557, 026227, 071747, 071717, 055711, 074717, 074757, 071111, 075757, 075717};
static const u16 letters[26] = {
  025755, 065656, 034443, 065556, 074647, 074644, 034553, 055755, 072227, 011152, 055655, 044447, 057755,
  065555, 025552, 065644, 025563, 065655, 034216, 072222, 055557, 055552, 055775, 055255, 055222, 071247};

static void rect(int x, int y, int w, int h, u16 c) {
  for (int j = y; j < y + h; j++)
    for (int i = x; i < x + w; i++)
      if (i >= 0 && i < 240 && j >= 0 && j < 160) VRAM[j * 240 + i] = c;
}
static void text(int x, int y, const char *s, u16 c, int z) {
  for (; *s; s++, x += 4 * z) {
    u16 g = *s >= '0' && *s <= '9' ? digits[*s - '0'] : *s >= 'A' && *s <= 'Z' ? letters[*s - 'A'] : 0;
    for (int i = 0; i < 15; i++)
      if (g & (1 << (14 - i))) rect(x + (i % 3) * z, y + (i / 3) * z, z, z, c);
  }
}
static void number(int x, int y, int n, u16 c) {
  char s[4] = {'0' + n / 100 % 10, '0' + n / 10 % 10, '0' + n % 10, 0};
  rect(x, y, 24, 10, RGB(3, 2, 8));
  text(x, y, s, c, 2);
}
static void vsync(void) {
  while (REG16(0x04000006) >= 160);
  while (REG16(0x04000006) < 160);
}
static u16 freq(int hz) { return 0x8000 | (2048 - 131072 / hz); }
static void beep(int hz) {           // Tonkanal 1: Effekte
  REG16(0x04000060) = 0; REG16(0x04000062) = 0xF180; REG16(0x04000064) = freq(hz);
}
static void music(int hz) {          // Tonkanal 2: Melodie
  REG16(0x04000068) = 0x7280; REG16(0x0400006C) = freq(hz);
}
static const u16 melody[16] = {262, 330, 392, 523, 392, 330, 294, 349, 440, 587, 440, 349, 247, 294, 392, 494};
static u32 seed = 1;
static int rnd(int n) { seed = seed * 1103515245 + 12345; return (seed >> 16) % n; }

struct Key { u16 bit; int x, w; const char *name; int hz; };
static const struct Key keys[10] = {
  {L, 4, 14, "L", 300}, {LEFT, 21, 14, "W", 0}, {UP, 38, 14, "N", 0}, {DOWN, 55, 14, "S", 0}, {RIGHT, 72, 14, "E", 0},
  {SELECT, 92, 38, "SEL", 350}, {START, 134, 38, "START", 400}, {B, 176, 14, "B", 600}, {A, 193, 14, "A", 700}, {R, 222, 14, "R", 500}};

int main(void) {
  const u16 bg = RGB(3, 2, 8), white = RGB(31, 31, 31), yellow = RGB(31, 28, 4);
  REG16(0x04000000) = 0x0403;        // Modus 3 (Bitmap), Ebene 2
  REG16(0x04000084) = 0x80; REG16(0x04000080) = 0x3377; REG16(0x04000082) = 2;
  rect(0, 0, 240, 160, bg);
  text(4, 4, "STERNENFANG", yellow, 2);
  text(112, 4, "PUNKTE", white, 1); text(176, 4, "REKORD", white, 1);
  rect(0, 18, 240, 1, white); rect(0, 142, 240, 1, white);
  int px = 116, py = 76, sx = 40, sy = 50, score = 0, frame = 0, mute = 0;
  int best = SRAM[0] == 0x5F ? SRAM[1] : 0;
  u32 old = 0x10000;                 // erzwingt das erste Zeichnen aller Tastenfelder
  number(140, 4, 0, white); number(204, 4, best, yellow);
  for (;;) {
    vsync();
    u32 k = KEYS;
    int v = (k & B) ? 1 : (k & A) ? 4 : 2;           // A = schnell, B = langsam
    int nx = px + v * (!!(k & RIGHT) - !!(k & LEFT)), ny = py + v * (!!(k & DOWN) - !!(k & UP));
    if (nx < 0) nx = 0; if (nx > 230) nx = 230;
    if (ny < 20) ny = 20; if (ny > 130) ny = 130;
    rect(px, py, 10, 10, bg); rect(sx, sy, 6, 6, bg);
    px = nx; py = ny;
    if (px < sx + 6 && px + 10 > sx && py < sy + 6 && py + 10 > sy) {
      seed += frame;
      sx = rnd(230); sy = 22 + rnd(110);
      if (score < 255) score++;
      number(140, 4, score, white); beep(1040);
      if (score > best) { best = score; SRAM[0] = 0x5F; SRAM[1] = best; number(204, 4, best, yellow); }
    }
    rect(sx + 2, sy, 2, 6, yellow); rect(sx, sy + 2, 6, 2, yellow);
    rect(px, py, 10, 10, RGB(26, 2, 8)); rect(px + 2, py + 2, 2, 2, white); rect(px + 6, py + 2, 2, 2, white);
    for (int i = 0; i < 10; i++) {                   // gedrückte Tasten leuchten
      int on = !!(k & keys[i].bit);
      if (old != 0x10000 && on == !!(old & keys[i].bit)) continue;
      rect(keys[i].x, 146, keys[i].w, 12, on ? yellow : RGB(10, 9, 14));
      text(keys[i].x + (keys[i].bit & (SELECT | START) ? 3 : 4), 147, keys[i].name, on ? bg : white,
           keys[i].bit & (SELECT | START) ? 1 : 2);
      if (on && keys[i].hz && old != 0x10000) beep(keys[i].hz);
    }
    if ((k & SELECT) && !(old & SELECT)) mute = !mute; // Select: Melodie an/aus
    old = k;
    if (frame % 16 == 0 && !mute) music(melody[(frame / 16) % 16]);
    frame++;
  }
}
