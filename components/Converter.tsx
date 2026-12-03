'use client';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useI18n } from '@/lib/i18n';
import { fetchFile, toBlobURL } from '@ffmpeg/util';
import { createClient } from '@/lib/supabase';
import { BETA_PLUS_UNLOCK as PLAN_BETA, MAX_FREE_QUEUE } from '@/lib/plan';

const CORE_JS = '/ffmpeg-core.js';
const CORE_WASM = '/ffmpeg-core.wasm';
const BETA_PLUS_UNLOCK = PLAN_BETA;

type JobStatus = 'queued' | 'converting' | 'done' | 'error' | 'stopped';
type Kind = 'video' | 'audio';
type Meta = { w: number; h: number; duration: number };
type Job = {
  id: string;
  file: File;
  kind: Kind;
  extractAudio: boolean;
  status: JobStatus;
  progress: number;
  meta: Meta | null;
  outUrl?: string;
  outName?: string;
  outBytes?: number;
  error?: string;
  ms?: number;
};

const VIDEO_FORMATS = [
  { id: 'mp4', label: 'MP4', hint: 'H.264 · universal', plus: false },
  { id: 'mov', label: 'MOV', hint: 'QuickTime / Apple', plus: false },
  { id: 'mkv', label: 'MKV', hint: 'Matroska', plus: false },
  { id: 'gif', label: 'GIF', hint: 'animado, sin audio', plus: false },
];
const RESOLUTIONS = [
  { id: 480, label: '480p', plus: false },
  { id: 720, label: '720p', plus: false },
  { id: 1080, label: '1080p', plus: false },
  { id: 2160, label: '4K', plus: true },
];
const AUDIO_FORMATS = [
  { id: 'mp3', label: 'MP3', hint: '192 kbps', plus: false },
  { id: 'm4a', label: 'M4A', hint: 'AAC 192 kbps', plus: true },
  { id: 'wav', label: 'WAV', hint: 'sin compresión', plus: true },
  { id: 'flac', label: 'FLAC', hint: 'lossless', plus: true },
];
const QUALITIES = [
  { id: 'fast', label: 'Veloz', preset: 'ultrafast', crf: 26, icon: '⚡' },
  { id: 'balanced', label: 'Equilibrada', preset: 'veryfast', crf: 23, icon: '⚖️' },
  { id: 'high', label: 'Alta', preset: 'medium', crf: 19, icon: '💎' },
] as const;

const VIDEO_EXT = ['mp4', 'mov', 'mkv', 'webm', 'avi', 'flv', 'wmv', 'm4v', 'mpg', 'mpeg', '3gp', 'ts'];
const AUDIO_EXT = ['mp3', 'wav', 'flac', 'm4a', 'aac', 'ogg', 'opus', 'wma', 'aiff'];

let seq = 0;
const uid = () => `job-${Date.now()}-${++seq}`;
const cx = (...p: (string | false | null | undefined)[]) => p.filter(Boolean).join(' ');
const extOf = (n: string) => (n.match(/\.([a-z0-9]+)$/i)?.[1] || '').toLowerCase();
const baseOf = (n: string) => n.replace(/\.[^.]+$/, '');
const safe = (n: string) => n.replace(/[\\/:*?"<>|]+/g, '_').slice(0, 90) || 'clipedia';

function kindOf(f: File): Kind | null {
  if (f.type.startsWith('video/')) return 'video';
  if (f.type.startsWith('audio/')) return 'audio';
  const e = extOf(f.name);
  if (VIDEO_EXT.includes(e)) return 'video';
  if (AUDIO_EXT.includes(e)) return 'audio';
  return null;
}
function fmtBytes(b: number) {
  if (!b) return '0 B';
  if (b < 1024) return b + ' B';
  if (b < 1048576) return (b / 1024).toFixed(0) + ' KB';
  if (b < 1073741824) return (b / 1048576).toFixed(1) + ' MB';
  return (b / 1073741824).toFixed(2) + ' GB';
}
function fmtDur(s: number) {
  if (!s || !Number.isFinite(s)) return '—';
  const m = Math.floor(s / 60);
  const r = Math.floor(s % 60);
  return m > 0 ? `${m}m ${String(r).padStart(2, '0')}s` : `${r}s`;
}
function loadFFmpegLib(): Promise<any> {
  return new Promise((resolve, reject) => {
    const w = window as any;
    if (w.FFmpegWASM) return resolve(w.FFmpegWASM);
    const s = document.createElement('script');
    s.src = '/ffmpeg.js';
    s.onload = () => resolve(w.FFmpegWASM);
    s.onerror = () => reject(new Error('No se pudo cargar /ffmpeg.js'));
    document.head.appendChild(s);
  });
}
function probeFile(file: File, kind: Kind): Promise<Meta> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const el = document.createElement(kind === 'video' ? 'video' : 'audio') as HTMLVideoElement;
    const done = (m: Meta) => { URL.revokeObjectURL(url); resolve(m); };
    const fail = () => done({ w: 0, h: 0, duration: 0 });
    el.preload = 'metadata';
    el.onloadedmetadata = () => done({
      w: (el as HTMLVideoElement).videoWidth || 0,
      h: (el as HTMLVideoElement).videoHeight || 0,
      duration: Number.isFinite(el.duration) ? el.duration : 0,
    });
    el.onerror = fail;
    window.setTimeout(fail, 8000);
    el.src = url;
  });
}

/* ══════════════ ICONOS ══════════════ */
const Ico = {
  film: (c: string) => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={c}><rect x="2" y="4" width="20" height="16" rx="2.5" /><path d="M7 4v16M17 4v16M2 10h20M2 15h20" /></svg>),
  wave: (c: string) => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className={c}><path d="M3 12h2M7 7v10M11 4v16M15 8v8M19 11v2M21 12h1" /></svg>),
  up: (c: string) => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={c}><path d="M12 16V4" /><path d="m7 9 5-5 5 5" /><path d="M4 20h16" /></svg>),
  down: (c: string) => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={c}><path d="M12 4v12" /><path d="m7 11 5 5 5-5" /><path d="M4 20h16" /></svg>),
  check: (c: string) => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className={c}><path d="m4 12.5 5.5 5.5L20 6.5" /></svg>),
  x: (c: string) => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" className={c}><path d="M18 6 6 18M6 6l12 12" /></svg>),
  retry: (c: string) => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={c}><path d="M21 12a9 9 0 1 1-3-6.7" /><path d="M21 4v5h-5" /></svg>),
  lock: (c: string) => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className={c}><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></svg>),
  bolt: (c: string) => (<svg viewBox="0 0 24 24" fill="currentColor" className={c}><path d="M13 2 3 14h7l-1 8 10-12h-7z" /></svg>),
  note: (c: string) => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={c}><path d="M9 18V5l11-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="17" cy="16" r="3" /></svg>),
};

export default function Converter() {
  const { t } = useI18n();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [dragging, setDragging] = useState(false);
  const [running, setRunning] = useState(false);
  const [engine, setEngine] = useState<'idle' | 'loading' | 'ready'>('idle');
  const [engineMsg, setEngineMsg] = useState('');
  const [videoFormat, setVideoFormat] = useState('mp4');
  const [videoRes, setVideoRes] = useState(720);
  const [audioFormat, setAudioFormat] = useState('mp3');
  const [quality, setQuality] = useState<(typeof QUALITIES)[number]['id']>('balanced');
  const [isPlus, setIsPlus] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const [log, setLog] = useState('');

  const inputRef = useRef<HTMLInputElement>(null);
  const ffRef = useRef<any>(null);
  const jobsRef = useRef<Job[]>([]);
  const curRef = useRef<string | null>(null);
  const durRef = useRef(0);
  const stopRef = useRef(false);
  const probingRef = useRef(false);
  const lastTickRef = useRef(0);
  const dragDepth = useRef(0);
  jobsRef.current = jobs;

  /* ── plan Plus ── */
  useEffect(() => {
    let alive = true;
    const supabase = createClient();
    async function refresh() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { if (alive) setIsPlus(false); return; }
      if (BETA_PLUS_UNLOCK) { if (alive) setIsPlus(true); return; }
      const { data: sub } = await supabase.from('subscriptions').select('plan,status').eq('user_id', user.id).single();
      if (alive) setIsPlus(!!sub && sub.plan === 'plus' && sub.status === 'active');
    }
    refresh();
    const { data: l } = supabase.auth.onAuthStateChange(() => refresh());
    return () => { alive = false; l.subscription.unsubscribe(); };
  }, []);

  useEffect(() => {
    if (isPlus) return;
    if (videoRes === 1080 || videoRes === 2160) setVideoRes(720);
    if (audioFormat !== 'mp3') setAudioFormat('mp3');
  }, [isPlus, videoRes, audioFormat]);

  /* ── limpieza total al desmontar ── */
  useEffect(() => () => {
    stopRef.current = true;
    jobsRef.current.forEach((j) => j.outUrl && URL.revokeObjectURL(j.outUrl));
    if (ffRef.current) { try { ffRef.current.terminate(); } catch {} ffRef.current = null; }
  }, []);

  /* ── medidor de metadatos: uno por vez ── */
  useEffect(() => {
    if (probingRef.current) return;
    const next = jobs.find((j) => j.meta === null);
    if (!next) return;
    probingRef.current = true;
    probeFile(next.file, next.kind)
      .then((meta) => setJobs((p) => p.map((j) => (j.id === next.id ? { ...j, meta } : j))))
      .finally(() => { probingRef.current = false; });
  }, [jobs]);

  const addFiles = useCallback((list: FileList | File[]) => {
    const incoming = Array.from(list);
    const accepted: Job[] = [];
    let rejected = 0;
    for (const f of incoming) {
      const k = kindOf(f);
      if (!k) { rejected++; continue; }
      accepted.push({ id: uid(), file: f, kind: k, extractAudio: false, status: 'queued', progress: 0, meta: null });
    }
    if (accepted.length) setJobs((p) => [...p, ...accepted]);
    if (rejected) setLog(t('converter.tpl.rejected', { n: rejected }));
  }, []);

  const removeJob = (id: string) => {
    setJobs((p) => {
      const j = p.find((x) => x.id === id);
      if (j?.outUrl) URL.revokeObjectURL(j.outUrl);
      return p.filter((x) => x.id !== id);
    });
  };
  const retryJob = (id: string) => setJobs((p) => p.map((j) => (j.id === id ? { ...j, status: 'queued', progress: 0, error: undefined } : j)));
  const toggleExtract = (id: string) => setJobs((p) => p.map((j) => (j.id === id ? { ...j, extractAudio: !j.extractAudio } : j)));
  const clearDone = () => {
    setJobs((p) => {
      p.forEach((j) => j.status === 'done' && j.outUrl && URL.revokeObjectURL(j.outUrl));
      return p.filter((j) => j.status !== 'done');
    });
  };

  /* ── motor FFmpeg (una sola instancia para toda la cola) ── */
  const ensureFF = useCallback(async () => {
    if (ffRef.current) return ffRef.current;
    setEngine('loading');
    setEngineMsg(t('converter.engine.local'));
    const { FFmpeg } = await loadFFmpegLib();
    const ff = new FFmpeg();
    ff.on('log', ({ message }: any) => setLog(String(message)));
    ff.on('progress', ({ progress, time }: any) => {
      const id = curRef.current;
      if (!id) return;
      const now = performance.now();
      if (now - lastTickRef.current < 90) return;
      lastTickRef.current = now;
      const d = durRef.current;
      const raw = d > 0 ? (Number(time) || 0) / 1_000_000 / d : Number(progress) || 0;
      const p = Math.max(0, Math.min(1, raw));
      setJobs((prev) => prev.map((j) => (j.id === id ? { ...j, progress: p } : j)));
    });
    setEngineMsg(t('converter.engine.wasm'));
    const coreURL = await toBlobURL(CORE_JS, 'text/javascript');
    const wasmURL = await toBlobURL(CORE_WASM, 'application/wasm');
    setEngineMsg('Arrancando motor…');
    await ff.load({ coreURL, wasmURL });
    ffRef.current = ff;
    setEngine('ready');
    setEngineMsg('');
    return ff;
  }, []);

  const buildArgs = (j: Job, inName: string, outName: string): string[] => {
    const q = QUALITIES.find((x) => x.id === quality)!;
    const wantsAudio = j.kind === 'audio' || j.extractAudio;
    if (wantsAudio) {
      if (audioFormat === 'wav') return ['-i', inName, '-vn', '-acodec', 'pcm_s16le', '-ar', '44100', '-y', outName];
      if (audioFormat === 'flac') return ['-i', inName, '-vn', '-acodec', 'flac', '-ar', '44100', '-y', outName];
      if (audioFormat === 'm4a') return ['-i', inName, '-vn', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-y', outName];
      return ['-i', inName, '-vn', '-c:a', 'libmp3lame', '-b:a', '192k', '-ar', '44100', '-y', outName];
    }
    if (videoFormat === 'gif') {
      return ['-i', inName, '-vf', "scale=-2:'min(480,ih)':flags=lanczos,fps=12,split[s0][s1];[s0]palettegen[p];[s1][p]paletteuse", '-an', '-y', outName];
    }
    const vf = `scale='if(gte(iw,ih),-2,${videoRes})':'if(gte(iw,ih),${videoRes},-2)':flags=lanczos`;
    const args = ['-i', inName, '-vf', vf, '-c:v', 'libx264', '-preset', q.preset, '-crf', String(q.crf), '-pix_fmt', 'yuv420p'];
    if (j.meta?.duration) args.push('-r', '30');
    args.push('-c:a', 'aac', '-b:a', '192k');
    if (videoFormat !== 'mkv') args.push('-movflags', '+faststart');
    args.push('-y', outName);
    return args;
  };

  const outExtFor = (j: Job) => (j.kind === 'audio' || j.extractAudio ? audioFormat : videoFormat);

  const processOne = async (ff: any, j: Job) => {
    const inName = `in_${j.id.replace(/[^a-z0-9]/gi, '')}.${extOf(j.file.name) || 'bin'}`;
    const ext = outExtFor(j);
    const outName = `out_${j.id.replace(/[^a-z0-9]/gi, '')}.${ext}`;
    const wantsAudio = j.kind === 'audio' || j.extractAudio;
    const suffix = wantsAudio ? '' : videoFormat === 'gif' ? '_clipedia' : `_${videoRes}p`;
    const finalName = `${safe(baseOf(j.file.name))}${suffix}_clipedia.${ext}`;

    curRef.current = j.id;
    durRef.current = j.meta?.duration || 0;
    lastTickRef.current = 0;
    const t0 = performance.now();
    setJobs((p) => p.map((x) => (x.id === j.id ? { ...x, status: 'converting', progress: 0, error: undefined } : x)));

    try {
      await ff.writeFile(inName, await fetchFile(j.file));
      const code = await ff.exec(buildArgs(j, inName, outName));
      if (stopRef.current) throw new Error('STOPPED');
      if (code !== 0) throw new Error(`FFmpeg devolvió código ${code}`);
      const data = await ff.readFile(outName);
      if (!data || (data as Uint8Array).length === 0) throw new Error(t('converter.err.emptyOutput'));
      const bytes = (data as Uint8Array).length;
      const mime = wantsAudio
        ? 'audio/' + (ext === 'm4a' ? 'mp4' : ext)
        : ext === 'gif' ? 'image/gif' : 'video/' + (ext === 'mov' ? 'quicktime' : ext === 'mkv' ? 'x-matroska' : 'mp4');
      const url = URL.createObjectURL(new Blob([data as unknown as BlobPart], { type: mime }));
      setJobs((p) => p.map((x) => (x.id === j.id ? { ...x, status: 'done', progress: 1, outUrl: url, outName: finalName, outBytes: bytes, ms: performance.now() - t0 } : x)));
    } catch (e: any) {
      const stopped = stopRef.current || String(e?.message) === 'STOPPED';
      setJobs((p) => p.map((x) => (x.id === j.id ? { ...x, status: stopped ? 'queued' : 'error', progress: 0, error: stopped ? undefined : String(e?.message || e) } : x)));
      if (stopped) throw e;
    } finally {
      curRef.current = null;
      // MEMFS se limpia SIEMPRE: sin esto, 20 archivos acumulan GB y la pestaña muere.
      try { await ff.deleteFile(inName); } catch {}
      try { await ff.deleteFile(outName); } catch {}
    }
  };

  const runQueue = async () => {
    if (running) return;
    stopRef.current = false;
    setRunning(true);
    setLog('');
    try {
      let ff = await ensureFF();
      const pending = jobsRef.current.filter((j) => j.status === 'queued' || j.status === 'error' || j.status === 'stopped');
      for (const j of pending) {
        if (stopRef.current) break;
        try {
          await processOne(ff, j);
        } catch {
          // instancia terminada por el usuario: cortamos la cola
          break;
        }
      }
    } catch (e: any) {
      setLog(String(e?.message || e));
    } finally {
      curRef.current = null;
      setRunning(false);
    }
  };

  const stopQueue = () => {
    stopRef.current = true;
    if (ffRef.current) { try { ffRef.current.terminate(); } catch {} ffRef.current = null; }
    setEngine('idle');
    setRunning(false);
  };

  const download = (j: Job) => {
    if (!j.outUrl || !j.outName) return;
    const a = document.createElement('a');
    a.href = j.outUrl; a.download = j.outName;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
  };
  const downloadAll = async () => {
    const done = jobsRef.current.filter((j) => j.status === 'done' && j.outUrl);
    for (const j of done) { download(j); await new Promise((r) => setTimeout(r, 450)); }
  };

  /* ── estadísticas ── */
  const stats = useMemo(() => {
    const total = jobs.length;
    const done = jobs.filter((j) => j.status === 'done').length;
    const failed = jobs.filter((j) => j.status === 'error').length;
    const pending = jobs.filter((j) => j.status === 'queued' || j.status === 'stopped').length;
    const inBytes = jobs.reduce((a, j) => a + j.file.size, 0);
    const outBytes = jobs.reduce((a, j) => a + (j.outBytes || 0), 0);
    const videos = jobs.filter((j) => j.kind === 'video' && !j.extractAudio).length;
    const audios = jobs.filter((j) => j.kind === 'audio' || j.extractAudio).length;
    const cur = jobs.find((j) => j.status === 'converting');
    const overall = total ? (done + (cur?.progress || 0)) / total : 0;
    return { total, done, failed, pending, inBytes, outBytes, videos, audios, cur, overall };
  }, [jobs]);

  const upscaling = useMemo(
    () => jobs.some((j) => j.kind === 'video' && !j.extractAudio && j.meta && j.meta.w > 0 && videoRes > Math.min(j.meta.w, j.meta.h)),
    [jobs, videoRes]
  );

  /* ── drag & drop global ── */
  const onDragEnter = (e: React.DragEvent) => {
    if (!Array.from(e.dataTransfer.types).includes('Files')) return;
    e.preventDefault(); dragDepth.current++; setDragging(true);
  };
  const onDragOver = (e: React.DragEvent) => { if (Array.from(e.dataTransfer.types).includes('Files')) e.preventDefault(); };
  const onDragLeave = (e: React.DragEvent) => {
    if (!Array.from(e.dataTransfer.types).includes('Files')) return;
    dragDepth.current--; if (dragDepth.current <= 0) { dragDepth.current = 0; setDragging(false); }
  };
  const onDrop = (e: React.DragEvent) => {
    if (!Array.from(e.dataTransfer.types).includes('Files')) return;
    e.preventDefault(); dragDepth.current = 0; setDragging(false);
    addFiles(e.dataTransfer.files);
  };

  const chip = (active: boolean, disabled = false) => cx(
    'rounded-xl border px-3 py-2 text-left transition',
    disabled ? 'cursor-not-allowed border-slate-800 bg-slate-900/40 opacity-50'
      : active ? 'border-cyan-400 bg-gradient-to-b from-cyan-500/25 to-slate-900 shadow-[0_0_14px_rgba(34,211,238,0.25)]'
        : 'border-slate-700 bg-slate-900/60 hover:border-slate-500'
  );

  /* ══════════ PANEL DE AJUSTES ══════════ */
  const settings = (
    <div className="space-y-4">
      {stats.videos > 0 && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-3.5">
          <div className="mb-2.5 flex items-center justify-between">
            <span className="flex items-center gap-2 text-[11px] font-black uppercase tracking-wider text-cyan-300">
              {Ico.film('h-4 w-4')} Video
            </span>
            <span className="rounded-md bg-cyan-500/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-cyan-300">{stats.videos}</span>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {VIDEO_FORMATS.map((f) => (
              <button key={f.id} type="button" disabled={running} onClick={() => setVideoFormat(f.id)} className={chip(videoFormat === f.id, running)}>
                <span className="block text-[12px] font-black text-white">{f.label}</span>
                <span className="block truncate text-[9px] text-slate-400">{f.hint}</span>
              </button>
            ))}
          </div>
          {videoFormat !== 'gif' && (
            <>
              <p className="mb-1.5 mt-3 text-[9px] font-bold uppercase tracking-wider text-slate-500">{t('converter.out.shortSide')}</p>
              <div className="grid grid-cols-4 gap-1.5">
                {RESOLUTIONS.map((r) => {
                  const lock = r.plus && !isPlus;
                  return (
                    <button key={r.id} type="button" disabled={lock || running} onClick={() => setVideoRes(r.id)}
                      className={cx(chip(videoRes === r.id, lock || running), 'flex items-center justify-center gap-1 px-1 py-2')}>
                      <span className="text-[11px] font-black text-white">{r.label}</span>
                      {lock && Ico.lock('h-3 w-3 text-amber-400')}
                    </button>
                  );
                })}
              </div>
              <p className="mb-1.5 mt-3 text-[9px] font-bold uppercase tracking-wider text-slate-500">{t('converter.out.quality')}</p>
              <div className="grid grid-cols-3 gap-1.5">
                {QUALITIES.map((q) => (
                  <button key={q.id} type="button" disabled={running} onClick={() => setQuality(q.id)}
                    className={cx(chip(quality === q.id, running), 'px-1 py-2 text-center')}>
                    <span className="block text-[13px] leading-none">{q.icon}</span>
                    <span className="mt-1 block text-[10px] font-bold text-white">{q.label}</span>
                  </button>
                ))}
              </div>
              {upscaling && (
                <p className="mt-2.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-2 text-[10px] leading-relaxed text-amber-200">
                  ⚠️ Algún origen es más chico que {videoRes}p: se escala por interpolación (más peso, no más detalle real).
                </p>
              )}
            </>
          )}
        </div>
      )}

      {stats.audios > 0 && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-3.5">
          <div className="mb-2.5 flex items-center justify-between">
            <span className="flex items-center gap-2 text-[11px] font-black uppercase tracking-wider text-emerald-300">
              {Ico.wave('h-4 w-4')} Audio
            </span>
            <span className="rounded-md bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-emerald-300">{stats.audios}</span>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {AUDIO_FORMATS.map((f) => {
              const lock = f.plus && !isPlus;
              return (
                <button key={f.id} type="button" disabled={lock || running} onClick={() => setAudioFormat(f.id)} className={chip(audioFormat === f.id, lock || running)}>
                  <span className="flex items-center gap-1 text-[12px] font-black text-white">{f.label}{lock && Ico.lock('h-3 w-3 text-amber-400')}</span>
                  <span className="block truncate text-[9px] text-slate-400">{f.hint}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {!isPlus && (
        <a href="/plus" className="block rounded-2xl border border-violet-500/30 bg-gradient-to-br from-violet-500/10 to-fuchsia-500/5 p-3.5 transition hover:border-violet-400/60">
          <p className="flex items-center gap-1.5 text-[11px] font-black text-violet-200">{Ico.bolt('h-3.5 w-3.5')} Clipedia Plus</p>
          <p className="mt-1 text-[10px] leading-relaxed text-slate-400">{t('converter.plus.formats')}</p>
        </a>
      )}
      {isPlus && BETA_PLUS_UNLOCK && (
        <p className="rounded-2xl border border-cyan-500/25 bg-cyan-500/5 px-3.5 py-2.5 text-[10px] font-semibold text-cyan-200">
          🎁 Beta privada: todas las calidades desbloqueadas.
        </p>
      )}

      <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-3.5">
        <p className="flex items-center gap-1.5 text-[11px] font-black text-fuchsia-300">🔒 Todo en tu equipo</p>
        <p className="mt-1 text-[10px] leading-relaxed text-slate-400">
          Ningún archivo se sube a internet. FFmpeg corre dentro de esta pestaña y la cola avanza de a uno para no saturar tu memoria.
        </p>
      </div>
    </div>
  );

  /* ══════════ FILA DE LA COLA ══════════ */
  const row = (j: Job, index: number) => {
    const wantsAudio = j.kind === 'audio' || j.extractAudio;
    const hue = j.status === 'done' ? 'emerald' : j.status === 'error' ? 'rose' : wantsAudio ? 'emerald' : 'cyan';
    const meta = j.meta;
    const resLabel = meta && meta.w ? `${meta.w}×${meta.h}` : j.kind === 'video' ? 'video' : 'audio';
    return (
      <div key={j.id}
        className={cx(
          'group relative flex items-center gap-3 overflow-hidden rounded-xl border px-3 py-2.5 transition',
          j.status === 'converting' ? 'border-cyan-400/70 bg-cyan-500/[0.07] shadow-[0_0_18px_rgba(34,211,238,0.15)]'
            : j.status === 'done' ? 'border-emerald-500/35 bg-emerald-500/[0.05]'
              : j.status === 'error' ? 'border-rose-500/40 bg-rose-500/[0.06]'
                : 'border-slate-800 bg-slate-900/50 hover:border-slate-700'
        )}>
        <span className={cx('flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border',
          j.status === 'done' ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-300'
            : j.status === 'error' ? 'border-rose-400/50 bg-rose-500/15 text-rose-300'
              : wantsAudio ? 'border-emerald-400/35 bg-emerald-500/10 text-emerald-300'
                : 'border-cyan-400/35 bg-cyan-500/10 text-cyan-300')}>
          {j.status === 'done' ? Ico.check('h-4 w-4')
            : j.status === 'converting' ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-cyan-300 border-t-transparent" />
              : wantsAudio ? Ico.wave('h-4 w-4') : Ico.film('h-4 w-4')}
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="shrink-0 font-mono text-[9px] font-bold text-slate-600">{String(index + 1).padStart(2, '0')}</span>
            <p className="truncate text-[12.5px] font-bold text-slate-100">{j.file.name}</p>
          </div>
          <p className="mt-0.5 truncate font-mono text-[10px] text-slate-500">
            {fmtBytes(j.file.size)} · {resLabel} · {fmtDur(meta?.duration || 0)}
            {j.status === 'done' && j.outBytes ? <span className="text-emerald-400"> → {fmtBytes(j.outBytes)}</span> : null}
            {j.status === 'done' && j.ms ? <span className="text-slate-600"> · {(j.ms / 1000).toFixed(1)}s</span> : null}
          </p>
          {j.status === 'converting' && (
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-violet-500 transition-all duration-200" style={{ width: `${Math.round(j.progress * 100)}%` }} />
            </div>
          )}
          {j.status === 'error' && <p className="mt-1 truncate text-[10px] font-semibold text-rose-300" title={j.error}>{j.error}</p>}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {j.status === 'converting' && (
            <span className="font-mono text-[11px] font-black text-cyan-300">{Math.round(j.progress * 100)}%</span>
          )}
          {j.kind === 'video' && j.status === 'queued' && !running && (
            <button type="button" onClick={() => toggleExtract(j.id)}
              title={j.extractAudio ? t('converter.row.toVideo') : t('converter.row.extractAudio')}
              className={cx('flex h-7 items-center gap-1 rounded-lg border px-2 text-[10px] font-bold transition',
                j.extractAudio ? 'border-emerald-400/60 bg-emerald-500/15 text-emerald-200' : 'border-slate-700 bg-slate-800/60 text-slate-400 hover:text-slate-200')}>
              {Ico.note('h-3 w-3')}<span className="hidden sm:inline">{j.extractAudio ? 'audio' : 'video'}</span>
            </button>
          )}
          {j.status === 'done' && (
            <button type="button" onClick={() => download(j)} title={t('converter.act.download') + ' ' + j.outName}
              className="flex h-8 items-center gap-1.5 rounded-lg bg-gradient-to-r from-emerald-400 to-green-500 px-2.5 text-[11px] font-black text-[#04140b] transition hover:brightness-110 active:scale-95">
              {Ico.down('h-3.5 w-3.5')}<span className="hidden sm:inline">Bajar</span>
            </button>
          )}
          {j.status === 'error' && (
            <button type="button" onClick={() => retryJob(j.id)} title={t('converter.act.retry')}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-amber-400/50 bg-amber-500/15 text-amber-300 transition hover:bg-amber-500/25 active:scale-95">
              {Ico.retry('h-3.5 w-3.5')}
            </button>
          )}
          {j.status !== 'converting' && (
            <button type="button" onClick={() => removeJob(j.id)} title={t('converter.row.remove')}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-800/60 text-slate-400 transition hover:border-rose-500/50 hover:text-rose-300 active:scale-95">
              {Ico.x('h-3.5 w-3.5')}
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="relative min-h-[70vh] w-full" onDragEnter={onDragEnter} onDragOver={onDragOver} onDragLeave={onDragLeave} onDrop={onDrop}>
      <style>{`.cv-scroll::-webkit-scrollbar{width:8px}.cv-scroll::-webkit-scrollbar-track{background:#0a1020;border-radius:8px}.cv-scroll::-webkit-scrollbar-thumb{background:linear-gradient(180deg,#22d3ee,#8b5cf6);border-radius:8px}`}</style>

      {dragging && (
        <div className="pointer-events-none fixed inset-0 z-[120] flex items-center justify-center bg-cyan-400/10 backdrop-blur-sm">
          <div className="rounded-3xl border-2 border-dashed border-cyan-400 bg-slate-950/95 px-12 py-8 text-center shadow-2xl shadow-cyan-500/25">
            {Ico.up('mx-auto h-10 w-10 text-cyan-300')}
            <p className="mt-3 text-lg font-black text-cyan-200">{t('converter.drop.queueTitle')}</p>
            <p className="mt-1 text-xs text-slate-400">{t('converter.drop.multi')}</p>
          </div>
        </div>
      )}

      <div className="mx-auto w-full max-w-[1240px] px-4 py-6 sm:px-6 lg:py-10">
        {/* HEADER */}
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-cyan-300">
              🔒 {t('converter.head.badge')}
            </span>
            <h1 className="mt-2.5 text-3xl font-black tracking-tight sm:text-4xl">
              <span className="bg-gradient-to-r from-cyan-300 via-sky-300 to-violet-400 bg-clip-text text-transparent">{t('converter.head.title')}</span>{' '}
              <span className="text-white">{t('converter.head.titleB')}</span>
            </h1>
            <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-slate-400">
              {t('converter.head.subA')} <strong className="text-slate-200">{t('converter.head.subBold')}</strong> {t('converter.head.subB')}
            </p>
          </div>
          {stats.total > 0 && (
            <div className="flex shrink-0 gap-2">
              {[
                { k: t('converter.stats.queued'), v: stats.pending, c: 'text-slate-200' },
                { k: t('converter.stats.ready'), v: stats.done, c: 'text-emerald-300' },
                { k: t('converter.stats.failed'), v: stats.failed, c: 'text-rose-300' },
              ].map((s) => (
                <div key={s.k} className="rounded-xl border border-slate-800 bg-slate-900/60 px-3 py-2 text-center">
                  <p className={cx('font-mono text-lg font-black leading-none', s.c)}>{s.v}</p>
                  <p className="mt-1 text-[9px] font-bold uppercase tracking-wider text-slate-500">{s.k}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* DROPZONE */}
        <input ref={inputRef} type="file" multiple className="hidden"
          accept="video/*,audio/*,.mkv,.mov,.avi,.webm,.flv,.wmv,.m4v,.mp3,.wav,.flac,.m4a,.aac,.ogg,.opus"
          onChange={(e) => { if (e.target.files) addFiles(e.target.files); e.target.value = ''; }} />

        {stats.total === 0 ? (
          <button type="button" onClick={() => inputRef.current?.click()}
            className="group flex w-full flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed border-slate-700 bg-slate-900/30 px-6 py-16 text-center transition hover:border-cyan-400/70 hover:bg-cyan-500/[0.04]">
            <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 via-sky-400 to-violet-500 text-[#04101f] shadow-lg shadow-cyan-500/25 transition group-hover:scale-105">
              {Ico.up('h-7 w-7')}
            </span>
            <p className="text-lg font-black text-white">{t('converter.drop.title')}</p>
            <p className="text-sm text-slate-400">{t('converter.drop.clickMulti')}</p>
            <div className="mt-2 flex flex-wrap justify-center gap-1.5">
              {['MP4', 'MOV', 'MKV', 'WEBM', 'AVI', 'MP3', 'WAV', 'FLAC', 'M4A'].map((f) => (
                <span key={f} className="rounded-md border border-slate-700 bg-slate-900/70 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-400">{f}</span>
              ))}
            </div>
          </button>
        ) : (
          <button type="button" onClick={() => inputRef.current?.click()} disabled={running}
            className="mb-4 flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-700 bg-slate-900/30 py-3.5 text-[13px] font-bold text-slate-300 transition hover:border-cyan-400/70 hover:text-cyan-200 disabled:opacity-40">
            {Ico.up('h-4 w-4')} Agregar más archivos
          </button>
        )}

        {/* CUERPO */}
        {stats.total > 0 && (
          <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
            {/* COLA */}
            <div className="min-w-0">
              <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-3">
                <div className="mb-2.5 flex items-center justify-between gap-2 px-1">
                  <span className="text-[11px] font-black uppercase tracking-wider text-slate-400">
                    Cola · {stats.total} {stats.total === 1 ? t('converter.queue.file') : t('converter.queue.files')}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {stats.done > 0 && (
                      <>
                        <button type="button" onClick={downloadAll}
                          className="flex h-7 items-center gap-1.5 rounded-lg border border-emerald-400/50 bg-emerald-500/15 px-2.5 text-[10px] font-black text-emerald-200 transition hover:bg-emerald-500/25">
                          {Ico.down('h-3 w-3')} Bajar todos ({stats.done})
                        </button>
                        <button type="button" onClick={clearDone} disabled={running}
                          className="h-7 rounded-lg border border-slate-700 bg-slate-800/60 px-2.5 text-[10px] font-bold text-slate-400 transition hover:text-slate-200 disabled:opacity-40">
                          Limpiar listos
                        </button>
                      </>
                    )}
                    <button type="button" onClick={() => setPanelOpen((v) => !v)}
                      className="h-7 rounded-lg border border-cyan-400/50 bg-cyan-500/10 px-2.5 text-[10px] font-black text-cyan-200 lg:hidden">
                      {panelOpen ? 'Ocultar ajustes' : 'Ajustes'}
                    </button>
                  </div>
                </div>

                {(running || stats.overall > 0) && (
                  <div className="mb-2.5 px-1">
                    <div className="mb-1 flex items-center justify-between text-[10px] font-bold">
                      <span className="text-slate-400">{running ? t('converter.tpl.converting', { a: stats.done + 1, b: stats.total }) : t('converter.tpl.completed', { a: stats.done, b: stats.total })}</span>
                      <span className="font-mono text-cyan-300">{Math.round(stats.overall * 100)}%</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                      <div className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-sky-400 to-violet-500 transition-all duration-300" style={{ width: `${Math.round(stats.overall * 100)}%` }} />
                    </div>
                  </div>
                )}

                <div className="cv-scroll max-h-[52vh] space-y-1.5 overflow-y-auto pr-1 lg:max-h-[58vh]">
                  {jobs.map(row)}
                </div>
              </div>

              {engine === 'loading' && (
                <p className="mt-2 flex items-center gap-2 px-1 text-[11px] font-semibold text-cyan-300">
                  <span className="h-3 w-3 animate-spin rounded-full border-2 border-cyan-400 border-t-transparent" />
                  {engineMsg}
                </p>
              )}
              {log && !running && (
                <p className="mt-2 truncate px-1 font-mono text-[10px] text-slate-600" title={log}>{log}</p>
              )}
              {stats.done > 1 && (
                <p className="mt-2 px-1 text-[10px] leading-relaxed text-slate-500">
                  Al bajar todos, tu navegador puede pedir permiso para descargar varios archivos seguidos.
                </p>
              )}
            </div>

            {/* AJUSTES */}
            <aside className={cx('lg:block', panelOpen ? 'block' : 'hidden')}>
              <div className="lg:sticky lg:top-4">{settings}</div>
            </aside>
          </div>
        )}

        {stats.total === 0 && (
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {[
              { t: t('converter.feat.batchT'), d: t('converter.feat.batchD'), i: '📚' },
              { t: t('converter.feat.audioT'), d: t('converter.feat.audioD'), i: '🎵' },
              { t: t('converter.feat.privacyT'), d: t('converter.feat.privacyD'), i: '🔒' },
            ].map((c) => (
              <div key={c.t} className="rounded-2xl border border-slate-800 bg-slate-900/40 p-4">
                <p className="text-xl">{c.i}</p>
                <p className="mt-2 text-[13px] font-black text-white">{c.t}</p>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-400">{c.d}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* BARRA DE ACCIÓN */}
      {stats.total > 0 && (
        <div className="sticky bottom-0 z-40 border-t border-cyan-500/20 bg-[#050b18]/95 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] backdrop-blur-md">
          <div className="mx-auto flex w-full max-w-[1240px] items-center gap-3 px-4 sm:px-6">
            <div className="hidden min-w-0 flex-1 sm:block">
              <p className="truncate text-[11px] font-bold text-slate-300">
                {stats.videos > 0 && `${stats.videos} video → ${videoFormat.toUpperCase()}${videoFormat !== 'gif' ? ' ' + videoRes + 'p' : ''}`}
                {stats.videos > 0 && stats.audios > 0 && '  ·  '}
                {stats.audios > 0 && `${stats.audios} audio → ${audioFormat.toUpperCase()}`}
              </p>
              <p className="truncate font-mono text-[10px] text-slate-500">
                Entrada {fmtBytes(stats.inBytes)}{stats.outBytes > 0 && t('converter.tpl.output', { size: fmtBytes(stats.outBytes) })}
              </p>
            </div>
            {running ? (
              <button type="button" onClick={stopQueue}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-500 to-red-500 py-3 text-[13px] font-black text-white shadow-lg shadow-rose-500/25 transition hover:brightness-110 active:scale-[0.99] sm:min-w-[236px] sm:flex-none sm:px-6">
                {Ico.x('h-4 w-4')} Detener cola
              </button>
            ) : (
              <button type="button" onClick={runQueue} disabled={stats.pending === 0 && stats.failed === 0}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 via-sky-400 to-violet-500 py-3 text-[13px] font-black text-[#04101f] shadow-lg shadow-cyan-500/25 transition hover:brightness-110 active:scale-[0.99] disabled:opacity-40 sm:min-w-[236px] sm:flex-none sm:px-6">
                {Ico.bolt('h-4 w-4')}
                {stats.pending + stats.failed > 0 ? t('converter.tpl.convertN', { n: stats.pending + stats.failed, unit: stats.pending + stats.failed === 1 ? t('converter.queue.file') : t('converter.queue.files') }) : 'Todo convertido ✓'}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}