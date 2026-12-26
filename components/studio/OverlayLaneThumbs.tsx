'use client';
import { useEffect, useRef } from 'react';

// Filmstrip de superposiciones, versión liviana.
//
// Qué cambió respecto de la versión ingenua:
//  · Pirámide de buckets (4s → 0.1s). Al zoomear se pinta YA con el bucket
//    grueso que estaba en caché y sólo se pide el fino que falta.
//  · Mientras el ancho se está moviendo no se pide nada: se repinta de caché
//    y la extracción arranca recién cuando el gesto se aquieta.
//  · Un único worker serial para todos los videos: nunca dos decoders a la vez.
//  · IntersectionObserver: lo que no está a la vista no consume decode.
//  · Un solo rAF por frame para todos los eventos, no uno por miniatura.
type Store = {
  url: string;
  video: HTMLVideoElement | null;
  init: Promise<boolean> | null;
  duration: number;
  fw: number;
  fh: number;
  th: number;
  frames: Map<string, HTMLCanvasElement>;
  order: string[];
  needs: Map<number, Set<string>>;
  subs: Set<() => void>;
  bye: number | null;
};
const STORES = new Map<string, Store>();
const LOW = typeof navigator !== 'undefined' && (navigator.hardwareConcurrency || 8) <= 4;
const SRC_W = LOW ? 72 : 104;
const MAX_FRAMES = LOW ? 70 : 150;
const BUCKETS = LOW ? [4, 2, 1, 0.5, 0.25] : [4, 2, 1, 0.5, 0.25, 0.1];
const FINEST = BUCKETS[BUCKETS.length - 1];
const MAX_COLS = 64;
const QUIET_MS = 170;
const MAX_QUEUE = 110;
let SUB_ID = 0;

/* ── un rAF compartido para todos los eventos ── */
const DIRTY = new Set<() => void>();
let flushId = 0;
function markDirty(fn: () => void) {
  DIRTY.add(fn);
  if (flushId) return;
  flushId = requestAnimationFrame(() => {
    flushId = 0;
    const list = Array.from(DIRTY);
    DIRTY.clear();
    for (const f of list) f();
  });
}

/* ── worker serial global ── */
type Job = { st: Store; key: string; t: number };
const QUEUE: Job[] = [];
const QUEUED = new Set<string>();
let working = false;
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

function makeStore(url: string): Store {
  return { url, video: null, init: null, duration: 0, fw: 0, fh: 0, th: 0, frames: new Map(), order: [], needs: new Map(), subs: new Set(), bye: null };
}
function getStore(url: string): Store {
  let st = STORES.get(url);
  if (!st) { st = makeStore(url); STORES.set(url, st); }
  if (st.bye !== null) { clearTimeout(st.bye); st.bye = null; }
  return st;
}
function release(url: string) {
  const st = STORES.get(url);
  if (!st || st.needs.size > 0 || st.subs.size > 0) return;
  if (st.bye !== null) clearTimeout(st.bye);
  st.bye = window.setTimeout(() => {
    const cur = STORES.get(url);
    if (!cur || cur.needs.size > 0 || cur.subs.size > 0) return;
    try { if (cur.video) { cur.video.removeAttribute('src'); cur.video.load(); } } catch {}
    cur.frames.clear(); cur.order.length = 0;
    for (let i = QUEUE.length - 1; i >= 0; i--) {
      if (QUEUE[i].st === cur) { QUEUED.delete(cur.url + '|' + QUEUE[i].key); QUEUE.splice(i, 1); }
    }
    STORES.delete(url);
  }, 12000);
}
function boot(st: Store): Promise<boolean> {
  if (st.init) return st.init;
  st.init = new Promise<boolean>((resolve) => {
    const v = document.createElement('video');
    v.muted = true;
    v.playsInline = true;
    v.preload = 'auto';
    if (/^https?:/i.test(st.url)) v.crossOrigin = 'anonymous';
    let done = false;
    const finish = (ok: boolean) => {
      if (done) return;
      done = true;
      if (ok && v.videoWidth > 0 && isFinite(v.duration) && v.duration > 0) {
        st.video = v; st.duration = v.duration; st.fw = v.videoWidth; st.fh = v.videoHeight;
        st.th = Math.max(2, Math.round(SRC_W * (v.videoHeight / v.videoWidth)));
        resolve(true);
      } else {
        try { v.removeAttribute('src'); v.load(); } catch {}
        resolve(false);
      }
    };
    v.addEventListener('loadeddata', () => finish(true), { once: true });
    v.addEventListener('error', () => finish(false), { once: true });
    window.setTimeout(() => finish(false), 15000);
    v.src = st.url;
  });
  return st.init;
}
function seek(v: HTMLVideoElement, t: number): Promise<void> {
  return new Promise((resolve) => {
    if (Math.abs(v.currentTime - t) < 0.005) { resolve(); return; }
    let done = false;
    const fin = () => { if (done) return; done = true; v.removeEventListener('seeked', fin); resolve(); };
    v.addEventListener('seeked', fin);
    window.setTimeout(fin, 700);
    try { v.currentTime = t; } catch { fin(); }
  });
}
function isWanted(st: Store, key: string): boolean {
  for (const set of st.needs.values()) if (set.has(key)) return true;
  return false;
}
function keep(st: Store, key: string, c: HTMLCanvasElement) {
  if (st.frames.has(key)) return;
  st.frames.set(key, c);
  st.order.push(key);
  while (st.order.length > MAX_FRAMES) {
    const old = st.order.shift();
    if (old === undefined) break;
    if (isWanted(st, old)) { st.order.push(old); continue; }
    st.frames.delete(old);
  }
}
function enqueue(st: Store, key: string, t: number) {
  if (st.frames.has(key)) return;
  const id = st.url + '|' + key;
  if (QUEUED.has(id)) return;
  QUEUED.add(id);
  QUEUE.push({ st, key, t });
  while (QUEUE.length > MAX_QUEUE) {
    const drop = QUEUE.shift();
    if (drop) QUEUED.delete(drop.st.url + '|' + drop.key);
  }
}
async function work() {
  if (working) return;
  working = true;
  try {
    while (QUEUE.length) {
      if (typeof document !== 'undefined' && document.hidden) { await sleep(320); continue; }
      const job = QUEUE.shift() as Job;
      QUEUED.delete(job.st.url + '|' + job.key);
      const st = job.st;
      if (!STORES.has(st.url) || st.frames.has(job.key) || !isWanted(st, job.key)) continue;
      const ok = await boot(st);
      if (!ok || !st.video) continue;
      await seek(st.video, Math.max(0, Math.min(st.duration - 0.04, job.t)));
      if (!isWanted(st, job.key)) continue;
      const c = document.createElement('canvas');
      c.width = SRC_W; c.height = st.th || 2;
      const cx = c.getContext('2d');
      if (!cx) continue;
      try { cx.drawImage(st.video, 0, 0, c.width, c.height); } catch { continue; }
      keep(st, job.key, c);
      st.subs.forEach((fn) => markDirty(fn));
    }
  } finally {
    working = false;
  }
}
function bucketFor(colDur: number): number {
  for (const b of BUCKETS) if (b <= colDur) return b;
  return FINEST;
}
function keyAt(bucket: number, t: number): string {
  return bucket + ':' + Math.round(t / bucket);
}
// Busca el frame más fino disponible; si no, cae al grueso ya cacheado.
function bestFrame(st: Store, bucket: number, t: number): HTMLCanvasElement | null {
  const start = BUCKETS.indexOf(bucket);
  for (let i = start; i >= 0; i--) {
    const f = st.frames.get(keyAt(BUCKETS[i], t));
    if (f) return f;
  }
  return null;
}

export default function OverlayLaneThumbs({ url, from = 0, span = 0 }: { url?: string; from?: number; span?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !url || span <= 0) return;
    const st = getStore(url);
    const id = ++SUB_ID;
    let dead = false;
    let visible = true;
    let lastMove = performance.now();
    let quietTimer = 0;
    let sig = '';

    const paint = () => {
      if (dead) return;
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const W = Math.max(1, Math.round(rect.width * dpr));
      const H = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const target = Math.max(40, Math.min(128, rect.height * 1.6));
      const cols = Math.max(1, Math.min(MAX_COLS, Math.ceil(rect.width / target)));
      const tw = (rect.width / cols) * dpr;
      const colDur = span / cols;
      const bucket = bucketFor(colDur);
      const quiet = performance.now() - lastMove >= QUIET_MS;

      const need = new Set<string>();
      const plan: { key: string; t: number; x: number }[] = [];
      for (let i = 0; i < cols; i++) {
        let t = from + ((i + 0.5) / cols) * span;
        if (st.duration > 0) t = Math.min(st.duration - 0.04, Math.max(0, t));
        const key = keyAt(bucket, t);
        need.add(key);
        plan.push({ key, t: Math.round(t / bucket) * bucket, x: i * tw });
      }
      st.needs.set(id, need);

      const nextSig = cols + '|' + bucket + '|' + W + '|' + H + '|' + st.frames.size;
      const same = nextSig === sig;
      sig = nextSig;

      if (!same || quiet) {
        ctx.clearRect(0, 0, W, H);
        for (const p of plan) {
          ctx.save();
          ctx.beginPath();
          ctx.rect(p.x, 0, tw, H);
          ctx.clip();
          const fr = bestFrame(st, bucket, p.t);
          if (fr) {
            const k = Math.max(tw / fr.width, H / fr.height);
            const dw = fr.width * k, dh = fr.height * k;
            ctx.drawImage(fr, p.x + (tw - dw) / 2, (H - dh) / 2, dw, dh);
          } else {
            const g = ctx.createLinearGradient(p.x, 0, p.x + tw, H);
            g.addColorStop(0, '#141033');
            g.addColorStop(1, '#1d1442');
            ctx.fillStyle = g;
            ctx.fillRect(p.x, 0, tw, H);
          }
          ctx.restore();
        }
        ctx.fillStyle = 'rgba(216,180,254,0.10)';
        for (let i = 1; i < cols; i++) ctx.fillRect(Math.round(i * tw), 0, 1, H);
        const veil = ctx.createLinearGradient(0, 0, 0, H);
        veil.addColorStop(0, 'rgba(6,4,18,0.44)');
        veil.addColorStop(0.45, 'rgba(6,4,18,0.10)');
        veil.addColorStop(1, 'rgba(6,4,18,0.50)');
        ctx.fillStyle = veil;
        ctx.fillRect(0, 0, W, H);
      }

      // Recién con el gesto quieto y el evento a la vista se pide decode.
      if (quiet && visible) {
        for (const p of plan) if (!st.frames.has(p.key)) enqueue(st, p.key, p.t);
        if (QUEUE.length) void work();
      }
    };

    const schedule = () => markDirty(paint);
    const onResize = () => {
      lastMove = performance.now();
      schedule();
      if (quietTimer) clearTimeout(quietTimer);
      quietTimer = window.setTimeout(() => { quietTimer = 0; schedule(); }, QUIET_MS + 20);
    };

    st.subs.add(schedule);
    const ro = new ResizeObserver(onResize);
    ro.observe(canvas);
    const io = new IntersectionObserver((entries) => {
      const v = entries.some((e) => e.isIntersecting);
      if (v === visible) return;
      visible = v;
      if (v) schedule();
    }, { rootMargin: '240px' });
    io.observe(canvas);
    schedule();
    void boot(st).then(() => { if (!dead) schedule(); });

    return () => {
      dead = true;
      if (quietTimer) clearTimeout(quietTimer);
      ro.disconnect();
      io.disconnect();
      st.subs.delete(schedule);
      st.needs.delete(id);
      DIRTY.delete(paint);
      release(url);
    };
  }, [url, from, span]);
  return <canvas ref={ref} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true" />;
}
