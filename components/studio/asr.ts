// ===== ASR CLIENTE: Whisper en el navegador vía transformers.js =====
// Regla de la casa: script tag módulo desde /public, nunca ESM dentro del bundle Next.
export type AsrModelId = 'tiny' | 'base' | 'small';
export type AsrLanguage = 'es' | 'en' | 'pt' | 'auto';
export interface AsrWord { text: string; start: number; end: number }
export interface AsrCaption { text: string; start: number; end: number }
export const ASR_MODELS: { id: AsrModelId; hf: string; label: string; icon: string; desc: string; mb: number; stars: number; plus: boolean; factorDesktop: number; factorMobile: number }[] = [
{ id: 'tiny', hf: 'Xenova/whisper-tiny', label: 'Veloz', icon: '⚡', desc: 'Liviano y suficiente para la mayoría de los trabajos · ideal para smartphones', mb: 40, stars: 2, plus: false, factorDesktop: 0.6, factorMobile: 2.5 },
{ id: 'base', hf: 'Xenova/whisper-base', label: 'Equilibrado', icon: '⚖️', desc: 'Un resultado más preciso, aunque algo más lento', mb: 80, stars: 3, plus: true, factorDesktop: 1.2, factorMobile: 6 },
{ id: 'small', hf: 'Xenova/whisper-small', label: 'Pro', icon: '🏆', desc: 'El mejor resultado · puede requerir una PC de gama alta para funcionar bien', mb: 250, stars: 5, plus: true, factorDesktop: 3, factorMobile: 999 },
];
export const ASR_LANGS: { id: AsrLanguage; label: string; whisper: string | null }[] = [
{ id: 'es', label: 'Español', whisper: 'spanish' },
{ id: 'en', label: 'Inglés', whisper: 'english' },
{ id: 'pt', label: 'Portugués', whisper: 'portuguese' },
{ id: 'auto', label: 'Detección automática', whisper: null },
];
const LS_MODELS = 'clipedia:asr-models';
const LS_SPEED = 'clipedia:asr-speed';
const LS_PREF = 'clipedia:asr-pref';
export function asrDownloadedModels(): string[] { try { return JSON.parse(localStorage.getItem(LS_MODELS) || '[]'); } catch { return []; } }
function markDownloaded(id: string) { try { const s = new Set(asrDownloadedModels()); s.add(id); localStorage.setItem(LS_MODELS, JSON.stringify([...s])); } catch {} }
export function asrSpeedFactor(modelId: string, isMobile: boolean, fallback: number): number {
try { const m = JSON.parse(localStorage.getItem(LS_SPEED) || '{}'); const v = m[`${modelId}:${isMobile ? 'm' : 'd'}`]; return typeof v === 'number' && v > 0 ? v : fallback; } catch { return fallback; }
}
function markSpeed(modelId: string, isMobile: boolean, factor: number) { try { const m = JSON.parse(localStorage.getItem(LS_SPEED) || '{}'); m[`${modelId}:${isMobile ? 'm' : 'd'}`] = Math.round(factor * 100) / 100; localStorage.setItem(LS_SPEED, JSON.stringify(m)); } catch {} }
export function readAsrPref(): { model: AsrModelId; lang: AsrLanguage } | null { try { return JSON.parse(localStorage.getItem(LS_PREF) || 'null'); } catch { return null; } }
export function writeAsrPref(model: AsrModelId, lang: AsrLanguage) { try { localStorage.setItem(LS_PREF, JSON.stringify({ model, lang })); } catch {} }
export function loadAsrLib(): Promise<any> {
return new Promise((resolve, reject) => {
const w = window as any;
if (w.transformers) return resolve(w.transformers);
if (w.__asrWaiters) { w.__asrWaiters.push({ resolve, reject }); return; }
w.__asrWaiters = [{ resolve, reject }];
const finish = (lib: any) => {
const waiters = w.__asrWaiters || [];
w.__asrWaiters = null;
waiters.forEach((p: any) => (lib ? p.resolve(lib) : p.reject(new Error('transformers.js no pudo inicializarse'))));
};
// Carga como MÓDULO ES (el formato real del dist) y tiende el puente al global:
// sirve tanto si el archivo es ESM (namespace con pipeline) como si fuera UMD.
const s = document.createElement('script');
s.type = 'module';
s.textContent = [
"import * as T from '/transformers.min.js';",
"const g = (typeof self !== 'undefined' ? self : window);",
"window.transformers = (T && T.pipeline) ? T : g.transformers;",
"window.dispatchEvent(new Event('asr-lib-ready'));",
].join('\n');
s.onerror = () => finish(null);
w.addEventListener('asr-lib-ready', () => finish(w.transformers), { once: true });
document.head.appendChild(s);
});
}
// Decodifica el segmento [t0,t1) del audio de un video a 16kHz mono (la dieta de Whisper)
export async function decodeSegment16k(url: string, t0: number, t1: number): Promise<Float32Array | null> {
try {
const buf = await (await fetch(url)).arrayBuffer();
const ctx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
const decoded = await ctx.decodeAudioData(buf);
const ch = decoded.getChannelData(0);
const s = Math.max(0, Math.floor(t0 * 16000));
const e = Math.min(ch.length, Math.floor(t1 * 16000));
const seg = ch.slice(s, e);
ctx.close();
return seg.length > 0 ? seg : null;
} catch { return null; }
}
let pipeCache: { id: string; pipe: any } | null = null;
// La cuantización cambia de nombre entre versiones: v2 usa quantized,
// v3 usa dtype. Con la clave equivocada la opción se ignora y los pesos
// cargan en fp32 (un modelo grande pasa de ~760MB a ~3GB → std::bad_alloc).
function __asrQuantOpts(): Record<string, unknown> {
  const lib: any = typeof window !== "undefined" ? (window as any).transformers : null;
  const ver = String(lib?.env?.versions?.transformers ?? lib?.env?.version ?? "");
  const major = parseInt(ver.split(".")[0] || "0", 10);
  const out: Record<string, unknown> = {};
  if (major >= 3) { out.dtype = "q8"; return out; }
  if (major === 2) { out.quantized = true; return out; }
  // Sin versión declarada: cada build ignora la clave que no entiende.
  out.dtype = "q8";
  out.quantized = true;
  return out;
}
// Dos modelos Whisper residentes a la vez revientan el heap de WASM.
async function __asrReleasePipe(): Promise<void> {
  const prev = pipeCache;
  pipeCache = null;
  if (!prev) return;
  try {
    if (typeof prev.pipe?.dispose === "function") await prev.pipe.dispose();
    else if (typeof prev.pipe?.model?.dispose === "function") await prev.pipe.model.dispose();
  } catch {}
}
let __asrVerLogged = false;

// El pipeline ASR mezcla su propia copia de generation_config después de
// los kwargs de la llamada. Fijar num_beams sólo en las opciones no alcanza:
// hay que escribir en las dos configs y, por las dudas, en el generate mismo.
function __asrClampGreedy(pipe: any): void {
  if (!pipe) return;
  const cfgs: any[] = [];
  if (pipe._generation_config) cfgs.push(pipe._generation_config);
  if (pipe.generation_config) cfgs.push(pipe.generation_config);
  if (pipe.model?.generation_config) cfgs.push(pipe.model.generation_config);
  for (const g of cfgs) {
    try { g.num_beams = 1; g.num_return_sequences = 1; g.do_sample = false; } catch {}
  }
  const m = pipe.model;
  if (m && typeof m.generate === "function" && !m.__asrGreedyPatched) {
    const orig = m.generate.bind(m);
    // generate es posicional: (inputs, generation_config, logits_processor).
    // Esparcir el primer argumento convertía el Tensor en objeto plano.
    m.generate = function (a: any, b: any, ...rest: any[]) {
      const force = { num_beams: 1, do_sample: false, num_return_sequences: 1 };
      if (!__asrGenLogged) {
        __asrGenLogged = true;
        console.info("[ASR] generate recibe beams =", (b && b.num_beams) ?? "(sin cfg)", "→ forzado a 1");
      }
      // Forma objeto sólo si realmente viene { inputs, … } sin segundo argumento.
      if (a && typeof a === "object" && "inputs" in a && b === undefined) {
        return orig({ ...a, ...force });
      }
      return orig(a, { ...(b || {}), ...force }, ...rest);
    };
    m.__asrGreedyPatched = true;
  }
}
let __asrClampLogged = false;
let __asrGenLogged = false;
// Cada hilo WASM extra levanta su propia arena de memoria. Con modelos
// grandes eso solo alcanza para el std::bad_alloc.
let __asrEnvTuned = false;
function __asrTuneEnv(): void {
  if (__asrEnvTuned) return;
  const lib: any = typeof window !== "undefined" ? (window as any).transformers : null;
  const onnx = lib?.env?.backends?.onnx;
  if (!onnx) return;
  __asrEnvTuned = true;
  try {
    if (onnx.wasm) {
      onnx.wasm.numThreads = 1;
      if ("simd" in onnx.wasm) onnx.wasm.simd = true;
    }
  } catch {}
  console.info("[ASR] ONNX: 1 hilo WASM, arena bajo demanda");
}
// ===== WHISPER EN WEB WORKER =====
// OrtRun() es síncrono: aunque se awaited, bloquea el hilo principal y
// Chrome muestra "la página no responde". En un worker la pestaña sigue
// viva. Si el worker no arranca, se cae al camino original sin romper nada.
type AsrJob = { resolve: (chunks: any[]) => void; reject: (e: any) => void; onModelProgress?: (pct: number) => void };
let asrWorker: Worker | null = null;
let asrWorkerBroken = false;
let asrJobSeq = 0;
const asrJobs = new Map<number, AsrJob>();
export function isAsrBackground(): boolean { return !!asrWorker && !asrWorkerBroken; }
function getAsrWorker(): Worker | null {
  if (typeof window === 'undefined' || typeof Worker === 'undefined') return null;
  if (asrWorkerBroken) return null;
  if (asrWorker) return asrWorker;
  try {
    const w = new Worker('/asr-worker.js', { type: 'module' });
    w.onmessage = (ev: MessageEvent) => {
      const d: any = ev.data || {};
      if (d.type === 'model') { asrJobs.get(d.jobId)?.onModelProgress?.(d.pct); return; }
      if (d.type === 'done') { const j = asrJobs.get(d.jobId); asrJobs.delete(d.jobId); j?.resolve(d.chunks || []); return; }
      if (d.type === 'error') { const j = asrJobs.get(d.jobId); asrJobs.delete(d.jobId); j?.reject(new Error(d.message || 'worker')); return; }
    };
    w.onerror = () => {
      asrWorkerBroken = true;
      try { w.terminate(); } catch {}
      asrWorker = null;
      for (const [id, j] of Array.from(asrJobs)) { asrJobs.delete(id); j.reject(new Error("worker")); }
    };
    asrWorker = w;
    return w;
  } catch {
    asrWorkerBroken = true;
    return null;
  }
}
function transcribeViaWorker(opts: { hf: string; audio: Float32Array; onModelProgress?: (pct: number) => void }, lang: string | null): Promise<any[]> {
  return new Promise((resolve, reject) => {
    const w = getAsrWorker();
    if (!w) { reject(new Error("worker")); return; }
    const jobId = ++asrJobSeq;
    asrJobs.set(jobId, { resolve, reject, onModelProgress: opts.onModelProgress });
    // Copia propia: el PCM original sigue vivo para los tramos siguientes.
    const copy = opts.audio.slice();
    try {
      w.postMessage({ type: 'transcribe', jobId, hf: opts.hf, language: lang, audio: copy }, [copy.buffer]);
    } catch (e) {
      asrJobs.delete(jobId);
      reject(e);
    }
  });
}
// Trozos de Whisper → palabras. Algunos builds devuelven segmentos en vez
// de palabras: se reparte el tiempo por peso de caracteres.
function chunksToWords(chunks: any[]): AsrWord[] {
  const words: AsrWord[] = [];
  for (const c of chunks || []) {
    const ts = c.timestamp || [null, null];
    const st = typeof ts[0] === 'number' ? ts[0] : null;
    if (st === null) continue;
    const en = typeof ts[1] === 'number' ? ts[1] : st + 0.6;
    const txt = String(c.text || '').trim();
    if (!txt) continue;
    const parts = txt.split(/\s+/);
    if (parts.length === 1) { words.push({ text: txt, start: st, end: Math.max(en, st + 0.2) }); continue; }
    const weights = parts.map((p) => Math.max(p.length, 1));
    const total = weights.reduce((a, b) => a + b, 0);
    const span = Math.max(en - st, 0.15 * parts.length);
    let t = st;
    parts.forEach((p, i) => { const d = span * (weights[i] / total); words.push({ text: p, start: t, end: t + d }); t += d; });
  }
  words.sort((a, b) => a.start - b.start);
  return words;
}
export async function transcribeSegment(opts: {
  modelId: AsrModelId; hf: string; language: AsrLanguage; audio: Float32Array;
  onModelProgress?: (pct: number) => void;
}): Promise<AsrWord[]> {
  if (!asrWorkerBroken) {
    const lang = ASR_LANGS.find((l) => l.id === opts.language)?.whisper ?? null;
    const t0 = performance.now();
    try {
      const chunks = await transcribeViaWorker(opts, lang);
      const secs = (performance.now() - t0) / 1000;
      markSpeed(opts.modelId, /Mobile|Android/i.test(navigator.userAgent || ''), secs / Math.max(opts.audio.length / 16000, 0.1));
      markDownloaded(opts.modelId);
      return chunksToWords(chunks);
    } catch (e) {
      // El worker no pudo: seguimos en el hilo principal como antes.
      asrWorkerBroken = true;
      try { asrWorker?.terminate(); } catch {}
      asrWorker = null;
      console.info('[ASR] worker no disponible, vuelvo al hilo principal:', e);
    }
  }
  return transcribeSegmentMain(opts);
}
async function transcribeSegmentMain(opts: {
modelId: AsrModelId; hf: string; language: AsrLanguage; audio: Float32Array;
onModelProgress?: (pct: number) => void;
}): Promise<AsrWord[]> {
const lib = await loadAsrLib();
if (lib.env) lib.env.allowLocalModels = false;
if (!pipeCache || pipeCache.id !== opts.hf) {
await __asrReleasePipe();
__asrTuneEnv();
pipeCache = { id: opts.hf, pipe: await lib.pipeline('automatic-speech-recognition', opts.hf, {
...__asrQuantOpts(),
// ORT reserva un arena grande por adelantado y pre-planifica cada
// asignación. En WASM con Whisper eso es el pico que revienta el heap,
// y no depende del largo del audio: por eso 2s fallaban igual.
session_options: {
  enableCpuMemArena: false,
  enableMemPattern: false,
  executionMode: 'sequential',
  graphOptimizationLevel: 'basic',
} as any,
progress_callback: (p: any) => {
if (p && p.status === 'progress' && p.total) opts.onModelProgress?.(Math.round(((p.loaded || 0) / p.total) * 100));
if (p && (p.status === 'done' || p.status === 'ready')) opts.onModelProgress?.(100);
},
}) };
if (!__asrVerLogged) {
  __asrVerLogged = true;
  const l: any = (window as any).transformers;
  console.info("[ASR] cuantización", JSON.stringify(__asrQuantOpts()), "· versión", l?.env?.versions?.transformers ?? l?.env?.version ?? "?");
}
__asrClampGreedy(pipeCache.pipe);
if (!__asrClampLogged) {
  __asrClampLogged = true;
  const p: any = pipeCache.pipe;
  console.info("[ASR] clamp greedy", JSON.stringify({
    pipeCfg: p?._generation_config?.num_beams ?? null,
    modelCfg: p?.model?.generation_config?.num_beams ?? null,
    patched: !!p?.model?.__asrGreedyPatched,
    modelo: opts.modelId,
  }));
}
markDownloaded(opts.modelId);
}
const lang = ASR_LANGS.find((l) => l.id === opts.language)?.whisper ?? null;
const t0 = performance.now();
const out = await pipeCache.pipe(opts.audio, {
return_timestamps: 'word',
    // Greedy: el beam search multiplica el KV-cache y las atenciones
    // cruzadas que exige return_timestamps:"word" → std::bad_alloc.
    num_beams: 1,
    do_sample: false,
    // Ventana del decoder más corta y generación acotada: menos tokens,
    // menos memoria por pasada. El encoder sigue en 30s (es del modelo).
    chunk_length_s: 15,
    stride_length_s: 3,
    max_new_tokens: 224,
task: 'transcribe',
...(lang ? { language: lang } : {}),
});
const secs = (performance.now() - t0) / 1000;
const audioSecs = Math.max(opts.audio.length / 16000, 0.1);
markSpeed(opts.modelId, /Mobile|Android/i.test(navigator.userAgent || ''), secs / audioSecs);
const words: AsrWord[] = [];
for (const c of out.chunks || []) {
const ts = c.timestamp || [null, null];
const s = typeof ts[0] === 'number' ? ts[0] : null;
if (s === null) continue;
const e = typeof ts[1] === 'number' ? ts[1] : s + 0.6;
const txt = String(c.text || '').trim();
if (!txt) continue;
const parts = txt.split(/\s+/);
if (parts.length === 1) { words.push({ text: txt, start: s, end: Math.max(e, s + 0.2) }); continue; }
// Chunk multi-palabra (algunos builds devuelven segmentos): repartimos el
// tiempo por peso de caracteres → palabras aproximadas pero agrupables.
const weights = parts.map((p) => Math.max(p.length, 1));
const total = weights.reduce((a, b) => a + b, 0);
const span = Math.max(e - s, 0.15 * parts.length);
let t = s;
parts.forEach((p, i) => { const d = span * (weights[i] / total); words.push({ text: p, start: t, end: t + d }); t += d; });
}
words.sort((a, b) => a.start - b.start);
return words;
}
// ===== AGRUPACIÓN ESTILO CAPCUT: bloques de pocas palabras con corte natural =====
// Corta cuando: llega a maxWords palabras · hay una pausa > gap · el bloque
// dura más de maxDur · o la palabra anterior cerró frase (. ! ? …).
export function groupWordsIntoCaptions(words: AsrWord[], maxWords = 5, maxDur = 2.8, gap = 0.45): AsrCaption[] {
const caps: AsrCaption[] = [];
let cur: AsrWord[] = [];
const flush = () => {
if (!cur.length) return;
const text = cur.map((w) => w.text).join(' ').replace(/\s+([,.;:!?¡¿])/g, '$1').trim();
if (text) caps.push({ text, start: cur[0].start, end: Math.max(cur[cur.length - 1].end, cur[0].start + 0.4) });
cur = [];
};
for (const w of words) {
const prev = cur[cur.length - 1];
if (prev) {
const dur = w.end - cur[0].start;
const gapNow = w.start - prev.end;
const endsSentence = /[.!?…]$/.test(prev.text);
if (cur.length >= maxWords || gapNow > gap || dur > maxDur || (endsSentence && cur.length >= 2)) flush();
}
cur.push(w);
}
flush();
return caps;
}