// Eigene Tonausgabe. EmulatorJS spielt den Ton als Hunderte kurzer Schnipsel pro Sekunde ab; jede
// Ungenauigkeit knackst. Wir schicken dieselben Daten stattdessen in EINEN durchgehenden Puffer,
// den ein AudioWorklet (eigener Ton-Thread) gleichmässig ausgibt.
// Benutzt Interna von AL (OpenAL-Nachbau in den Kernen): bufQueue, bufsProcessed, state, gain.

interface Puffer { id: number; frequency: number; length: number; audioBuf: AudioBuffer | null }
interface Quelle { state: number; bufQueue: Puffer[]; bufsProcessed: number; gain: GainNode; audioQueue: unknown[] }
export interface OpenAL {
  currentCtx?: { audioCtx: AudioContext; sources: Record<string, Quelle> };
  scheduleSourceAudio(q: Quelle): void;
  updateSourceTime(q: Quelle): number;
  stopSourceAudio(q: Quelle): void;
}
const SPIELT = 4114; // AL_PLAYING

// Läuft im Ton-Thread. Ringpuffer für 1 Sekunde Stereo; startet erst mit etwas Vorrat, blendet weich ein und aus.
const WORKLET = `
registerProcessor('taschenkonsole-ton', class extends AudioWorkletProcessor {
  constructor() {
    super();
    this.n = 65536; this.l = new Float32Array(this.n); this.r = new Float32Array(this.n);
    this.schreib = 0; this.lese = 0; this.schritt = 1; this.laeuft = false; this.pegel = 0; this.aussetzer = 0; this.takte = 0;
    this.vorrat = 3600; // so viel Ton muss da sein, bevor es (wieder) losgeht; wächst mit jedem Aussetzer
    this.port.onmessage = ({ data }) => {
      if (data.leeren) { this.lese = this.schreib; this.laeuft = false; return; }
      this.schritt = data.rate / sampleRate;
      const { l, r } = data;
      for (let i = 0; i < l.length; i++) { const p = (this.schreib + i) % this.n; this.l[p] = l[i]; this.r[p] = r[i]; }
      this.schreib += l.length;
      if (this.schreib - this.lese > this.n - 2) this.lese = this.schreib - this.n / 2;
    };
  }
  process(_, [aus]) {
    const L = aus[0], R = aus[1] || aus[0];
    if (!this.laeuft && this.schreib - this.lese >= this.vorrat) this.laeuft = true;
    for (let i = 0; i < L.length; i++) {
      const rest = this.schreib - this.lese - 2;
      if (this.laeuft && rest < this.schritt) { this.laeuft = false; this.aussetzer++; this.vorrat = Math.min(6000, this.vorrat + 600); }
      const ziel = this.laeuft && rest > 64 ? 1 : 0;           // kurz vor leer ausblenden statt knacksen
      this.pegel += (ziel - this.pegel) * 0.04;
      if (this.laeuft) {
        const p = Math.floor(this.lese), f = this.lese - p, a = p % this.n, b = (p + 1) % this.n;
        this.al = this.l[a] + (this.l[b] - this.l[a]) * f;     // Zwischenwerte, falls die Abtastraten abweichen
        this.ar = this.r[a] + (this.r[b] - this.r[a]) * f;
        this.lese += this.schritt;
      }
      L[i] = (this.al || 0) * this.pegel; R[i] = (this.ar || 0) * this.pegel;
    }
    if (++this.takte % 3 === 0) this.port.postMessage([this.lese, this.aussetzer]);
    return true;
  }
});`;

export let tonInfo = { gelesen: 0, geschrieben: 0, aussetzer: 0 };

export async function tonInstallieren(AL: OpenAL) {
  const ctx = AL.currentCtx?.audioCtx;
  if (!ctx?.audioWorklet) return; // sehr altes iOS: Originalausgabe bleibt
  const url = URL.createObjectURL(new Blob([WORKLET], { type: 'text/javascript' }));
  await ctx.audioWorklet.addModule(url);
  const knoten = new AudioWorkletNode(ctx, 'taschenkonsole-ton', { numberOfInputs: 0, outputChannelCount: [2] });
  const info = (tonInfo = { gelesen: 0, geschrieben: 0, aussetzer: 0 });
  knoten.port.onmessage = ({ data }) => { [info.gelesen, info.aussetzer] = data; };

  let verbunden: Quelle | undefined;
  let unterwegs: number[] = []; // Endposition jedes gesendeten, noch nicht abgespielten Puffers

  AL.updateSourceTime = (q) => {
    while (unterwegs.length && unterwegs[0] <= info.gelesen + 2) { unterwegs.shift(); q.bufsProcessed++; }
    return ctx.currentTime;
  };
  AL.scheduleSourceAudio = (q) => {
    if (q.state !== SPIELT || document.hidden) return;
    if (verbunden !== q) { verbunden = q; knoten.disconnect(); knoten.connect(q.gain); } // q.gain = Lautstärke von EmulatorJS
    AL.updateSourceTime(q);
    const neu = q.bufQueue.slice(q.bufsProcessed + unterwegs.length).filter((p) => p.id !== 0);
    if (!neu.length) return;
    const laenge = neu.reduce((s, p) => s + (p.audioBuf ? p.length : 0), 0);
    const l = new Float32Array(laenge), r = new Float32Array(laenge);
    let pos = 0;
    for (const p of neu) {
      if (p.audioBuf) {
        l.set(p.audioBuf.getChannelData(0), pos);
        r.set(p.audioBuf.getChannelData(p.audioBuf.numberOfChannels - 1), pos);
        pos += p.length;
      }
      unterwegs.push(info.geschrieben + pos);
    }
    info.geschrieben += laenge;
    knoten.port.postMessage({ l, r, rate: neu[0].frequency }, [l.buffer, r.buffer]);
  };
  // Umschalten: laufende Schnipsel stoppen; was der Kern schon eingereiht hat, geht ab hier durch den neuen Weg.
  for (const q of Object.values(AL.currentCtx!.sources)) { AL.stopSourceAudio(q); AL.scheduleSourceAudio(q); }
}
