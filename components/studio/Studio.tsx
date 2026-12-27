'use client';
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { toBlobURL } from '@ffmpeg/util';
import { putAsset, getAsset, saveProject, loadProject, clearProject, StoredProject } from '@/lib/projectStore';
import { IconVideo, IconImage, IconText, IconAudio, IconUndo, IconRedo, IconScissors, IconTrash, IconCrop, IconFit, IconPlay, IconPause, IconSkipBack, IconSkipForward, IconSparkles, IconPlayCorel, IconPauseCorel, Icon480p, IconSuperponer } from './icons';
import { ASR_MODELS, ASR_LANGS, AsrModelId, AsrLanguage, asrDownloadedModels, asrSpeedFactor, readAsrPref, writeAsrPref, decodeSegment16k, transcribeSegment, groupWordsIntoCaptions, isAsrBackground } from './asr';
import { extractSegment, extractAudioSegment } from './segmentExtractor';
import { computeChunkBoundaries } from './chunkedExport';
import { CommentStudioModal } from './commentStudio';
import { MediaLibraryModal, SfxResult, StickerResult } from './mediaLibrary';
import { AnimPicker } from './AnimPicker';
import { StudioBrandTitle } from './StudioBrandTitle';
import { SUBTITLE_STUDIO_LOGO } from '@/lib/creator-tool-logos';
import { useI18n } from '@/lib/i18n';
import { usePlan, limitFor } from '@/lib/plan';
import { SubtitleStudioModal, type SubtitleStudioStyle, type SubtitleStudioTarget } from './SubtitleStudioPlus';
import { OpeningStudio } from './OpeningStudio';
import { TitleStudio } from './TitleStudio';
import { CREATOR_TOOLS, IconToolLock } from './CreatorToolIcons';
import { creatorToolsDict } from '@/lib/i18n/creator-tools';
import { studioProjectDict } from '@/lib/i18n/studio-project';
import { CREATOR_TOOL_LOGOS } from '@/lib/creator-tool-logos';
import { FONT_STACKS, FONT_VARIANTS } from './clipediaFonts';
import { buildCpediaDoc, serializeCpedia, parseCpedia, downloadCpedia, fileMatchesAsset, OFFLINE_IMAGE } from './cpediaProject';
import type { CpediaAsset, CpediaDoc } from './cpediaProject';
import StudioPlusGate from '@/components/studio/StudioPlusGate';
import type { StudioGateKey } from '@/lib/i18n/studio-gate';
import OverlayLaneThumbs from '@/components/studio/OverlayLaneThumbs';
import OverlayEnvelope, { EnvelopeToggle } from '@/components/studio/OverlayEnvelope';
import { asrModelsDict } from '@/lib/i18n/asr-models';


type TransitionType =
  | 'none' | 'fade' | 'dissolve' | 'fadeblack' | 'fadewhite' | 'fadegrays' | 'fadefast' | 'fadeslow'
  | 'pixelize' | 'hblur' | 'distance'
  | 'wipeleft' | 'wiperight' | 'wipeup' | 'wipedown' | 'wipetl' | 'wipetr' | 'wipebl' | 'wipebr'
  | 'hlslice' | 'hrslice' | 'vuslice' | 'vdslice'
  | 'squeezeh' | 'squeezev'
  | 'slideleft' | 'slideright' | 'slideup' | 'slidedown'
  | 'smoothleft' | 'smoothright' | 'smoothup' | 'smoothdown'
  | 'coverleft' | 'coverright' | 'coverup' | 'coverdown'
  | 'circleopen' | 'circleclose' | 'circlecrop' | 'rectcrop' | 'radial'
  | 'vertopen' | 'vertclose' | 'horzopen' | 'horzclose'
  | 'diagtl' | 'diagtr' | 'diagbl' | 'diagbr'
  | 'zoomin';

type Clip = {
  id: string; assetId: string; name: string; url: string; duration: number; trimStart: number; trimEnd: number;
  rotate: 0 | 90 | 180 | 270; speed: number; fadeIn: number; fadeOut: number; muted: boolean; volume?: number;
cropX: number; cropY: number;
hasAudio?: boolean;
bytes?: number;
gen?: string;
filter?: FilterType;
adjust?: FilterSpec;
  transition?: { type: TransitionType; duration: number };
};
type ImageOverlay = {
chroma?: boolean; chromaColor?: string; chromaSimilarity?: number; chromaBlend?: number;
sticker?: { frames: number; fps: number; fw: number; fh: number; loop: boolean };
gen?: string;
  id: string; assetId: string; name: string; url: string; start: number; end: number;
  x: number; y: number; size: number; rotate: 0 | 90 | 180 | 270; fadeIn: number; fadeOut: number;
animIn?: OverlayAnim; animInDur?: number; animOut?: OverlayAnimOut; animOutDur?: number;
lane?: number; laneId?: string;
};

type OverlayAnim =
  | 'none'
  | 'pop-bounce'
  | 'bounce-bottom'
  | 'bounce-top'
  | 'bounce-left'
  | 'bounce-right'
  | 'drop-bounce'
  | 'shake-in'
  | 'swing-in'
  | 'neon-in'
  | 'typewriter'
  | 'from-left'
  | 'from-right'
  | 'from-top'
  | 'from-bottom'
  | 'zoom-in'
  | 'zoom-out'
  | 'pop-elastic'
  | 'pulse-in';
type OverlayAnimOut =
  | 'none'
  | 'pop-down'
  | 'bounce-out-bottom'
  | 'bounce-out-top'
  | 'bounce-out-left'
  | 'bounce-out-right'
  | 'shake-out'
  | 'neon-out'
  | 'to-left'
  | 'to-right'
  | 'to-top'
  | 'to-bottom'
  | 'zoom-in'
  | 'zoom-out';
const ANIM_IN_LABELS: Record<OverlayAnim, string> = {
  'none': 'Sin animación',
  'pop-bounce': '💥 Pop con rebote (Impacto)',
  'bounce-bottom': '🏀 Rebote desde abajo',
  'bounce-top': '🏀 Rebote desde arriba',
  'bounce-left': '🏀 Rebote desde izquierda',
  'bounce-right': '🏀 Rebote desde derecha',
  'drop-bounce': '🪨 Caída con pique',
  'shake-in': '📳 Sacudida / Terremoto',
  'swing-in': '🌊 Vaivén / Péndulo',
  'neon-in': '⚡ Destello Neón',
  'typewriter': '⌨️ Máquina de escribir',
  'from-left': '↩️ Deslizar desde izquierda',
  'from-right': '↪️ Deslizar desde derecha',
  'from-top': '⬇️ Deslizar desde arriba',
  'from-bottom': '⬆️ Deslizar desde abajo',
  'pop-elastic': '🎈 Zoom elástico (Pop)',
  'pulse-in': '💓 Pulso / Latido',
  'zoom-in': '🔍 Zoom creciendo',
  'zoom-out': '🔭 Zoom encogiendo',
};
const ANIM_OUT_LABELS: Record<OverlayAnimOut, string> = {
  'none': 'Sin animación',
  'pop-down': '💥 Caída rápida (Pop Out)',
  'bounce-out-bottom': '🏀 Rebote hacia abajo',
  'bounce-out-top': '🏀 Rebote hacia arriba',
  'bounce-out-left': '🏀 Rebote hacia izquierda',
  'bounce-out-right': '🏀 Rebote hacia derecha',
  'shake-out': '📳 Sacudida final',
  'neon-out': '⚡ Apagado Neón',
  'to-left': '⬅️ Deslizar a izquierda',
  'to-right': '➡️ Deslizar a derecha',
  'to-top': '⬆️ Deslizar hacia arriba',
  'to-bottom': '⬇️ Deslizar hacia abajo',
  'zoom-in': '🔍 Zoom creciendo',
  'zoom-out': '🔭 Zoom encogiendo',
};
const TEXT_ANIM_IN_KEYS: OverlayAnim[] = [
  'none', 'pop-bounce', 'bounce-bottom', 'bounce-top', 'bounce-left', 'bounce-right',
  'drop-bounce', 'shake-in', 'swing-in', 'neon-in', 'typewriter',
  'from-left', 'from-right', 'from-top', 'from-bottom',
];
const TEXT_ANIM_OUT_KEYS: OverlayAnimOut[] = [
  'none', 'pop-down', 'bounce-out-bottom', 'bounce-out-top', 'bounce-out-left', 'bounce-out-right',
  'shake-out', 'neon-out', 'to-left', 'to-right', 'to-top', 'to-bottom',
];
const MEDIA_ANIM_IN_KEYS: OverlayAnim[] = (Object.keys(ANIM_IN_LABELS) as OverlayAnim[]).filter((k) => k !== 'typewriter');
const MEDIA_ANIM_OUT_KEYS: OverlayAnimOut[] = Object.keys(ANIM_OUT_LABELS) as OverlayAnimOut[];
type OverlayShape = 'none' | 'round' | 'circle';
type SubtitleStyle = 'static' | 'karaoke-color' | 'karaoke-box' | 'single-word';
type SubtitleEffect = 'none' | 'typewriter' | 'bounce' | 'float' | 'flicker' | 'rise';
type WordTiming = { word: string; start: number; end: number };
type VideoOverlay = {
id: string; assetId: string; name: string; url: string;
start: number; end: number; offset: number;
x: number; y: number; size: number; rotate: 0 | 90 | 180 | 270;
fadeIn: number; fadeOut: number; muted: boolean; volume?: number; shape: OverlayShape; hasAudio?: boolean; srcW?: number; srcH?: number;
animIn?: OverlayAnim; animInDur?: number; animOut?: OverlayAnimOut; animOutDur?: number;
chroma?: boolean; chromaColor?: string; chromaSimilarity?: number; chromaBlend?: number;
lane?: number; laneId?: string;
gen?: string;
};

type TextOverlay = {
  id: string; text: string; start: number; end: number; x: number; y: number; size: number; bold: boolean;
  font: string;
  color: string; fadeIn: number; fadeOut: number; outline?: boolean;
  kind?: 'texto' | 'subtitulo'; laneId?: string; animIn?: OverlayAnim; animInDur?: number; animOut?: OverlayAnimOut; animOutDur?: number;
  subStyle?: SubtitleStyle; highlightColor?: string; words?: WordTiming[];
  subtitleEffect?: SubtitleEffect; subtitleEffectDur?: number;
  shadow?: boolean; shadowColor?: string; shadowOpacity?: number; shadowX?: number; shadowY?: number;
};
type AudioTrack = {
  id: string; assetId: string; name: string; url: string; duration: number; offset: number; start: number;
  volume: number; fadeIn: number; fadeOut: number; muted: boolean; peaks: number[]; sourceVideoId?: string; released?: boolean; laneId?: string;
gen?: string;
};

type TimelineLaneKind = 'audio' | 'image' | 'video' | 'text' | 'subtitle';
type TimelineLane = { id: string; kind: TimelineLaneKind; name: string; muted: boolean; volume?: number };
const TIMELINE_GUTTER_WIDTH = 52;
const DEFAULT_TIMELINE_LANES: TimelineLane[] = [
  { id: 'subtitle-1', kind: 'subtitle', name: 'SUB1', muted: false, volume: 1 },
  { id: 'text-1', kind: 'text', name: 'T1', muted: false, volume: 1 },
  { id: 'image-1', kind: 'image', name: 'I1', muted: false, volume: 1 },
  { id: 'video-1', kind: 'video', name: 'V2', muted: false, volume: 1 },
  { id: 'audio-1', kind: 'audio', name: 'A1', muted: false, volume: 1 },
];
type AspectRatio = '16:9' | '9:16' | '1:1' | '4:3';
type Resolution = '480p' | '720p' | '1080p' | '4K';
type ExportFormat = 'mp4' | 'mov' | 'mkv';
type Quality = 'fast' | 'balanced' | 'high';
type FitMode = 'adaptar' | 'recortar';
type ExportSettings = {
  ratio: AspectRatio; resolution: Resolution; format: ExportFormat;
  quality: Quality; filename: string; fit: FitMode;
};
type ExportProgress = { phase: 'preparing' | 'rendering' | 'packaging' | 'done'; percent: number; speed: number } | null;

const DEFAULT_PPS = 60;
// ===== EDICIÓN FINA POR TECLADO =====
// Un frame del proyecto = 1/30 s (mismo FPS con el que se compone y exportar).
// Mantener la flecha NO usa el auto-repeat del sistema operativo: arrancamos
// un pulso propio, lento y constante, para que el avance fino sea predecible.
const STUDIO_FPS = 30;
const FRAME_STEP = 1 / STUDIO_FPS;
const FRAME_HOLD_DELAY_MS = 320; // espera antes de entrar en avance continuo
const FRAME_HOLD_MS = 90;        // ~11 frames/segundo: lento y controlable

const MIN_PPS = 12;
const MAX_PPS = 1800;
const MIN_LEN = 0.2;
const MIN_OVERLAY_LEN = 0.3;
const DRAG_THRESHOLD = 5;
const WAVEFORM_SAMPLES = 240;
const HEAVY_PEAKS_PER_SEC = 64; // onda de archivos pesados: 64 columnas por segundo
const HISTORY_LIMIT = 60;
const PREVIEW_PROXY_HEIGHT = 360;
const SKIP_HEAVY_BYTES = 2 * 1024 * 1024 * 1024; // >2GB: sin extracción de audio ni proxy al importar
const SAFE_PROC_BYTES = 1.5 * 1024 * 1024 * 1024; // >1.5GB por clip: snippets y export se niegan (techo MEMFS de wasm)
const EXTRACT_THRESHOLD = 300 * 1024 * 1024; // >300MB: el export chunked alimenta por byte-ranges
const CHUNKED_AUDIO_MAX_SECS = 10 * 60; // v1: ventana máxima de audio por byte-ranges por clip
let lastSegmentReason = '';
const IS_MOBILE = typeof navigator !== 'undefined' && /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '');
const UI_HZ = IS_MOBILE ? 15 : 30;

// ===== GENERADOR DE MÁSCARAS DE FORMA PARA OVERLAYS =====
async function generateShapeMask(shape: OverlayShape, width: number, height: number): Promise<Blob | null> {
const canvas = document.createElement('canvas');
canvas.width = width; canvas.height = height;
const ctx = canvas.getContext('2d');
if (!ctx) return null;
ctx.clearRect(0, 0, width, height);
ctx.fillStyle = 'white';
if (shape === 'circle') {
ctx.beginPath(); ctx.arc(width / 2, height / 2, Math.min(width, height) / 2, 0, Math.PI * 2); ctx.fill();
} else {
const r = Math.min(width, height) * 0.1;
ctx.beginPath();
ctx.moveTo(r, 0); ctx.lineTo(width - r, 0); ctx.quadraticCurveTo(width, 0, width, r);
ctx.lineTo(width, height - r); ctx.quadraticCurveTo(width, height, width - r, height);
ctx.lineTo(r, height); ctx.quadraticCurveTo(0, height, 0, height - r);
ctx.lineTo(0, r); ctx.quadraticCurveTo(0, 0, r, 0);
ctx.closePath(); ctx.fill();
}
return new Promise((resolve) => { canvas.toBlob((b) => resolve(b), 'image/png'); });
}

const previewLogs: string[] = [];
const snippetAudioMap = new Map<string, boolean>();

const proxyUrlMap = new Map<string, string>();
const clipBlobMap = new Map<string, Blob>();
function initialProxies(): boolean {
  if (typeof window === 'undefined') return IS_MOBILE;
  try {
    const saved = window.localStorage.getItem('clipedia:proxies');
    if (saved === 'on') return true;
    if (saved === 'off') return false;
  } catch (e) {}
  return IS_MOBILE;
}
let proxiesEnabled = initialProxies();
function previewSrc(c: Clip) { return (proxiesEnabled && proxyUrlMap.get(c.assetId)) || c.url; }

const TRANSITION_TYPES: { id: TransitionType; label: string; icon: string }[] = [
  { id: 'none', label: 'Sin transición', icon: '⊘' },
  { id: 'fade', label: 'Fade', icon: '🌫️' },
  { id: 'dissolve', label: 'Disolver', icon: '💧' },
  { id: 'fadeblack', label: 'Fundido negro', icon: '⬛' },
  { id: 'fadewhite', label: 'Fundido blanco', icon: '⬜' },
  { id: 'fadegrays', label: 'Fundido grises', icon: '🩶' },
  { id: 'pixelize', label: 'Pixelado', icon: '🟪' },
  { id: 'hblur', label: 'Blur', icon: '🌁' },
  { id: 'wipeleft', label: 'Barrido izq', icon: '◀️' },
  { id: 'wiperight', label: 'Barrido der', icon: '▶️' },
  { id: 'wipeup', label: 'Barrido arriba', icon: '⬆️' },
  { id: 'wipedown', label: 'Barrido abajo', icon: '⬇️' },
  { id: 'hlslice', label: 'Persianas H', icon: '🪟' },
  { id: 'vuslice', label: 'Persianas V', icon: '🪟' },
  { id: 'squeezeh', label: 'Granero H', icon: '🚪' },
  { id: 'squeezev', label: 'Granero V', icon: '🚪' },
  { id: 'slideleft', label: 'Deslizar izq', icon: '⏪' },
  { id: 'slideright', label: 'Deslizar der', icon: '⏩' },
  { id: 'slideup', label: 'Deslizar arriba', icon: '🔼' },
  { id: 'slidedown', label: 'Deslizar abajo', icon: '🔽' },
  { id: 'smoothleft', label: 'Suave izq', icon: '🛝' },
  { id: 'smoothright', label: 'Suave der', icon: '🛝' },
  { id: 'circleopen', label: 'Círculo abre', icon: '⭕' },
  { id: 'circleclose', label: 'Círculo cierra', icon: '🔵' },
  { id: 'circlecrop', label: 'Recorte círculo', icon: '🎯' },
  { id: 'rectcrop', label: 'Recorte rect', icon: '📐' },
  { id: 'radial', label: 'Radial', icon: '🌀' },
  { id: 'zoomin', label: 'Zoom in', icon: '🔍' },
  { id: 'diagtl', label: 'Diagonal ↖', icon: '↖️' },
  { id: 'diagbr', label: 'Diagonal ↘', icon: '↘️' },
];

// Fusible: solo nombres que FFmpeg acepta en xfade. Cualquier otro → fade (evita crashes).
const XFADE_VALID = new Set<string>([
  'fade', 'dissolve', 'fadeblack', 'fadewhite', 'fadegrays', 'fadefast', 'fadeslow',
  'pixelize', 'hblur', 'distance',
  'wipeleft', 'wiperight', 'wipeup', 'wipedown', 'wipetl', 'wipetr', 'wipebl', 'wipebr',
  'hlslice', 'hrslice', 'vuslice', 'vdslice', 'squeezeh', 'squeezev',
  'slideleft', 'slideright', 'slideup', 'slidedown',
  'smoothleft', 'smoothright', 'smoothup', 'smoothdown',
  'coverleft', 'coverright', 'coverup', 'coverdown',
  'circleopen', 'circleclose', 'circlecrop', 'rectcrop', 'radial',
  'vertopen', 'vertclose', 'horzopen', 'horzclose',
  'diagtl', 'diagtr', 'diagbl', 'diagbr', 'zoomin',
]);

const RATIO_PRESETS: Record<AspectRatio, { w: number; h: number; label: string }> = {
  '16:9': { w: 1920, h: 1080, label: 'YouTube / Paisaje' },
  '9:16': { w: 1080, h: 1920, label: 'Reels / TikTok' },
  '1:1': { w: 1080, h: 1080, label: 'Feed cuadrado' },
  '4:3': { w: 1440, h: 1080, label: 'Clásico' },
};
const RESOLUTION_PRESETS: Record<Resolution, { factor: number; plus: boolean; label: string }> = {
  '480p': { factor: 480 / 1080, plus: false, label: '480p (SD)' },
  '720p': { factor: 720 / 1080, plus: false, label: '720p (HD)' },
  '1080p': { factor: 1.0, plus: false, label: '1080p (Full HD)' },
  '4K': { factor: 2.0, plus: true, label: '4K (Ultra HD)' },
};
const FORMAT_PRESETS: Record<ExportFormat, { video: string; audio: string; ext: string; label: string }> = {
  mp4: { video: 'libx264', audio: 'aac', ext: 'mp4', label: 'MP4 — Universal' },
  mov: { video: 'libx264', audio: 'aac', ext: 'mov', label: 'MOV — Pro / Apple' },
  mkv: { video: 'libx264', audio: 'aac', ext: 'mkv', label: 'MKV — Matroska' },
};
const QUALITY_PRESETS: Record<Quality, { preset: string; crf264: number; crfVp9: number; bitrate: string; label: string; desc: string }> = {
  fast: { preset: 'ultrafast', crf264: 26, crfVp9: 40, bitrate: '128k', label: 'Veloz', desc: 'Para borradores' },
  balanced: { preset: 'medium', crf264: 23, crfVp9: 32, bitrate: '192k', label: 'Equilibrada', desc: 'Recomendada' },
  high: { preset: 'slow', crf264: 18, crfVp9: 24, bitrate: '320k', label: 'Alta calidad', desc: 'Entrega final' },
};

type FilterType = 'none' | 'cinematic' | 'vlog' | 'retro' | 'life' | 'night' | 'portrait' | 'food' | 'mood' | 'cool' | 'warm' | 'dreamy' | 'film' | 'bw' | 'invert';
type FilterSpec = { b?: number; c?: number; s?: number; sep?: number; g?: number; h?: number; inv?: boolean; blur?: number };
const FILTERS: { id: FilterType; label: string; desc: string; spec: FilterSpec }[] = [
{ id: 'none', label: 'Sin filtro', desc: 'Sin alterar.', spec: {} },
{ id: 'cinematic', label: 'Cinemático', desc: 'Colores tipo película, contraste dramático.', spec: { c: 1.25, s: 0.85, b: 0.95, sep: 0.15 } },
{ id: 'vlog', label: 'Vlog', desc: 'Colores vivos y aspecto limpio para contenido diario.', spec: { b: 1.06, c: 1.05, s: 1.18 } },
{ id: 'retro', label: 'Retro / Vintage', desc: 'Tonos antiguos, efecto cámara vieja.', spec: { sep: 0.45, c: 0.92, s: 0.82, b: 1.05 } },
{ id: 'life', label: 'Life / Lifestyle', desc: 'Colores cálidos y naturales.', spec: { s: 1.12, c: 1.05, b: 1.02, sep: 0.06 } },
{ id: 'night', label: 'Night', desc: 'Mejora escenas oscuras o nocturnas.', spec: { b: 0.82, c: 1.28, s: 0.85, h: 8 } },
{ id: 'portrait', label: 'Portrait', desc: 'Pensado para rostros y selfies.', spec: { b: 1.05, c: 0.98, s: 1.04, blur: 1.2 } },
{ id: 'food', label: 'Food', desc: 'Realza colores de comida y bebidas.', spec: { s: 1.25, c: 1.08, b: 1.05, sep: 0.08 } },
{ id: 'mood', label: 'Mood', desc: 'Atmósfera fría y melancólica.', spec: { s: 0.72, c: 1.1, b: 0.95, h: 15 } },
{ id: 'cool', label: 'Cool', desc: 'Tonos azulados y modernos.', spec: { sep: 0.28, h: 160, s: 1.05, b: 1.02 } },
{ id: 'warm', label: 'Warm', desc: 'Colores anaranjados y acogedores.', spec: { sep: 0.3, s: 1.1, b: 1.03 } },
{ id: 'dreamy', label: 'Dreamy', desc: 'Brillo suave, aspecto etéreo.', spec: { b: 1.08, c: 0.94, s: 1.1, blur: 3.5 } },
{ id: 'film', label: 'Film', desc: 'Imita cámaras analógicas y fotografía clásica.', spec: { c: 1.15, s: 0.9, sep: 0.12, b: 0.98, blur: 0.5 } },
{ id: 'bw', label: 'Blanco y Negro', desc: 'Deja el video en escala de grises.', spec: { g: 1, c: 1.1 } },
{ id: 'invert', label: 'Invertido', desc: 'Invierte los colores.', spec: { inv: true } },
];
const FILTER_MAP: Record<string, FilterSpec> = {};
FILTERS.forEach((f) => { FILTER_MAP[f.id] = f.spec; });
// Spec efectivo = preset + ajustes manuales. UNA sola fuente para preview y export.
function effSpec(c: Clip): FilterSpec { return { ...(FILTER_MAP[c.filter || 'none'] || {}), ...(c.adjust || {}) }; }
// Emisor CSS (preview): mismo orden de operaciones que el emisor FFmpeg → paridad
function specToCss(sp: FilterSpec, scale: number): string {
const p: string[] = [];
if (sp.b !== undefined && sp.b !== 1) p.push(`brightness(${sp.b})`);
if (sp.c !== undefined && sp.c !== 1) p.push(`contrast(${sp.c})`);
if (sp.s !== undefined && sp.s !== 1) p.push(`saturate(${sp.s})`);
if (sp.sep) p.push(`sepia(${sp.sep})`);
if (sp.g) p.push(`grayscale(${sp.g})`);
if (sp.h) p.push(`hue-rotate(${sp.h}deg)`);
if (sp.inv) p.push('invert(1)');
if (sp.blur) p.push(`blur(${(sp.blur * scale).toFixed(2)}px)`);
return p.join(' ') || 'none';
}
// Emisor FFmpeg (export): matrices idénticas al spec CSS de sepia/grayscale
function specToFF(sp: FilterSpec): string {
const f: string[] = [];
if (sp.b !== undefined && sp.b !== 1) f.push(`colorchannelmixer=rr=${sp.b}:gg=${sp.b}:bb=${sp.b}`);
const eq: string[] = [];
if (sp.c !== undefined && sp.c !== 1) eq.push(`contrast=${sp.c}`);
if (sp.s !== undefined && sp.s !== 1) eq.push(`saturation=${sp.s}`);
if (eq.length) f.push(`eq=${eq.join(':')}`);
if (sp.sep) { const q = sp.sep; f.push(`colorchannelmixer=rr=${(1 - 0.607 * q).toFixed(4)}:rg=${(0.769 * q).toFixed(4)}:rb=${(0.189 * q).toFixed(4)}:gr=${(0.349 * q).toFixed(4)}:gg=${(1 - 0.314 * q).toFixed(4)}:gb=${(0.168 * q).toFixed(4)}:br=${(0.272 * q).toFixed(4)}:bg=${(0.534 * q).toFixed(4)}:bb=${(1 - 0.869 * q).toFixed(4)}`); }
if (sp.g) { const q = sp.g; f.push(`colorchannelmixer=rr=${(1 - 0.7874 * q).toFixed(4)}:rg=${(0.7152 * q).toFixed(4)}:rb=${(0.0722 * q).toFixed(4)}:gr=${(0.2126 * q).toFixed(4)}:gg=${(1 - 0.2848 * q).toFixed(4)}:gb=${(0.0722 * q).toFixed(4)}:br=${(0.2126 * q).toFixed(4)}:bg=${(0.7152 * q).toFixed(4)}:bb=${(1 - 0.9278 * q).toFixed(4)}`); }
if (sp.h) f.push(`hue=h=${sp.h}`);
if (sp.inv) f.push('negate');
if (sp.blur) f.push(`gblur=sigma=${sp.blur}`);
return f.join(',');
}

const FONT_FACE_CSS = `@font-face{font-family:"Bebas Neue";src:url("/fonts/clipedia/bebasneue/bebasneue-400-1.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap;}
@font-face{font-family:"Anton";src:url("/fonts/clipedia/anton/anton-400-1.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap;}
@font-face{font-family:"Oswald";src:url("/fonts/clipedia/oswald/oswald-400-1.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap;}
@font-face{font-family:"Barlow Condensed";src:url("/fonts/clipedia/barlowcondensed/barlowcondensed-400-1.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap;}
@font-face{font-family:"Barlow Condensed";src:url("/fonts/clipedia/barlowcondensed/barlowcondensed-500-2.woff2") format("woff2");font-weight:500;font-style:normal;font-display:swap;}
@font-face{font-family:"Barlow Condensed";src:url("/fonts/clipedia/barlowcondensed/barlowcondensed-600-3.woff2") format("woff2");font-weight:600;font-style:normal;font-display:swap;}
@font-face{font-family:"Barlow Condensed";src:url("/fonts/clipedia/barlowcondensed/barlowcondensed-700-4.woff2") format("woff2");font-weight:700;font-style:normal;font-display:swap;}
@font-face{font-family:"Barlow Condensed";src:url("/fonts/clipedia/barlowcondensed/barlowcondensed-800-5.woff2") format("woff2");font-weight:800;font-style:normal;font-display:swap;}
@font-face{font-family:"Barlow Condensed";src:url("/fonts/clipedia/barlowcondensed/barlowcondensed-900-6.woff2") format("woff2");font-weight:900;font-style:normal;font-display:swap;}
@font-face{font-family:"Archivo Black";src:url("/fonts/clipedia/archivoblack/archivoblack-400-1.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap;}
@font-face{font-family:"League Spartan";src:url("/fonts/clipedia/leaguespartan/leaguespartan-400-1.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap;}
@font-face{font-family:"Cinzel";src:url("/fonts/clipedia/cinzel/cinzel-400-1.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap;}
@font-face{font-family:"Cormorant Garamond";src:url("/fonts/clipedia/cormorantgaramond/cormorantgaramond-400-1.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap;}
@font-face{font-family:"Playfair Display";src:url("/fonts/clipedia/playfairdisplay/playfairdisplay-400-1.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap;}
@font-face{font-family:"Bodoni Moda";src:url("/fonts/clipedia/bodonimoda/bodonimoda-400-1.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap;}
@font-face{font-family:"DM Serif Display";src:url("/fonts/clipedia/dmserifdisplay/dmserifdisplay-400-1.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap;}
@font-face{font-family:"Marcellus";src:url("/fonts/clipedia/marcellus/marcellus-400-1.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap;}
@font-face{font-family:"Space Grotesk";src:url("/fonts/clipedia/spacegrotesk/spacegrotesk-400-1.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap;}
@font-face{font-family:"Sora";src:url("/fonts/clipedia/sora/sora-400-1.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap;}
@font-face{font-family:"Unbounded";src:url("/fonts/clipedia/unbounded/unbounded-400-1.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap;}
@font-face{font-family:"Rajdhani";src:url("/fonts/clipedia/rajdhani/rajdhani-400-1.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap;}
@font-face{font-family:"Rajdhani";src:url("/fonts/clipedia/rajdhani/rajdhani-500-2.woff2") format("woff2");font-weight:500;font-style:normal;font-display:swap;}
@font-face{font-family:"Rajdhani";src:url("/fonts/clipedia/rajdhani/rajdhani-600-3.woff2") format("woff2");font-weight:600;font-style:normal;font-display:swap;}
@font-face{font-family:"Rajdhani";src:url("/fonts/clipedia/rajdhani/rajdhani-700-4.woff2") format("woff2");font-weight:700;font-style:normal;font-display:swap;}
@font-face{font-family:"Exo 2";src:url("/fonts/clipedia/exo2/exo2-400-1.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap;}
@font-face{font-family:"Manrope";src:url("/fonts/clipedia/manrope/manrope-400-1.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap;}
@font-face{font-family:"Allura";src:url("/fonts/clipedia/allura/allura-400-1.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap;}
@font-face{font-family:"Great Vibes";src:url("/fonts/clipedia/greatvibes/greatvibes-400-1.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap;}
@font-face{font-family:"Caveat";src:url("/fonts/clipedia/caveat/caveat-400-1.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap;}
@font-face{font-family:"Dancing Script";src:url("/fonts/clipedia/dancingscript/dancingscript-400-1.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap;}
@font-face{font-family:"Satisfy";src:url("/fonts/clipedia/satisfy/satisfy-400-1.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap;}
@font-face{font-family:"Special Elite";src:url("/fonts/clipedia/specialelite/specialelite-400-1.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap;}
@font-face{font-family:"IBM Plex Mono";src:url("/fonts/clipedia/ibmplexmono/ibmplexmono-400-1.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap;}
@font-face{font-family:"IBM Plex Mono";src:url("/fonts/clipedia/ibmplexmono/ibmplexmono-500-2.woff2") format("woff2");font-weight:500;font-style:normal;font-display:swap;}
@font-face{font-family:"IBM Plex Mono";src:url("/fonts/clipedia/ibmplexmono/ibmplexmono-600-3.woff2") format("woff2");font-weight:600;font-style:normal;font-display:swap;}
@font-face{font-family:"IBM Plex Mono";src:url("/fonts/clipedia/ibmplexmono/ibmplexmono-700-4.woff2") format("woff2");font-weight:700;font-style:normal;font-display:swap;}
@font-face{font-family:"Space Mono";src:url("/fonts/clipedia/spacemono/spacemono-400-1.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap;}
@font-face{font-family:"Space Mono";src:url("/fonts/clipedia/spacemono/spacemono-700-2.woff2") format("woff2");font-weight:700;font-style:normal;font-display:swap;}
@font-face{font-family:"Abril Fatface";src:url("/fonts/clipedia/abrilfatface/abrilfatface-400-1.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap;}
@font-face{font-family:"Alfa Slab One";src:url("/fonts/clipedia/alfaslabone/alfaslabone-400-1.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap;}
@font-face{font-family:"Inter";src:url("/fonts/clipedia/inter/inter-400-1.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap;}
@font-face{font-family:"Montserrat";src:url("/fonts/clipedia/montserrat/montserrat-400-1.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap;}
@font-face{font-family:"Poppins";src:url("/fonts/clipedia/poppins/poppins-400-1.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap;}
@font-face{font-family:"Poppins";src:url("/fonts/clipedia/poppins/poppins-500-2.woff2") format("woff2");font-weight:500;font-style:normal;font-display:swap;}
@font-face{font-family:"Poppins";src:url("/fonts/clipedia/poppins/poppins-600-3.woff2") format("woff2");font-weight:600;font-style:normal;font-display:swap;}
@font-face{font-family:"Poppins";src:url("/fonts/clipedia/poppins/poppins-700-4.woff2") format("woff2");font-weight:700;font-style:normal;font-display:swap;}
@font-face{font-family:"Poppins";src:url("/fonts/clipedia/poppins/poppins-800-5.woff2") format("woff2");font-weight:800;font-style:normal;font-display:swap;}
@font-face{font-family:"Poppins";src:url("/fonts/clipedia/poppins/poppins-900-6.woff2") format("woff2");font-weight:900;font-style:normal;font-display:swap;}
@font-face{font-family:"Roboto";src:url("/fonts/clipedia/roboto/roboto-400-1.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap;}
@font-face{font-family:"Lato";src:url("/fonts/clipedia/lato/lato-400-1.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap;}
@font-face{font-family:"Lato";src:url("/fonts/clipedia/lato/lato-700-2.woff2") format("woff2");font-weight:700;font-style:normal;font-display:swap;}
@font-face{font-family:"Lato";src:url("/fonts/clipedia/lato/lato-900-3.woff2") format("woff2");font-weight:900;font-style:normal;font-display:swap;}
@font-face{font-family:"Raleway";src:url("/fonts/clipedia/raleway/raleway-400-1.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap;}
@font-face{font-family:"Nunito";src:url("/fonts/clipedia/nunito/nunito-400-1.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap;}
@font-face{font-family:"Merriweather";src:url("/fonts/clipedia/merriweather/merriweather-400-1.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap;}
@font-face{font-family:"Source Code Pro";src:url("/fonts/clipedia/sourcecodepro/sourcecodepro-400-1.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap;}
@font-face{font-family:"Libre Baskerville";src:url("/fonts/clipedia/librebaskerville/librebaskerville-400-1.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap;}
@font-face{font-family:"Barlow";src:url("/fonts/clipedia/barlow/barlow-400-1.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap;}
@font-face{font-family:"Barlow";src:url("/fonts/clipedia/barlow/barlow-500-2.woff2") format("woff2");font-weight:500;font-style:normal;font-display:swap;}
@font-face{font-family:"Barlow";src:url("/fonts/clipedia/barlow/barlow-600-3.woff2") format("woff2");font-weight:600;font-style:normal;font-display:swap;}
@font-face{font-family:"Barlow";src:url("/fonts/clipedia/barlow/barlow-700-4.woff2") format("woff2");font-weight:700;font-style:normal;font-display:swap;}
@font-face{font-family:"Barlow";src:url("/fonts/clipedia/barlow/barlow-800-5.woff2") format("woff2");font-weight:800;font-style:normal;font-display:swap;}
@font-face{font-family:"Barlow";src:url("/fonts/clipedia/barlow/barlow-900-6.woff2") format("woff2");font-weight:900;font-style:normal;font-display:swap;}
@font-face{font-family:"Outfit";src:url("/fonts/clipedia/outfit/outfit-400-1.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap;}`;
const loadedCanvasFonts = new Set<string>();
async function ensureStudioFontLoaded(fontKey: string, bold: boolean, sample = 'Clipedia Studio') {
  if (typeof document === 'undefined' || !document.fonts) return;
  const family = (FONT_STACKS[fontKey] || FONT_STACKS.roboto).split(',')[0].replace(/^['"]|['"]$/g, '');
  const weight = bold ? 700 : 400;
  const cacheKey = `${family}:${weight}`;
  if (loadedCanvasFonts.has(cacheKey)) return;
  try {
    await document.fonts.load(`${weight} 48px "${family}"`, sample);
    await document.fonts.ready;
    loadedCanvasFonts.add(cacheKey);
  } catch (error) {
    console.warn(`[Clipedia Fonts] No se pudo cargar ${family}; se usará la fuente alternativa.`, error);
  }
}

let counter = 0;
// Alto de V1 aplicado a las pistas de superposición de video.
const OVERLAY_LANE_CSS = "[data-lanerow=\"video:main\"]{background-image:linear-gradient(90deg,rgba(34,211,238,.95) 0 3px,transparent 3px),linear-gradient(180deg,rgba(34,211,238,.08),rgba(34,211,238,0))}[data-lanerow^=\"video:\"]:not([data-lanerow=\"video:main\"]){background-image:linear-gradient(90deg,rgba(192,132,252,.95) 0 3px,transparent 3px),linear-gradient(180deg,rgba(168,85,247,.12),rgba(168,85,247,.02))}div:has(> [data-clip-item^=\"video:\"]){background-image:linear-gradient(180deg,rgba(168,85,247,.06),rgba(168,85,247,.015))}[data-clip-item^=\"video:\"]{overflow:hidden}";

function uid() { counter += 1; return `clip-${Date.now()}-${counter}`; }
function clamp(v: number, min: number, max: number) { return Math.min(Math.max(v, min), max); }
// ===== ANIMACIONES DE ENTRADA/SALIDA DE OVERLAYS =====
// Convención de paridad: los slides recorren EXACTAMENTE un canvas de distancia
// (refW/refH), igual en el preview que (en la Etapa 2) en las expresiones FFmpeg.
// Easing smoothstep: suave al arranque y al freno, sin rebotes raros.
function subtitleEffectOffsets(a: { subtitleEffect?: SubtitleEffect; subtitleEffectDur?: number; start: number }, t: number, refH: number): { dy: number; scale: number; alpha: number } {
  const local = Math.max(0, t - a.start);
  const dur = Math.max(0.18, a.subtitleEffectDur ?? 0.8);
  switch (a.subtitleEffect) {
    case 'bounce': {
      const p = clamp(local / dur, 0, 1);
      return { dy: -Math.abs(Math.sin(p * Math.PI * 3)) * (refH * 0.018) * (1 - p), scale: 1, alpha: 1 };
    }
    case 'float': return { dy: Math.sin(local * 4.2) * (refH * 0.006), scale: 1, alpha: 1 };
    case 'flicker': return { dy: 0, scale: 1, alpha: 0.78 + 0.22 * Math.abs(Math.sin(local * 18)) };
    case 'rise': {
      const p = clamp(local / dur, 0, 1); const ease = p * p * (3 - 2 * p);
      return { dy: (1 - ease) * (refH * 0.035), scale: 1, alpha: ease };
    }
    default: return { dy: 0, scale: 1, alpha: 1 };
  }
}

function animOffsets(a: { animIn?: OverlayAnim; animInDur?: number; animOut?: OverlayAnimOut; animOutDur?: number; start: number; end: number }, t: number, refW: number, refH: number): { dx: number; dy: number; f: number; alphaMul: number } {
  const smooth = (p: number) => p * p * (3 - 2 * p);
  const di = Math.max(0.05, a.animInDur ?? 0.5);
  const doo = Math.max(0.05, a.animOutDur ?? 0.5);
  const pi = clamp((t - a.start) / di, 0, 1);
  const po = clamp((t - (a.end - doo)) / doo, 0, 1);
  const ei = a.animIn && a.animIn !== 'none' ? smooth(pi) : 1;
  const eo = a.animOut && a.animOut !== 'none' ? smooth(po) : 0;
  const springIn = Math.cos(pi * 7.85398) * (1 - pi) * (1 - pi);
  const dropIn = Math.abs(Math.cos(pi * 7.85398)) * (1 - pi) * (1 - pi);
  const backOut = po * po * (2.6 * po - 1.6);

  let dx = 0; let dy = 0; let f = 1; let alphaMul = 1;
  const vin = 1 - ei;
  if (a.animIn === 'from-left') dx -= refW * vin;
  if (a.animIn === 'from-right') dx += refW * vin;
  if (a.animIn === 'from-top') dy -= refH * vin;
  if (a.animIn === 'from-bottom') dy += refH * vin;
  if (a.animIn === 'bounce-left') dx -= refW * 0.55 * springIn;
  if (a.animIn === 'bounce-right') dx += refW * 0.55 * springIn;
  if (a.animIn === 'bounce-top') dy -= refH * 0.55 * springIn;
  if (a.animIn === 'bounce-bottom') dy += refH * 0.55 * springIn;
  if (a.animIn === 'pop-bounce') {
    dy += refH * 0.065 * springIn;
    if (pi < 0.25) alphaMul *= pi / 0.25;
  }
  if (a.animIn === 'drop-bounce') dy -= refH * 0.48 * dropIn;
  if (a.animIn === 'shake-in' && pi < 1) {
    const damp = (1 - pi) * (1 - pi);
    dx += Math.sin((t - a.start) * 55) * (refW * 0.032) * damp;
    dy += Math.cos((t - a.start) * 42) * (refH * 0.018) * damp;
  }
  if (a.animIn === 'swing-in' && pi < 1) {
    const damp = (1 - pi) * (1 - pi);
    dx += Math.sin(pi * 12.56637) * (refW * 0.12) * damp;
    dy -= refH * 0.18 * (1 - ei);
  }
  if (a.animIn === 'neon-in' && pi < 1) {
    alphaMul *= Math.sin(pi * 37.699) >= 0 ? 1 : 0.15;
  }
  if (a.animIn === 'zoom-in') f *= 0.6 + 0.4 * ei;
  if (a.animIn === 'zoom-out') f *= 1.3 - 0.3 * ei;
  if (a.animIn === 'pop-elastic') f *= 1 - 0.75 * springIn;
  if (a.animIn === 'pulse-in' && pi < 1) f *= 1 + 0.18 * Math.sin(pi * 12.56637) * (1 - pi);

  if (a.animOut === 'to-left') dx -= refW * eo;
  if (a.animOut === 'to-right') dx += refW * eo;
  if (a.animOut === 'to-top') dy -= refH * eo;
  if (a.animOut === 'to-bottom') dy += refH * eo;
  if (a.animOut === 'bounce-out-left') dx -= refW * 0.6 * backOut;
  if (a.animOut === 'bounce-out-right') dx += refW * 0.6 * backOut;
  if (a.animOut === 'bounce-out-top') dy -= refH * 0.6 * backOut;
  if (a.animOut === 'bounce-out-bottom') dy += refH * 0.6 * backOut;
  if (a.animOut === 'pop-down') {
    dy += refH * 0.08 * backOut;
    if (po > 0.65) alphaMul *= Math.max(0, (1 - po) / 0.35);
  }
  if (a.animOut === 'shake-out' && po > 0) {
    const gain = po * po;
    dx += Math.sin((t - a.start) * 55) * (refW * 0.032) * gain;
    dy += Math.cos((t - a.start) * 42) * (refH * 0.018) * gain;
  }
  if (a.animOut === 'neon-out' && po > 0) {
    alphaMul *= Math.sin(po * 37.699) >= 0 ? (1 - po * 0.5) : 0.1;
  }
  if (a.animOut === 'zoom-out') f *= 1 - 0.4 * eo;
  if (a.animOut === 'zoom-in') f *= 1 + 0.3 * eo;
  return { dx, dy, f, alphaMul: clamp(alphaMul, 0, 1) };
}
// ===== CHROMA KEY (PARIDAD 1:1 RGB COLORKEY PREVIEW <-> FFMPEG) Y SUBTÍTULOS KARAOKE =====
function hexToRgb255(hex: string): [number, number, number] {
  const clean = (hex || '#00ff00').replace('#', '');
  const n = parseInt(clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean, 16);
  if (Number.isNaN(n)) return [0, 255, 0];
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function chromaFilterFF(vo: { chroma?: boolean; chromaColor?: string; chromaSimilarity?: number; chromaBlend?: number }): string {
  if (!vo.chroma) return '';
  const col = (vo.chromaColor || '#00ff00').replace('#', '0x');
  // colorkey trabaja en espacio RGB directo (igual que nuestro Canvas 2D del preview),
  // evitando que chromakey (YUV) vuelva transparente al personaje.
  const sim = clamp(vo.chromaSimilarity ?? 0.16, 0.01, 0.6).toFixed(3);
  const blend = clamp(vo.chromaBlend ?? 0.05, 0.005, 0.4).toFixed(3);
  return `colorkey=${col}:${sim}:${blend},`;
}
function sampleCornerHex(
  el: HTMLVideoElement | HTMLImageElement | undefined | null,
  rect?: { x: number; y: number; w: number; h: number }
): string | null {
  if (!el) return null;
  const isVid = typeof HTMLVideoElement !== 'undefined' && el instanceof HTMLVideoElement;
  const sw = isVid ? (el as HTMLVideoElement).videoWidth : (el as HTMLImageElement).naturalWidth;
  const sh = isVid ? (el as HTMLVideoElement).videoHeight : (el as HTMLImageElement).naturalHeight;
  if (!sw || !sh) return null;
  try {
    const c = document.createElement('canvas');
    c.width = 16;
    c.height = 16;
    const ctx = c.getContext('2d');
    if (!ctx) return null;
    if (rect && rect.w > 0 && rect.h > 0) ctx.drawImage(el, rect.x, rect.y, rect.w, rect.h, 0, 0, 16, 16);
    else ctx.drawImage(el, 0, 0, 16, 16);
    // Promediamos un bloque 4x4 de la esquina superior izquierda (lejos del sujeto central)
    const data = ctx.getImageData(1, 1, 4, 4).data;
    let r = 0, g = 0, b = 0, count = 0;
    for (let i = 0; i < data.length; i += 4) {
      r += data[i]; g += data[i + 1]; b += data[i + 2]; count++;
    }
    r = Math.round(r / count); g = Math.round(g / count); b = Math.round(b / count);
    return '#' + [r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('');
  } catch {
    return null;
  }
}

function ChromaVideoCanvas({
  vo,
  videoEl,
  active,
}: {
  vo: VideoOverlay;
  videoEl: HTMLVideoElement | null;
  active: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!vo.chroma || !active || !videoEl) return;
    let raf = 0;
    const [kr, kg, kb] = hexToRgb255(vo.chromaColor || '#00ff00');
    const sim = clamp(vo.chromaSimilarity ?? 0.16, 0.01, 0.6);
    const blend = clamp(vo.chromaBlend ?? 0.05, 0.0, 0.4);
    // En FFmpeg vf_colorkey.c: diff = sqrt((dr^2 + dg^2 + db^2) / (3 * 255^2))
    // trabajamos con distancia al cuadrado para no hacer Math.sqrt por cada píxel si no hace falta:
    const maxDist = 441.67295593; // sqrt(3 * 255^2)
    const simDist = sim * maxDist;
    const blendDist = blend * maxDist;
    const simSq = simDist * simDist;
    const outerDist = simDist + blendDist;
    const outerSq = outerDist * outerDist;

    const renderFrame = () => {
      const canvas = canvasRef.current;
      if (canvas && videoEl && videoEl.readyState >= 2 && videoEl.videoWidth > 0) {
        const vw = Math.min(480, videoEl.videoWidth);
        const vh = Math.max(2, Math.round((vw * videoEl.videoHeight) / videoEl.videoWidth));
        if (canvas.width !== vw || canvas.height !== vh) {
          canvas.width = vw;
          canvas.height = vh;
        }
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (ctx) {
          ctx.clearRect(0, 0, vw, vh);
          ctx.drawImage(videoEl, 0, 0, vw, vh);
          const frame = ctx.getImageData(0, 0, vw, vh);
          const d = frame.data;
          for (let i = 0; i < d.length; i += 4) {
            const dr = d[i] - kr;
            const dg = d[i + 1] - kg;
            const db = d[i + 2] - kb;
            const distSq = dr * dr + dg * dg + db * db;
            if (distSq <= simSq) {
              d[i + 3] = 0;
            } else if (blendDist > 0.5 && distSq < outerSq) {
              const dist = Math.sqrt(distSq);
              const alphaFactor = (dist - simDist) / blendDist;
              d[i + 3] = Math.round(d[i + 3] * alphaFactor);
            }
          }
          ctx.putImageData(frame, 0, 0);
        }
      }
      raf = requestAnimationFrame(renderFrame);
    };
    raf = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(raf);
  }, [vo.chroma, vo.chromaColor, vo.chromaSimilarity, vo.chromaBlend, active, videoEl]);

  if (!vo.chroma) return null;
  return <canvas ref={canvasRef} className="pointer-events-none block h-auto w-full" />;
}
function ChromaImageCanvas({ src, color, similarity, blend, frame }: {
  src: string;
  color: string;
  similarity: number;
  blend: number;
  frame?: { frames: number; fw: number; fh: number; index: number };
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let dead = false;
    setReady(false);
    const im = new Image();
    im.onload = () => { if (!dead) { imgRef.current = im; setReady(true); } };
    im.onerror = () => { if (!dead) { imgRef.current = null; setReady(false); } };
    im.src = src;
    return () => { dead = true; };
  }, [src]);
  useEffect(() => {
    const cv = canvasRef.current;
    const im = imgRef.current;
    if (!cv || !im || !ready) return;
    const sx = frame ? frame.index * frame.fw : 0;
    const sw = frame ? frame.fw : im.naturalWidth;
    const sh = frame ? frame.fh : im.naturalHeight;
    if (!sw || !sh) return;
    const w = Math.max(2, Math.min(768, sw));
    const h = Math.max(2, Math.round((w * sh) / sw));
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    const ctx = cv.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(im, sx, 0, sw, sh, 0, 0, w, h);
    const [kr, kg, kb] = hexToRgb255(color);
    const maxDist = 441.67295593;
    const simDist = clamp(similarity, 0.01, 0.6) * maxDist;
    const blendDist = clamp(blend, 0, 0.4) * maxDist;
    const simSq = simDist * simDist;
    const outerSq = (simDist + blendDist) * (simDist + blendDist);
    const fr = ctx.getImageData(0, 0, w, h);
    const d = fr.data;
    for (let i = 0; i < d.length; i += 4) {
      const dr = d[i] - kr;
      const dg = d[i + 1] - kg;
      const db = d[i + 2] - kb;
      const distSq = dr * dr + dg * dg + db * db;
      if (distSq <= simSq) {
        d[i + 3] = 0;
      } else if (blendDist > 0.5 && distSq < outerSq) {
        d[i + 3] = Math.round(d[i + 3] * (Math.sqrt(distSq) - simDist) / blendDist);
      }
    }
    ctx.putImageData(fr, 0, 0);
  }, [ready, src, color, similarity, blend, frame?.index, frame?.fw, frame?.fh, frame?.frames]);
  return <canvas ref={canvasRef} className="pointer-events-none block h-auto w-full" />;
}
function getEffectiveWords(txt: TextOverlay): WordTiming[] {
  const rawTokens = (txt.text || '').trim().split(/\s+/).filter(Boolean);
  if (rawTokens.length === 0) return [];
  if (txt.words && txt.words.length === rawTokens.length) {
    return txt.words.map((w, idx) => ({ word: rawTokens[idx], start: w.start, end: w.end }));
  }
  const dur = Math.max(0.05, txt.end - txt.start);
  const totalChars = Math.max(1, rawTokens.reduce((acc, w) => acc + w.length, 0));
  let cursor = txt.start;
  return rawTokens.map((word, idx) => {
    const share = (word.length / totalChars) * dur;
    const s = cursor;
    const e = idx === rawTokens.length - 1 ? txt.end : cursor + share;
    cursor = e;
    return { word, start: s, end: e };
  });
}
function escDrawtext(s: string): string {
  return s.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/:/g, '\\:').replace(/%/g, '\\%');
}
function hexToRgbaCss(hex: string, alpha: number): string {
  const [r, g, b] = hexToRgb255(hex || '#000000');
  return `rgba(${r},${g},${b},${clamp(alpha, 0, 1).toFixed(3)})`;
}

function buildTextShadowCss(txt: TextOverlay): string {
  const parts: string[] = [];
  if (txt.outline) {
    parts.push(
      '2px 0 0 #000', '-2px 0 0 #000', '0 2px 0 #000', '0 -2px 0 #000',
      '1px 1px 0 #000', '-1px -1px 0 #000', '1px -1px 0 #000', '-1px 1px 0 #000'
    );
  }
  if (txt.shadow) {
    const col = txt.shadowColor || '#000000';
    const op = clamp(txt.shadowOpacity ?? 0.8, 0.05, 1);
    const sx = txt.shadowX ?? 4;
    const sy = txt.shadowY ?? 4;
    // 6 capas de caída Gaussiana progresiva para engañar al ojo con un degradado continuo
    parts.push(
      `${sx}px ${sy}px 2px ${hexToRgbaCss(col, op * 0.42)}`,
      `${sx}px ${sy}px 5px ${hexToRgbaCss(col, op * 0.34)}`,
      `${sx}px ${sy}px 9px ${hexToRgbaCss(col, op * 0.26)}`,
      `${sx}px ${sy}px 14px ${hexToRgbaCss(col, op * 0.19)}`,
      `${sx}px ${sy}px 20px ${hexToRgbaCss(col, op * 0.13)}`,
      `${sx}px ${sy}px 28px ${hexToRgbaCss(col, op * 0.08)}`
    );
  } else {
    parts.push('0 2px 10px rgba(0,0,0,0.85)');
  }
  return parts.join(', ');
}

// ── PARIDAD DE ESCALA ───────────────────────────────────────────────────────
// drawtext no puede escalar por frame: animExprFF calcula un factor que el
// cuerpo original no podía aplicar. Este envoltorio dibuja el texto en una
// capa transparente del tamaño justo, la escala con eval=frame y la compone
// centrada en el ancla. Sin escala, el camino de siempre corre intacto.

// ===== FUENTES CJK PARA EL EXPORT =====
// El preview se ve bien porque el navegador cae en la fuente CJK del sistema.
// FFmpeg carga UN archivo con freetype y no hace fallback: sin esta fuente,
// han/kana/hangul salen como cuadraditos. Se resuelve una vez y queda en caché.
type CjkKind = 'sc' | 'jp' | 'kr';
const CJK_HAN = /[\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF]/;
const CJK_KANA = /[\u3040-\u30FF\u31F0-\u31FF]/;
const CJK_HANGUL = /[\uAC00-\uD7AF\u1100-\u11FF\u3130-\u318F]/;
function cjkKindOf(text: string): CjkKind | null {
  const t = text || '';
  if (CJK_HANGUL.test(t)) return 'kr';
  if (CJK_KANA.test(t)) return 'jp';
  if (CJK_HAN.test(t)) return 'sc';
  return null;
}
const CJK_FS_NAME: Record<CjkKind, string> = { sc: 'cjk-sc.ttf', jp: 'cjk-jp.ttf', kr: 'cjk-kr.ttf' };
// Orden: archivo local (offline) → espejos CDN. El primero que responda gana.
const CJK_SOURCES: Record<CjkKind, string[]> = {
  sc: [
    '/fonts/cjk/NotoSansSC.ttf',
    'https://cdn.jsdelivr.net/gh/notofonts/noto-cjk@main/Sans/SubsetOTF/SC/NotoSansSC-Regular.otf',
    'https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/notosanssc/NotoSansSC%5Bwght%5D.ttf',
  ],
  jp: [
    '/fonts/cjk/NotoSansJP.ttf',
    'https://cdn.jsdelivr.net/gh/notofonts/noto-cjk@main/Sans/SubsetOTF/JP/NotoSansJP-Regular.otf',
    'https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/notosansjp/NotoSansJP%5Bwght%5D.ttf',
  ],
  kr: [
    '/fonts/cjk/NotoSansKR.ttf',
    'https://cdn.jsdelivr.net/gh/notofonts/noto-cjk@main/Sans/SubsetOTF/KR/NotoSansKR-Regular.otf',
    'https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/notosanskr/NotoSansKR%5Bwght%5D.ttf',
  ],
};
const CJK_LABEL: Record<CjkKind, string> = { sc: 'chino', jp: 'japonés', kr: 'coreano' };
async function cjkBytes(kind: CjkKind): Promise<Uint8Array | null> {
  const key = 'cjkfont:' + kind;
  try {
    const cached = await getAsset(key);
    if (cached && cached.size > 120000) return new Uint8Array(await cached.arrayBuffer());
  } catch {}
  for (const url of CJK_SOURCES[kind]) {
    try {
      const res = await fetch(url);
      if (!res.ok) continue;
      const buf = new Uint8Array(await res.arrayBuffer());
      if (buf.length < 120000) continue;
      try { await putAsset(key, new Blob([buf], { type: 'font/ttf' })); } catch {}
      return buf;
    } catch {}
  }
  return null;
}
async function loadCjkFontsForExport(
  ff: any,
  texts: TextOverlay[],
  loaded: Set<string>,
  onWarn: (kind: CjkKind) => void
): Promise<void> {
  const kinds = new Set<CjkKind>();
  for (const t of texts) { const k = cjkKindOf(t.text); if (k) kinds.add(k); }
  for (const k of kinds) {
    const fname = CJK_FS_NAME[k];
    if (loaded.has(fname)) continue;
    const bytes = await cjkBytes(k);
    if (!bytes) { onWarn(k); continue; }
    try { await ff.writeFile(fname, bytes); loaded.add(fname); } catch { onWarn(k); }
  }
}
function cjkFontFileFor(text: string, loaded: Set<string>): string | null {
  const k = cjkKindOf(text);
  if (!k) return null;
  const f = CJK_FS_NAME[k];
  return loaded.has(f) ? f : null;
}

function buildTextChainFF(
  txt: TextOverlay,
  inLabel: string,
  outPrefix: string,
  S: number,
  E: number,
  fontFile: string,
  refW: number,
  refH: number,
  timeOffset = 0
): { chain: string; outLabel: string } {
  const probe = animExprFF(txt, S, E, refW, refH);
  if (!probe.f) return buildTextChainFFCore(txt, inLabel, outPrefix, S, E, fontFile, refW, refH, timeOffset);
  const mc2 = typeof document !== 'undefined' ? document.createElement('canvas').getContext('2d') : null;
  const fam2 = FONT_STACKS[txt.font] || 'Arial';
  const measure2 = (s: string, px: number) => {
    if (!mc2) return s.length * px * 0.56;
    mc2.font = `${txt.bold ? 700 : 400} ${px}px ${fam2}`;
    return mc2.measureText(s).width;
  };
  const mode2: SubtitleStyle = txt.subStyle || 'static';
  const words2 = mode2 === 'static' ? [] : getEffectiveWords(txt);
  let textW = txt.size * 2;
  if (mode2 === 'single-word' && words2.length) textW = Math.max(...words2.map((w) => measure2(w.word, Math.round(txt.size * 1.28))));
  else if (mode2 === 'static') textW = measure2(txt.text, txt.size);
  else if (words2.length) textW = words2.reduce((a, w) => a + measure2(w.word, Math.round(txt.size * 1.12)), 0) + txt.size * 0.28 * (words2.length - 1);
  const pad2 = Math.ceil(txt.size * 1.2) + Math.abs(Math.round(txt.shadowX ?? 4)) + Math.abs(Math.round(txt.shadowY ?? 4)) + 12;
  const lw = Math.max(8, Math.ceil(textW + pad2 * 2));
  const lh = Math.max(8, Math.ceil(txt.size * 2.2 + pad2 * 2));
  const srcLbl = `${outPrefix}_lsrc`;
  const scLbl = `${outPrefix}_lsc`;
  const outLbl = `${outPrefix}_out`;
  const head = `color=c=black@0:s=${lw}x${lh}:r=30:d=${(E - S + 0.5).toFixed(6)},format=rgba,setpts=PTS-STARTPTS+${S.toFixed(6)}/TB[${srcLbl}];`;
  const shifted: TextOverlay = { ...txt, x: lw / 2, y: lh / 2 };
  const core = buildTextChainFFCore(shifted, srcLbl, `${outPrefix}_li`, S, E, fontFile, refW, refH, timeOffset);
  // La traslación vive dentro de la capa y por lo tanto queda multiplicada por
  // el factor de escala. El overlay la compensa con dx*(1-f) para que el
  // desplazamiento final sea idéntico al del preview.
  const dxF = probe.dx;
  let dyF = probe.dy;
  const eDur = Math.max(0.18, txt.subtitleEffectDur ?? 0.8);
  const eP = `clip((t-${S.toFixed(6)})/${eDur.toFixed(6)},0,1)`;
  if (txt.subtitleEffect === 'bounce') dyF = `${dyF}+(-abs(sin(${eP}*9.424778))*${(refH * 0.018).toFixed(2)}*(1-${eP}))`;
  if (txt.subtitleEffect === 'float') dyF = `${dyF}+(sin((t-${S.toFixed(6)})*4.2)*${(refH * 0.006).toFixed(2)})`;
  if (txt.subtitleEffect === 'rise') dyF = `${dyF}+((1-(${eP}*${eP}*(3-2*${eP})))*${(refH * 0.035).toFixed(2)})`;
  const tail =
    `[${core.outLabel}]scale=w='max(2,trunc(iw*(${probe.f})))':h='max(2,trunc(ih*(${probe.f})))':eval=frame[${scLbl}];` +
    `[${inLabel}][${scLbl}]overlay=x='${txt.x}-overlay_w/2+(${dxF})*(1-(${probe.f}))':y='${txt.y}-overlay_h/2+(${dyF})*(1-(${probe.f}))':eof_action=pass:format=auto:enable='between(t,${S.toFixed(6)},${E.toFixed(6)})'[${outLbl}];`;
  return { chain: head + core.chain + tail, outLabel: outLbl };
}
function buildTextChainFFCore(
  txt: TextOverlay,
  inLabel: string,
  outPrefix: string,
  S: number,
  E: number,
  fontFile: string,
  refW: number,
  refH: number,
  timeOffset = 0
): { chain: string; outLabel: string } {
  const style: SubtitleStyle = txt.subStyle || 'static';
  const anT = animExprFF(txt, S, E, refW, refH);
  const effectDur = Math.max(0.18, txt.subtitleEffectDur ?? 0.8);
  const effectP = `clip((t-${S.toFixed(6)})/${effectDur.toFixed(6)},0,1)`;
  if (txt.subtitleEffect === 'bounce') anT.dy = `${anT.dy}+(-abs(sin(${effectP}*9.424778))*${(refH * 0.018).toFixed(2)}*(1-${effectP}))`;
  if (txt.subtitleEffect === 'float') anT.dy = `${anT.dy}+(sin((t-${S.toFixed(6)})*4.2)*${(refH * 0.006).toFixed(2)})`;
  if (txt.subtitleEffect === 'rise') { anT.dy = `${anT.dy}+((1-(${effectP}*${effectP}*(3-2*${effectP})))*${(refH * 0.035).toFixed(2)})`; anT.alpha = anT.alpha ? `(${anT.alpha})*(${effectP}*${effectP}*(3-2*${effectP}))` : `${effectP}*${effectP}*(3-2*${effectP})`; }
  if (txt.subtitleEffect === 'flicker') anT.alpha = anT.alpha ? `(${anT.alpha})*(0.78+0.22*abs(sin((t-${S.toFixed(6)})*18)))` : `(0.78+0.22*abs(sin((t-${S.toFixed(6)})*18)))`;
  let baseAlpha = '1';
  if (txt.fadeIn > 0 && txt.fadeOut > 0) baseAlpha = `max(0,min(1,min((t-${S.toFixed(6)})/${txt.fadeIn},(${E.toFixed(6)}-t)/${txt.fadeOut})))`;
  else if (txt.fadeIn > 0) baseAlpha = `max(0,min(1,(t-${S.toFixed(6)})/${txt.fadeIn}))`;
  else if (txt.fadeOut > 0) baseAlpha = `max(0,min(1,(${E.toFixed(6)}-t)/${txt.fadeOut}))`;
  const combinedAlpha = anT.alpha ? `(${baseAlpha})*(${anT.alpha})` : (baseAlpha !== '1' ? baseAlpha : '');
  const alphaExpr = combinedAlpha ? `:alpha='${combinedAlpha}'` : '';
  const outline = txt.outline ? ':borderw=4:bordercolor=black' : '';
  const baseColor = (txt.color || '#ffffff').replace('#', '0x');
  const hiColor = (txt.highlightColor || '#facc15').replace('#', '0x');

  // Emisor de Sombra Esfumada en 6 capas con caída Gaussiana (del halo más abierto al núcleo suave)
  let shStep = 0;
  const emitShadowLayers = (
    curLbl: string,
    escapedText: string,
    cxPos: number,
    cyPos: number,
    fSize: number,
    tStart: number,
    tEnd: number,
    alignBaseline = false
  ): { chain: string; outLbl: string } => {
    if (!txt.shadow) return { chain: '', outLbl: curLbl };
    const sHex = (txt.shadowColor || '#000000').replace('#', '0x');
    const sOp = clamp(txt.shadowOpacity ?? 0.8, 0.05, 1);
    const sx = Math.round(txt.shadowX ?? 4);
    const sy = Math.round(txt.shadowY ?? 4);
    // 6 anillos concéntricos con curva Gaussiana: cero escalones visibles entre capas
    const layers = [
      { bw: Math.max(10, Math.round(fSize * 0.26)), mult: +(sOp * 0.065).toFixed(3) },
      { bw: Math.max(8,  Math.round(fSize * 0.20)), mult: +(sOp * 0.105).toFixed(3) },
      { bw: Math.max(6,  Math.round(fSize * 0.14)), mult: +(sOp * 0.155).toFixed(3) },
      { bw: Math.max(4,  Math.round(fSize * 0.09)), mult: +(sOp * 0.215).toFixed(3) },
      { bw: Math.max(2,  Math.round(fSize * 0.05)), mult: +(sOp * 0.280).toFixed(3) },
      { bw: Math.max(1,  Math.round(fSize * 0.02)), mult: +(sOp * 0.350).toFixed(3) },
    ];
    let c = curLbl;
    let ch = '';
    for (const ly of layers) {
      const nxt = `${outPrefix}_sh${shStep++}`;
      const shAlpha = combinedAlpha ? `:alpha='(${combinedAlpha})*${ly.mult}'` : `:alpha='${ly.mult}'`;
      const shadowY = alignBaseline ? `${cyPos + sy}-max_glyph_a` : `${cyPos + sy}-text_h/2`;
      ch += `[${c}]drawtext=text='${escapedText}':x='${cxPos + sx}-text_w/2+(${anT.dx})':y='${shadowY}+(${anT.dy})':fontsize=${fSize}:fontcolor=${sHex}:fontfile=${fontFile}:borderw=${ly.bw}:bordercolor=${sHex}${shAlpha}:enable='between(t,${tStart.toFixed(6)},${tEnd.toFixed(6)})'[${nxt}];`;
      c = nxt;
    }
    return { chain: ch, outLbl: c };
  };

  if (style === 'static') {
    if ((txt.animIn === 'typewriter' || txt.subtitleEffect === 'typewriter') && txt.text.trim().length > 1) {
      const fullText = txt.text;
      // El efecto nuevo tiene su propia duración; animInDur pertenece a las
      // animaciones clásicas de entrada. Limitar las etapas evita crear una
      // cadena enorme de filtros drawtext en FFmpeg.wasm (especialmente en HD).
      const requestedDur = txt.subtitleEffect === 'typewriter'
        ? (txt.subtitleEffectDur ?? 0.8)
        : (txt.animInDur ?? 0.6);
      const inDur = Math.min(Math.max(0.1, requestedDur), Math.max(0.1, E - S));
      const steps = Math.min(fullText.length, 8);
      // Cada estado del texto se dibuja sobre una copia limpia del fotograma
      // original. Encadenar drawtext directamente acumula los textos anteriores
      // porque un filtro deshabilitado no borra lo que ya dibujó el anterior.
      const splitLabels = [`${outPrefix}_twbase`, ...Array.from({ length: steps }, (_, i) => `${outPrefix}_twsrc${i + 1}`)];
      let chain = `[${inLabel}]split=${steps + 1}${splitLabels.map((label) => `[${label}]`).join('')};`;
      let composed = splitLabels[0];
      const shadow = txt.shadow
        ? `:shadowcolor=${(txt.shadowColor || '#000000').replace('#', '0x')}@${clamp(txt.shadowOpacity ?? 0.8, 0.05, 1).toFixed(2)}:shadowx=${Math.round(txt.shadowX ?? 2)}:shadowy=${Math.round(txt.shadowY ?? 2)}`
        : '';
      for (let s = 1; s <= steps; s++) {
        const charCount = s === steps ? fullText.length : Math.max(1, Math.round((s / steps) * fullText.length));
        const subStr = fullText.slice(0, charCount);
        const t0 = S + ((s - 1) / steps) * inDur;
        const t1 = s === steps ? E : S + (s / steps) * inDur;
        const escSub = escDrawtext(subStr);
        const drawn = `${outPrefix}_twdraw${s}`;
        const nxt = s === steps ? `${outPrefix}_out` : `${outPrefix}_tw${s}`;
        const active = s === steps
          ? `gte(t,${t0.toFixed(6)})*lte(t,${t1.toFixed(6)})`
          : `gte(t,${t0.toFixed(6)})*lt(t,${t1.toFixed(6)})`;
        chain += `[${splitLabels[s]}]drawtext=text='${escSub}':x='${txt.x}-text_w/2+(${anT.dx})':y='${txt.y}-text_h/2+(${anT.dy})':fontsize=${txt.size}:fontcolor=${baseColor}:fontfile=${fontFile}${outline}${shadow}${alphaExpr}[${drawn}];`;
        chain += `[${composed}][${drawn}]overlay=eof_action=pass:enable='${active}'[${nxt}];`;
        composed = nxt;
      }
      return { chain, outLabel: composed };
    }
    const escFull = escDrawtext(txt.text);
    const sh = emitShadowLayers(inLabel, escFull, txt.x, txt.y, txt.size, S, E);
    const out = `${outPrefix}_out`;
    const chain = sh.chain + `[${sh.outLbl}]drawtext=text='${escFull}':x='${txt.x}-text_w/2+(${anT.dx})':y='${txt.y}-text_h/2+(${anT.dy})':fontsize=${txt.size}:fontcolor=${baseColor}:fontfile=${fontFile}${outline}${alphaExpr}:enable='between(t,${S.toFixed(6)},${E.toFixed(6)})'[${out}];`;
    return { chain, outLabel: out };
  }

  const words = getEffectiveWords(txt);
  if (words.length === 0) {
    const out = `${outPrefix}_out`;
    return { chain: `[${inLabel}]null[${out}];`, outLabel: out };
  }

  if (style === 'single-word') {
    let cur = inLabel;
    let chain = '';
    const bigSize = Math.round(txt.size * 1.28);
    words.forEach((w, wi) => {
      const ws = Math.max(S, w.start - timeOffset);
      const we = Math.min(E, w.end - timeOffset);
      if (we <= ws) return;
      const wEsc = escDrawtext(w.word);
      const sh = emitShadowLayers(cur, wEsc, txt.x, txt.y, bigSize, ws, we);
      chain += sh.chain;
      cur = sh.outLbl;
      const nxt = wi === words.length - 1 ? `${outPrefix}_out` : `${outPrefix}_w${wi}`;
      chain += `[${cur}]drawtext=text='${wEsc}':x='${txt.x}-text_w/2+(${anT.dx})':y='${txt.y}-text_h/2+(${anT.dy})':fontsize=${bigSize}:fontcolor=${hiColor}:fontfile=${fontFile}${outline}${alphaExpr}:enable='between(t,${ws.toFixed(6)},${we.toFixed(6)})'[${nxt}];`;
      cur = nxt;
    });
    if (cur === inLabel) {
      const out = `${outPrefix}_out`;
      return { chain: `[${inLabel}]null[${out}];`, outLabel: out };
    }
    return { chain, outLabel: cur };
  }

  // Medimos cada palabra con Canvas usando la misma familia/tamaño/peso que la
  // preview. El cálculo anterior (cantidad de caracteres * 0.54) deformaba el
  // ancho de palabras cortas/largas y acumulaba diferencias en toda la línea.
  // La preview usa flex gap de 0.28em, por eso mantenemos exactamente esa regla.
  let wordWidths: number[];
  let spaceW = txt.size * 0.28;
  try {
    const measureCanvas = typeof document !== 'undefined' ? document.createElement('canvas') : null;
    const measureCtx = measureCanvas?.getContext('2d');
    if (measureCtx) {
      measureCtx.font = `${txt.bold ? 700 : 400} ${txt.size}px ${FONT_STACKS[txt.font] || 'Arial'}`;
      wordWidths = words.map((w) => Math.max(txt.size * 0.1, measureCtx.measureText(w.word).width));
    } else {
      wordWidths = words.map((w) => Math.max(txt.size * 0.35, w.word.length * txt.size * 0.54));
    }
  } catch {
    wordWidths = words.map((w) => Math.max(txt.size * 0.35, w.word.length * txt.size * 0.54));
  }
  const totalW = wordWidths.reduce((a, b) => a + b, 0) + Math.max(0, words.length - 1) * spaceW;
  let cursorX = txt.x - totalW / 2;
  const centersX = wordWidths.map((w) => {
    const cx = cursorX + w / 2;
    cursorX += w + spaceW;
    return Math.round(cx);
  });

  // OPTIMIZACIÓN CLAVE: en Karaoke pintamos las 6 capas de penumbra por palabra base,
  // manteniendo alineación exacta con cada coordenada wx de la fila
  let cur = inLabel;
  let chain = '';
  let step = 0;
  words.forEach((w, wi) => {
    const wx = centersX[wi];
    const ws = Math.max(S, w.start - timeOffset);
    const we = Math.min(E, w.end - timeOffset);
    const wEsc = escDrawtext(w.word);
    const sh = emitShadowLayers(cur, wEsc, wx, txt.y, txt.size, S, E, true);
    chain += sh.chain;
    cur = sh.outLbl;
    const baseLbl = `${outPrefix}_b${step++}`;
    // La palabra base no debe quedar visible debajo de la versión ampliada del karaoke.
    // La mostramos antes y después de su intervalo activo; durante ese intervalo
    // queda únicamente la capa resaltada de mayor tamaño.
    const baseWordEnable = `between(t,${S.toFixed(6)},${E.toFixed(6)})*not(between(t,${ws.toFixed(6)},${we.toFixed(6)}))`;
    chain += `[${cur}]drawtext=text='${wEsc}':x='${wx}-text_w/2+(${anT.dx})':y='${txt.y}-max_glyph_a+(${anT.dy})':fontsize=${txt.size}:fontcolor=${baseColor}:fontfile=${fontFile}${outline}${alphaExpr}:enable='${baseWordEnable}'[${baseLbl}];`;
    cur = baseLbl;
    if (we > ws) {
      const actLbl = `${outPrefix}_a${step++}`;
      const boxSpec = style === 'karaoke-box' ? `:box=1:boxcolor=${hiColor}@0.92:boxborderw=8` : '';
      const actColor = style === 'karaoke-box' ? '0x0f1419' : hiColor;
      // La palabra activa se vuelve a dibujar centrada, con un tamaño fijo 12% mayor.
      // Es una escala temporal por intervalo (fontsize no animado frame a frame),
      // compatible con drawtext y equivalente al scale(1.12) de la preview.
      const activeFontSize = Math.round(txt.size * (style === 'karaoke-box' ? 1.08 : 1.12));
      const activeCenterAdjust = (activeFontSize - txt.size) / 2;
      chain += `[${cur}]drawtext=text='${wEsc}':x='${wx}-text_w/2+(${anT.dx})':y='${txt.y}-max_glyph_a+${activeCenterAdjust.toFixed(2)}+(${anT.dy})':fontsize=${activeFontSize}:fontcolor=${actColor}:fontfile=${fontFile}${style === 'karaoke-box' ? '' : outline}${boxSpec}${alphaExpr}:enable='between(t,${ws.toFixed(6)},${we.toFixed(6)})'[${actLbl}];`;
      cur = actLbl;
    }
  });
  const finalOut = `${outPrefix}_out`;
  chain += `[${cur}]null[${finalOut}];`;
  return { chain, outLabel: finalOut };
}

function animExprFF(a: { animIn?: OverlayAnim; animInDur?: number; animOut?: OverlayAnimOut; animOutDur?: number }, S: number, E: number, refW: number, refH: number): { dx: string; dy: string; f: string | null; alpha: string | null } {
  const dIn = Math.max(0.05, a.animInDur ?? 0.5);
  const dOut = Math.max(0.05, a.animOutDur ?? 0.5);
  const p = `clip((t-${S.toFixed(6)})/${dIn.toFixed(6)},0,1)`;
  const q = `clip((t-${(E - dOut).toFixed(6)})/${dOut.toFixed(6)},0,1)`;
  const ein = a.animIn && a.animIn !== 'none' ? `(${p}*${p}*(3-2*${p}))` : null;
  const eout = a.animOut && a.animOut !== 'none' ? `(${q}*${q}*(3-2*${q}))` : null;
  const springIn = `(cos(${p}*7.85398)*(1-${p})*(1-${p}))`;
  const dropIn = `(abs(cos(${p}*7.85398))*(1-${p})*(1-${p}))`;
  const backOut = `(${q}*${q}*(2.6*${q}-1.6))`;

  const dxT: string[] = [];
  const dyT: string[] = [];
  const alphaT: string[] = [];

  if (a.animIn === 'from-left') dxT.push(`-${refW}*(1-${ein})`);
  if (a.animIn === 'from-right') dxT.push(`${refW}*(1-${ein})`);
  if (a.animIn === 'from-top') dyT.push(`-${refH}*(1-${ein})`);
  if (a.animIn === 'from-bottom') dyT.push(`${refH}*(1-${ein})`);
  if (a.animIn === 'bounce-left') dxT.push(`-${Math.round(refW * 0.55)}*${springIn}`);
  if (a.animIn === 'bounce-right') dxT.push(`${Math.round(refW * 0.55)}*${springIn}`);
  if (a.animIn === 'bounce-top') dyT.push(`-${Math.round(refH * 0.55)}*${springIn}`);
  if (a.animIn === 'bounce-bottom') dyT.push(`${Math.round(refH * 0.55)}*${springIn}`);
  if (a.animIn === 'pop-bounce') {
    dyT.push(`${Math.round(refH * 0.065)}*${springIn}`);
    alphaT.push(`clip((t-${S.toFixed(6)})/${(dIn * 0.25).toFixed(6)},0,1)`);
  }
  if (a.animIn === 'drop-bounce') dyT.push(`-${Math.round(refH * 0.48)}*${dropIn}`);
  if (a.animIn === 'shake-in') {
    dxT.push(`sin((t-${S.toFixed(6)})*55)*${Math.round(refW * 0.032)}*(1-${p})*(1-${p})`);
    dyT.push(`cos((t-${S.toFixed(6)})*42)*${Math.round(refH * 0.018)}*(1-${p})*(1-${p})`);
  }
  if (a.animIn === 'swing-in') {
    dxT.push(`sin(${p}*12.56637)*${Math.round(refW * 0.12)}*(1-${p})*(1-${p})`);
    dyT.push(`-${Math.round(refH * 0.18)}*(1-${ein})`);
  }
  if (a.animIn === 'neon-in') {
    alphaT.push(`if(lt(${p},1),if(gte(sin(${p}*37.699),0),1,0.15),1)`);
  }

  if (a.animOut === 'to-left') dxT.push(`-${refW}*${eout}`);
  if (a.animOut === 'to-right') dxT.push(`${refW}*${eout}`);
  if (a.animOut === 'to-top') dyT.push(`-${refH}*${eout}`);
  if (a.animOut === 'to-bottom') dyT.push(`${refH}*${eout}`);
  if (a.animOut === 'bounce-out-left') dxT.push(`-${Math.round(refW * 0.6)}*${backOut}`);
  if (a.animOut === 'bounce-out-right') dxT.push(`${Math.round(refW * 0.6)}*${backOut}`);
  if (a.animOut === 'bounce-out-top') dyT.push(`-${Math.round(refH * 0.6)}*${backOut}`);
  if (a.animOut === 'bounce-out-bottom') dyT.push(`${Math.round(refH * 0.6)}*${backOut}`);
  if (a.animOut === 'pop-down') {
    dyT.push(`${Math.round(refH * 0.08)}*${backOut}`);
    alphaT.push(`clip((${E.toFixed(6)}-t)/${(dOut * 0.35).toFixed(6)},0,1)`);
  }
  if (a.animOut === 'shake-out') {
    dxT.push(`sin((t-${S.toFixed(6)})*55)*${Math.round(refW * 0.032)}*${q}*${q}`);
    dyT.push(`cos((t-${S.toFixed(6)})*42)*${Math.round(refH * 0.018)}*${q}*${q}`);
  }
  if (a.animOut === 'neon-out') {
    alphaT.push(`if(gt(${q},0),if(gte(sin(${q}*37.699),0),1-${q}*0.5,0.1),1)`);
  }

  const dx = dxT.length ? dxT.join('+') : '0';
  const dy = dyT.length ? dyT.join('+') : '0';
  const fT: string[] = [];
  if (a.animIn === 'zoom-in') fT.push(`(0.6+0.4*${ein})`);
  if (a.animIn === 'zoom-out') fT.push(`(1.3-0.3*${ein})`);
  if (a.animIn === 'pop-elastic') fT.push(`(1-0.75*${springIn})`);
  if (a.animIn === 'pulse-in') fT.push(`(1+0.18*sin(${p}*12.56637)*(1-${p}))`);
  if (a.animOut === 'zoom-out') fT.push(`(1-0.4*${eout})`);
  if (a.animOut === 'zoom-in') fT.push(`(1+0.3*${eout})`);
  return { dx, dy, f: fT.length ? fT.join('*') : null, alpha: alphaT.length ? alphaT.join('*') : null };
}
function effLen(c: Clip) { return (c.trimEnd - c.trimStart) / c.speed; }
function formatTime(t: number) {
  const m = Math.floor(t / 60); const s = Math.floor(t % 60); const d = Math.floor((t % 1) * 10);
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}.${d}`;
}
function locateVideo(t: number, list: Clip[], starts?: number[]) {
  const st = starts || (() => { const a: number[] = []; let x = 0; for (const c of list) { a.push(x); x += effLen(c); } return a; })();
  for (let i = 0; i < list.length; i++) {
    const len = effLen(list[i]);
    if (t < st[i] + len) {
      const localProj = t - st[i];
      const localFile = list[i].trimStart + localProj * list[i].speed;
      return { index: i, start: st[i], localProj, localFile };
    }
  }
  const last = list.length - 1;
  if (last >= 0) {
    const c = list[last]; const len = effLen(c);
    return { index: last, start: st[last], localProj: len, localFile: c.trimEnd };
  }
  return { index: -1, start: 0, localProj: 0, localFile: 0 };
}
function probeVideoMeta(url: string): Promise<{ duration: number; width: number; height: number }> {
  return new Promise((resolve) => {
    const v = document.createElement('video');
    v.preload = 'metadata';
    v.onloadedmetadata = () => resolve({
      duration: Number.isFinite(v.duration) ? v.duration : 0,
      width: v.videoWidth || 0,
      height: v.videoHeight || 0,
    });
    v.onerror = () => resolve({ duration: 0, width: 0, height: 0 });
    v.src = url;
  });
}
function objectPositionFor(clip: Clip) {
  const { cropX, cropY, rotate } = clip;
  if (rotate === 90) return `${cropY * 100}% ${(1 - cropX) * 100}%`;
  if (rotate === 180) return `${(1 - cropX) * 100}% ${(1 - cropY) * 100}%`;
  if (rotate === 270) return `${(1 - cropY) * 100}% ${cropX * 100}%`;
  return `${cropX * 100}% ${cropY * 100}%`;
}
type AudioRawData = { channelData: Float32Array; sampleRate: number };
const audioDataMap = new Map<string, AudioRawData>();
// Onda de audio para archivos pesados: cache por asset (se comparte al dividir clips).
const heavyWaveformCache = new Map<string, number[]>();
const heavyWaveformJobs = new Set<string>();
function getPeaksForSegment(id: string, offset: number, duration: number, samples = WAVEFORM_SAMPLES): number[] {
  const data = audioDataMap.get(id);
  if (!data) return Array(samples).fill(0);
  const startSample = Math.floor(offset * data.sampleRate);
  const endSample = Math.min(Math.floor((offset + duration) * data.sampleRate), data.channelData.length);
  const segmentLength = endSample - startSample;
  if (segmentLength <= 0) return Array(samples).fill(0);
  const peaks: number[] = [];
  for (let i = 0; i < samples; i++) {
    let max = 0;
    const blockStart = startSample + Math.floor((i * segmentLength) / samples);
    const blockEnd = Math.min(startSample + Math.floor(((i + 1) * segmentLength) / samples), endSample);
    for (let j = blockStart; j < blockEnd; j++) {
      const val = Math.abs(data.channelData[j] || 0);
      if (val > max) max = val;
    }
    peaks.push(max);
  }
  return peaks;
}
async function decodeAudioBlob(blob: Blob, sharedContext?: AudioContext): Promise<{ channelData: Float32Array; sampleRate: number; duration: number } | null> {
  try {
    const ctx = sharedContext || new (window.AudioContext || (window as any).webkitAudioContext)();
    const buf = await ctx.decodeAudioData(await blob.arrayBuffer());
    const out = { channelData: buf.getChannelData(0), sampleRate: buf.sampleRate, duration: buf.duration };
    if (!sharedContext) void ctx.close();
    return out;
  } catch { return null; }
}
async function extractAudioFromVideo(videoUrl: string) {
  try {
    const response = await fetch(videoUrl);
    const arrayBuffer = await response.arrayBuffer();
    return await decodeAudioBlob(new Blob([arrayBuffer]));
  } catch (e) { console.error('Error extrayendo audio:', e); return null; }
}

// ===== RECORTE DE SILENCIOS: intervalos de habla =====
// Une intervalos crudos (palabras o ráfagas de energía) en tramos de habla:
// cierra huecos < mergeGap, descarta tramos < minSpeech, agrega colchón pad.
const SILENCE_LEAD_PAD = 0.18; // lead extra: una consonante mordida se nota más que un poco de silencio extra
function mergeSpeechIntervals(raw: { s: number; e: number }[], mergeGap: number, minSpeech: number, padIn: number, padOut: number, clampA: number, clampB: number): { s: number; e: number }[] {
const sorted = raw.filter((x) => x.e > x.s).sort((a, b) => a.s - b.s);
const merged: { s: number; e: number }[] = [];
for (const x of sorted) {
const lastM = merged[merged.length - 1];
if (lastM && x.s - lastM.e <= mergeGap) lastM.e = Math.max(lastM.e, x.e);
else merged.push({ s: x.s, e: x.e });
}
const out: { s: number; e: number }[] = [];
for (const m of merged) {
if (m.e - m.s < minSpeech) continue;
const s = clamp(m.s - padIn, clampA, clampB);
const e = clamp(m.e + padOut, clampA, clampB);
const lastO = out[out.length - 1];
if (lastO && s <= lastO.e) lastO.e = Math.max(lastO.e, e);
else out.push({ s, e });
}
return out.filter((x) => x.e - x.s >= MIN_LEN);
}
// Cede el hilo principal al navegador durante un frame para que Chrome nunca muestre "La página no responde"
function yieldToMain(): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window !== 'undefined' && ' scheduler' in window && (window as any).scheduler?.yield) {
      (window as any).scheduler.yield().then(resolve);
    } else {
      window.setTimeout(resolve, 16);
    }
  });
}

// ===== PRECISIÓN DE SUBTÍTULOS (nivel de módulo) =====
// Whisper devuelve tiempos relativos a su ventana de 30s, repite palabras
// en el borde de cada tramo y puede estirar el último token más allá del
// audio real. Sin este filtro los bloques se montan y caen corridos.
function sanitizeAsrWords(raw: any[], maxSec = Infinity): any[] {
  const out: any[] = [];
  for (const w of raw || []) {
    const text = String(w.word ?? w.text ?? '').trim();
    if (!text) continue;
    const s0 = Number(w.start ?? w.t0 ?? w.from ?? NaN);
    if (!isFinite(s0) || s0 < 0) continue;
    const e0 = Number(w.end ?? w.t1 ?? w.to ?? NaN);
    const start = Math.min(s0, maxSec);
    const guess = start + Math.min(0.7, Math.max(0.14, text.length * 0.055));
    let end = isFinite(e0) && e0 > start ? e0 : guess;
    end = Math.min(end, maxSec);
    if (end <= start) end = Math.min(maxSec, start + 0.1);
    if (end <= start) continue;
    out.push({ ...w, word: text, text, start, end, t0: start, t1: end, from: start, to: end });
  }
  out.sort((a, b) => a.start - b.start || a.end - b.end);
  const dedup: any[] = [];
  for (const w of out) {
    const prev = dedup[dedup.length - 1];
    if (prev && prev.text.toLowerCase() === w.text.toLowerCase() && Math.abs(w.start - prev.start) < 0.45) {
      prev.end = Math.max(prev.end, w.end);
      prev.t1 = prev.end; prev.to = prev.end;
      continue;
    }
    dedup.push(w);
  }
  for (let i = 0; i < dedup.length - 1; i++) {
    const limit = dedup[i + 1].start;
    if (dedup[i].end > limit) {
      dedup[i].end = Math.max(dedup[i].start + 0.06, limit);
      dedup[i].t1 = dedup[i].end; dedup[i].to = dedup[i].end;
    }
  }
  return dedup;
}

// Coloca los bloques dentro del tramo y garantiza que ninguno pise al
// siguiente. Dos bloques casi simultáneos se fusionan en uno.
function placeSubtitleBlocks(raw: TextOverlay[], from: number, to: number): TextOverlay[] {
  // Tope duro: ningún bloque pasa de estas palabras o caracteres. Antes los
  // vecinos solapados se fusionaban concatenando texto y eso armaba bloques
  // de 20+ palabras. Ahora se parte y el solape se resuelve recortando.
  const MAX_WORDS = 4;
  const MAX_CHARS = 42;
  const MIN = 0.28;
  const GAP = 0.04;
  const out: TextOverlay[] = [];
  const sorted = (raw || [])
    .filter((b) => (b.text || '').trim())
    .slice()
    .sort((a, b) => a.start - b.start);
  for (const b of sorted) {
    const start = clamp(b.start, from, to);
    const end = clamp(Math.max(b.end, start + MIN), from, to);
    const tokens = (b.text || '').trim().split(/\s+/).filter(Boolean);
    if (!tokens.length) continue;
    const words = b.words && b.words.length === tokens.length ? b.words : null;
    const groups: number[][] = [];
    let g: number[] = [];
    let chars = 0;
    for (let i = 0; i < tokens.length; i++) {
      const w = tokens[i];
      if (g.length && (g.length >= MAX_WORDS || chars + 1 + w.length > MAX_CHARS)) {
        groups.push(g); g = []; chars = 0;
      }
      chars += (g.length ? 1 : 0) + w.length;
      g.push(i);
    }
    if (g.length) groups.push(g);
    const totalCh = Math.max(1, tokens.reduce((a, t) => a + t.length, 0));
    const span = Math.max(0.2, end - start);
    for (const idxs of groups) {
      const text = idxs.map((i) => tokens[i]).join(" ");
      let ps = start;
      let pe = end;
      if (words) {
        ps = clamp(words[idxs[0]].start, from, to);
        pe = clamp(words[idxs[idxs.length - 1]].end, from, to);
      } else {
        const before = tokens.slice(0, idxs[0]).reduce((a, t) => a + t.length, 0);
        const mine = idxs.reduce((a, i) => a + tokens[i].length, 0);
        ps = start + (before / totalCh) * span;
        pe = start + ((before + mine) / totalCh) * span;
      }
      pe = Math.min(to, Math.max(pe, ps + MIN));
      const piece: TextOverlay = { ...b, id: uid(), text, start: ps, end: pe };
      piece.words = words ? idxs.map((i) => ({ ...words[i] })) : undefined;
      out.push(piece);
    }
  }
  out.sort((a, b) => a.start - b.start);
  // Solape: se recorta el final del anterior. Jamás se une texto.
  for (let i = 0; i < out.length - 1; i++) {
    const limit = out[i + 1].start - GAP;
    if (out[i].end > limit) out[i].end = Math.max(out[i].start + 0.16, limit);
  }
  const last = out[out.length - 1];
  if (last && last.end > to) last.end = to;
  for (const b of out) {
    if (!b.words || !b.words.length) continue;
    const ws = b.words
      .map((w) => ({ ...w, start: clamp(w.start, b.start, b.end), end: clamp(w.end, b.start, b.end) }))
      .filter((w) => w.end > w.start);
    const n = b.text.trim().split(/\s+/).filter(Boolean).length;
    b.words = ws.length === n ? ws : undefined;
  }
  return out.filter((b) => b.end - b.start >= 0.14);
}

// Regenerar no apila: reemplaza los subtítulos de esa pista en el rango.
function replaceSubtitleRange(prev: TextOverlay[], next: TextOverlay[], laneId: string): TextOverlay[] {
  if (!next.length) return prev;
  const from = next[0].start;
  const to = next[next.length - 1].end;
  const kept = prev.filter((t) => {
    if (t.kind !== 'subtitulo') return true;
    if ((t.laneId || 'subtitle-1') !== laneId) return true;
    return t.end <= from + 0.02 || t.start >= to - 0.02;
  });
  return kept.concat(next);
}
function extractPcmFloat32(audio: any): { pcm: Float32Array | null; sr: number } {
  const pcm: Float32Array | null =
    audio instanceof Float32Array ? audio :
    typeof audio?.getChannelData === 'function' ? (audio.getChannelData(0) as Float32Array) :
    audio?.channelData instanceof Float32Array ? audio.channelData :
    audio?.samples instanceof Float32Array ? audio.samples :
    audio?.pcm instanceof Float32Array ? audio.pcm :
    audio?.data instanceof Float32Array ? audio.data : null;
  const sr = typeof audio?.sampleRate === 'number' && audio.sampleRate > 0 ? audio.sampleRate : 16000;
  return { pcm, sr };
}

// Transcribe en ventanas de 24s cediendo el hilo entre cada tramo para mantener la UI 100% viva y con progreso real
async function transcribeSegmentChunked(opts: {
  modelId: AsrModelId;
  hf: string;
  language: AsrLanguage;
  audio: any;
  onModelProgress?: (pct: number) => void;
  onTranscribeProgress?: (pct: number) => void;
}): Promise<any[]> {
  const { pcm, sr } = extractPcmFloat32(opts.audio);
  await yieldToMain();
  // Si el audio no es un Float32Array directo o dura menos de 28s, lo pasamos directo tras ceder un frame
  if (!pcm || pcm.length <= sr * 28) {
    opts.onTranscribeProgress?.(15);
    await yieldToMain();
    const res = await transcribeSegment({
      modelId: opts.modelId,
      hf: opts.hf,
      language: opts.language,
      audio: opts.audio,
      onModelProgress: opts.onModelProgress,
    });
    opts.onTranscribeProgress?.(100);
    await yieldToMain();
    return sanitizeAsrWords(res || [], pcm ? pcm.length / sr : Infinity);
  }

  // En clips medianos/largos: procesamos en ventanas de 24s con 0.4s de solape suave y respiro de UI entre cada ventana
  // Ventanas de transcripción según el peso del modelo. Los modelos grandes
// multiplican el KV-cache; con 24s fijos el heap WASM revienta (bad_alloc).
const ASR_WINDOW_BY_MODEL: Record<string, number> = { tiny: 24, base: 20, small: 18 };
function asrWindowFor(modelId: string): number {
  const k = Object.keys(ASR_WINDOW_BY_MODEL).find((id) => modelId.toLowerCase().includes(id));
  return k ? ASR_WINDOW_BY_MODEL[k] : 16;
}
const windowSec = asrWindowFor(opts.modelId);
  const totalSec = pcm.length / sr;
  const allWords: any[] = [];
  let cursorSec = 0;
  let chunkIndex = 0;
  const totalChunks = Math.max(1, Math.ceil(totalSec / windowSec));

  while (cursorSec < totalSec) {
    const endSec = Math.min(totalSec, cursorSec + windowSec);
    // 0.4s de solape: cortar en seco parte palabras y Whisper las repite.
const sliceStartSec = chunkIndex > 0 ? Math.max(0, cursorSec - 0.4) : cursorSec;
const sliceSpan = Math.max(0.05, endSec - sliceStartSec);
const startSample = Math.floor(sliceStartSec * sr);
    const endSample = Math.min(pcm.length, Math.ceil(endSec * sr));
    const slice = pcm.subarray(startSample, endSample);

    await yieldToMain();
    const chunkWords = await transcribeSegment({
      modelId: opts.modelId,
      hf: opts.hf,
      language: opts.language,
      audio: slice,
      onModelProgress: chunkIndex === 0 ? opts.onModelProgress : undefined,
    });
    await yieldToMain();

    if (Array.isArray(chunkWords)) {
   for (const w of chunkWords) {
     const rawS = Number(w.start ?? w.t0 ?? w.from ?? NaN);
     if (!isFinite(rawS)) continue;
     const rawE = Number(w.end ?? w.t1 ?? w.to ?? NaN);
     // Relativos al tramo: se acotan a su duración ANTES de trasladarlos.
     const s0 = clamp(rawS, 0, sliceSpan);
     const e0 = isFinite(rawE) ? clamp(rawE, s0 + 0.05, sliceSpan) : Math.min(sliceSpan, s0 + 0.3);
     if (e0 <= s0) continue;
     const ws = sliceStartSec + s0;
     const we = sliceStartSec + e0;
     allWords.push({ ...w, start: ws, end: we, t0: ws, t1: we, from: ws, to: we });
   }
 }

    chunkIndex++;
    opts.onTranscribeProgress?.(Math.min(99, Math.round((endSec / totalSec) * 100)));
    cursorSec = endSec;
  }

  return sanitizeAsrWords(allWords, totalSec);
}

// Método rápido asíncrono: RMS por ventana de 20ms cediendo el hilo cada 2500 ventanas para no bloquear nunca la pestaña
async function energySpeechIntervalsAsync(data: Float32Array, sr: number, mergeGap: number, minSpeech: number, padIn: number, padOut: number, onProg?: (pct: number) => void): Promise<{ s: number; e: number }[]> {
  const hopSec = 0.02;
  const hop = Math.max(1, Math.round(sr * hopSec));
  const n = Math.floor(data.length / hop);
  const rms = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    let sum = 0;
    const base = i * hop;
    const end = Math.min(data.length, base + hop);
    for (let j = base; j < end; j++) { const v = data[j] || 0; sum += v * v; }
    rms[i] = Math.sqrt(sum / Math.max(1, end - base));
    if (i > 0 && i % 2500 === 0) {
      onProg?.(Math.min(75, Math.round((i / n) * 70) + 10));
      await yieldToMain();
    }
  }
  await yieldToMain();
  const sortedRms = Array.from(rms).sort((a, b) => a - b);
  await yieldToMain();
  const floor = sortedRms[Math.floor(sortedRms.length * 0.25)] || 0;
  const thrHigh = Math.max(0.006, floor * 2.5);
  const thrLow = thrHigh * 0.45;
  const hang = Math.max(2, Math.round(0.3 / hopSec));
  const maxBack = Math.max(2, Math.round(0.5 / hopSec));
  const raw: { s: number; e: number }[] = [];
  let inSpeech = false; let start = 0; let lastLow = 0;
  const pushCore = (a: number, b: number) => {
    let s2 = a;
    while (s2 > 0 && a - s2 < maxBack && rms[s2 - 1] >= thrLow * 0.7) s2--;
    raw.push({ s: s2 * hopSec, e: (b + 1) * hopSec });
  };
  for (let i = 0; i < n; i++) {
    const v = rms[i];
    if (!inSpeech) {
      if (v >= thrHigh) { inSpeech = true; start = i; lastLow = i; }
    } else {
      if (v >= thrLow) lastLow = i;
      else if (i - lastLow >= hang) { pushCore(start, lastLow); inSpeech = false; }
    }
  }
  if (inSpeech) pushCore(start, lastLow);
  onProg?.(95);
  await yieldToMain();
  return mergeSpeechIntervals(raw, mergeGap, minSpeech, padIn, padOut, 0, data.length / sr);
}

// ===== FILMSTRIP ON-DEMAND: caché progresiva + cola priorizada + canvas por clip =====
// La tira solo solicita fotogramas visibles. Se conserva un fotograma exacto y
// se indexa también en niveles gruesos (2 s / 8 s) para mostrar placeholders
// inmediatos al cambiar el zoom o desplazarse por una zona aún no decodificada.
type FilmstripToken = { cancelled: boolean };
type FilmstripJob = {
  assetId: string; url: string; time: number; key: string;
  token: FilmstripToken; priority: number; resolve: (src: string | null) => void;
};
type FilmstripCacheEntry = { url: string; assetId: string; time: number; key: string };
const FILMSTRIP_CACHE_LIMIT = typeof navigator !== 'undefined' && /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '') ? 180 : 600;
const FILMSTRIP_BATCH_SIZE = 16;
const FILMSTRIP_COARSE_LEVELS = [2, 8];
const filmstripCache = new Map<string, FilmstripCacheEntry>(); // insertion order = LRU
const filmstripCoarseCache = new Map<string, string>(); // bucket -> exact cache key
const filmstripUrlRefs = new Map<string, number>();
const filmstripPendingRevoke = new Set<string>();
function retainFilmstripUrl(url: string) { filmstripUrlRefs.set(url, (filmstripUrlRefs.get(url) || 0) + 1); }
function releaseFilmstripUrl(url: string) {
  const count = Math.max(0, (filmstripUrlRefs.get(url) || 0) - 1);
  if (count) filmstripUrlRefs.set(url, count);
  else { filmstripUrlRefs.delete(url); if (filmstripPendingRevoke.delete(url)) URL.revokeObjectURL(url); }
}
function revokeFilmstripUrl(url: string) {
  if ((filmstripUrlRefs.get(url) || 0) > 0) filmstripPendingRevoke.add(url);
  else URL.revokeObjectURL(url);
}
const filmstripJobs: FilmstripJob[] = [];
const filmstripInFlight = new Map<string, { promise: Promise<string | null>; token: FilmstripToken }>();
const filmstripVideos = new Map<string, HTMLVideoElement>();
let filmstripQueueRunning = false;

function filmstripFrameKey(assetId: string, frameIndex: number) {
  return `${assetId}:f${frameIndex}`;
}
function filmstripCoarseKey(assetId: string, seconds: number, bucket: number) {
  return `${assetId}:c${seconds}:${bucket}`;
}
function getCachedFilmstripFrame(key: string): string | null {
  const entry = filmstripCache.get(key);
  if (!entry) return null;
  filmstripCache.delete(key);
  filmstripCache.set(key, entry);
  return entry.url;
}
function getNearestCachedFilmstripFrame(assetId: string, time: number, maxDistance: number): string | null {
  let best: FilmstripCacheEntry | null = null;
  let bestDistance = maxDistance;
  for (const seconds of FILMSTRIP_COARSE_LEVELS) {
    const bucket = Math.floor(time / seconds);
    // Mirar el bucket actual y los vecinos evita recorrer toda la caché.
    for (let b = Math.max(0, bucket - 1); b <= bucket + 1; b++) {
      const key = filmstripCoarseCache.get(filmstripCoarseKey(assetId, seconds, b));
      if (!key) continue;
      const entry = filmstripCache.get(key);
      if (!entry) continue;
      const distance = Math.abs(entry.time - time);
      if (distance < bestDistance) { best = entry; bestDistance = distance; }
    }
  }
  if (!best) return null;
  // Tocar la entrada para mantenerla caliente en el LRU.
  filmstripCache.delete(best.key);
  filmstripCache.set(best.key, best);
  return best.url;
}
function removeFilmstripCacheEntry(key: string, entry: FilmstripCacheEntry) {
  filmstripCache.delete(key);
  for (const seconds of FILMSTRIP_COARSE_LEVELS) {
    const bucketKey = filmstripCoarseKey(entry.assetId, seconds, Math.floor(entry.time / seconds));
    if (filmstripCoarseCache.get(bucketKey) === key) filmstripCoarseCache.delete(bucketKey);
  }
  // Cada fotograma exacto posee su propia URL; revocarla al salir del LRU libera memoria.
  revokeFilmstripUrl(entry.url);
}
function setCachedFilmstripFrame(key: string, assetId: string, time: number, url: string) {
  const previous = filmstripCache.get(key);
  if (previous) removeFilmstripCacheEntry(key, previous);
  const entry = { key, assetId, time, url };
  filmstripCache.set(key, entry);
  for (const seconds of FILMSTRIP_COARSE_LEVELS) {
    const bucketKey = filmstripCoarseKey(assetId, seconds, Math.floor(time / seconds));
    const currentKey = filmstripCoarseCache.get(bucketKey);
    const current = currentKey ? filmstripCache.get(currentKey) : null;
    if (!current || Math.abs(current.time - time) < seconds * 0.5) filmstripCoarseCache.set(bucketKey, key);
  }
  while (filmstripCache.size > FILMSTRIP_CACHE_LIMIT) {
    const oldestKey = filmstripCache.keys().next().value;
    if (oldestKey === undefined) break;
    const oldest = filmstripCache.get(oldestKey);
    if (oldest) removeFilmstripCacheEntry(oldestKey, oldest);
  }
}
function getFilmstripVideo(assetId: string, url: string): Promise<HTMLVideoElement | null> {
  return new Promise((resolve) => {
    let video = filmstripVideos.get(assetId);
    if (video && video.src !== url) {
      video.pause(); video.removeAttribute('src'); video.load();
      filmstripVideos.delete(assetId); video = undefined;
    }
    if (video?.readyState && video.readyState >= 1) {
      filmstripVideos.delete(assetId); filmstripVideos.set(assetId, video); resolve(video); return;
    }
    if (!video) {
      video = document.createElement('video');
      video.muted = true; video.playsInline = true; video.preload = 'metadata';
      filmstripVideos.set(assetId, video);
      while (filmstripVideos.size > 2) {
        const oldest = filmstripVideos.keys().next().value;
        if (!oldest) break;
        const oldVideo = filmstripVideos.get(oldest);
        oldVideo?.pause(); oldVideo?.removeAttribute('src'); oldVideo?.load();
        filmstripVideos.delete(oldest);
      }
      const current = video;
      const done = () => { current.removeEventListener('loadedmetadata', onReady); current.removeEventListener('error', onError); };
      const onReady = () => { done(); resolve(current); };
      const onError = () => { done(); resolve(null); };
      current.addEventListener('loadedmetadata', onReady, { once: true });
      current.addEventListener('error', onError, { once: true });
      current.src = url;
      current.load();
      return;
    }
    const current = video;
    const onReady = () => { current.removeEventListener('loadedmetadata', onReady); current.removeEventListener('error', onError); resolve(current); };
    const onError = () => { current.removeEventListener('loadedmetadata', onReady); current.removeEventListener('error', onError); resolve(null); };
    current.addEventListener('loadedmetadata', onReady, { once: true });
    current.addEventListener('error', onError, { once: true });
  });
}
function seekFilmstripVideo(video: HTMLVideoElement, time: number): Promise<boolean> {
  return new Promise((resolve) => {
    const target = clamp(time, 0, Math.max(0, (video.duration || time) - 0.05));
    if (video.readyState >= 2 && !video.seeking && Math.abs(video.currentTime - target) < 0.05) {
      resolve(true); return;
    }
    let seekCompleted = false;
    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timeout);
      video.removeEventListener('seeked', onSeeked);
      video.removeEventListener('loadeddata', onFrameReady);
      video.removeEventListener('canplay', onFrameReady);
      video.removeEventListener('timeupdate', onFrameReady);
      video.removeEventListener('error', onError);
      resolve(ok);
    };
    const checkReady = () => {
      // En películas largas seeked puede llegar antes de que el decoder tenga
      // un frame disponible. No damos por fallido el seek en ese instante.
      if (seekCompleted && video.readyState >= 2 && video.videoWidth > 0) finish(true);
    };
    const onSeeked = () => { seekCompleted = true; checkReady(); };
    const onFrameReady = () => checkReady();
    const onError = () => finish(false);
    const timeout = window.setTimeout(() => finish(false), 30000);
    video.addEventListener('seeked', onSeeked);
    video.addEventListener('loadeddata', onFrameReady);
    video.addEventListener('canplay', onFrameReady);
    video.addEventListener('timeupdate', onFrameReady);
    video.addEventListener('error', onError);
    try {
      video.currentTime = target;
      // Algunos navegadores ya tienen el frame en caché y no emiten loadeddata.
      checkReady();
    } catch { finish(false); }
  });
}
async function drawFilmstripFrame(video: HTMLVideoElement, job: FilmstripJob): Promise<string | null> {
  if (!video.videoWidth || !video.videoHeight) return null;
  const canvas = document.createElement('canvas');
  canvas.width = 96; canvas.height = 54;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.drawImage(video, 0, 0, 96, 54);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.58));
  if (!blob || job.token.cancelled) return null;
  const url = URL.createObjectURL(blob);
  setCachedFilmstripFrame(job.key, job.assetId, job.time, url);
  return url;
}
function takeFilmstripBatch(first: FilmstripJob): FilmstripJob[] {
  const batch = [first];
  for (let i = filmstripJobs.length - 1; i >= 0 && batch.length < FILMSTRIP_BATCH_SIZE; i--) {
    const candidate = filmstripJobs[i];
    if (candidate.token.cancelled) {
      filmstripJobs.splice(i, 1); candidate.resolve(null); continue;
    }
    if (candidate.assetId === first.assetId && candidate.url === first.url && candidate.token === first.token) {
      batch.push(candidate); filmstripJobs.splice(i, 1);
    }
  }
  // En archivos largos conviene comenzar por el punto visible más temprano y
  // avanzar cronológicamente: evita saltar primero al centro de una película
  // y luego volver al principio, reduciendo seeks largos entre GOP distantes.
  return batch.sort((a, b) => a.time - b.time);
}
async function processFilmstripQueue() {
  if (filmstripQueueRunning) return;
  filmstripQueueRunning = true;
  try {
    while (filmstripJobs.length) {
      for (let i = filmstripJobs.length - 1; i >= 0; i--) {
        if (filmstripJobs[i].token.cancelled) {
          const [stale] = filmstripJobs.splice(i, 1); stale.resolve(null);
        }
      }
      if (!filmstripJobs.length) break;
      filmstripJobs.sort((a, b) => a.priority - b.priority);
      const first = filmstripJobs.shift()!;
      const batch = takeFilmstripBatch(first);
      try {
        const video = await getFilmstripVideo(first.assetId, first.url);
        if (!video) { batch.forEach((job) => job.resolve(null)); continue; }
        for (const job of batch) {
          if (job.token.cancelled) { job.resolve(null); continue; }
          const sought = await seekFilmstripVideo(video, job.time);
          if (!sought || job.token.cancelled) { job.resolve(null); continue; }
          try { job.resolve(await drawFilmstripFrame(video, job)); }
          catch (frameError) {
            console.warn('[Filmstrip] Falló la captura de un fotograma:', frameError);
            job.resolve(null);
          }
        }
      } catch (error) {
        console.warn('[Filmstrip] No se pudo decodificar un fotograma:', error);
        batch.forEach((job) => job.resolve(null));
      }
      // Ceder tiempo al navegador entre tramos para no bloquear la reproducción.
      if (filmstripJobs.length) await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    }
  } finally {
    filmstripQueueRunning = false;
    if (filmstripJobs.length) void processFilmstripQueue();
  }
}
function requestFilmstripFrame(assetId: string, url: string, time: number, key: string, token: FilmstripToken, priority: number): Promise<string | null> {
  const cached = getCachedFilmstripFrame(key);
  if (cached) return Promise.resolve(cached);
  const existing = filmstripInFlight.get(key);
  if (existing && existing.token === token && !token.cancelled) return existing.promise;
  const promise = new Promise<string | null>((resolve) => {
    filmstripJobs.push({ assetId, url, time, key, token, priority, resolve });
    void processFilmstripQueue();
  }).finally(() => {
    if (filmstripInFlight.get(key)?.promise === promise) filmstripInFlight.delete(key);
  });
  filmstripInFlight.set(key, { promise, token });
  return promise;
}

type TrimDrag = { id: string; edge: 'start' | 'end'; startX: number; origStart: number; origEnd: number };
type MoveDrag = { id: string; startX: number; startY: number; active: boolean; groupIds: string[] };
type OverlayDragItem = { id: string; type: 'text' | 'image' | 'audio' | 'video'; origStart: number; origEnd: number; origDuration?: number; origOffset?: number; origKind?: 'texto' | 'subtitulo'; origLaneId?: string };
type OverlayTimeDrag = { id: string; type: 'text' | 'image' | 'audio' | 'video'; mode: 'move' | 'start' | 'end' | 'lane'; startX: number; origStart: number; origEnd: number; origDuration?: number; origOffset?: number; group?: OverlayDragItem[] };
type PanDrag = { id: string; startX: number; startY: number; origX: number; origY: number };
type TimelinePanDrag = { pointerId: number; startX: number; startY: number; scrollLeft: number; scrollTop: number; moved: boolean };
type Toast = { id: number; msg: string; kind: 'info' | 'warn' };
type StageRect = { left: number; top: number; width: number; height: number };

// El decodificador VP9 nativo de FFmpeg descarta el canal alpha de WebM
// (entrega yuv420p). libvpx-vp9 sí lo entrega como yuva420p. Sin pedirlo
// explícitamente, una capa con transparencia sale con el fondo pegado.
async function hasLibvpxVp9Decoder(ff: any, logs: string[]): Promise<boolean> {
  const mark = logs.length;
  try { await ff.exec(['-hide_banner', '-decoders']); } catch { return false; }
  return /libvpx-vp9/.test(logs.slice(mark).join('\n'));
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

function cx(...parts: (string | false | null | undefined)[]) { return parts.filter(Boolean).join(' '); }
function resolutionPlusTitle(res: string) { return res + ' es exclusivo de Clipedia Plus'; }
function IconPropsInspector({ className }: { className?: string }) { return (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true"><path d="M4 6h8M16 6h4M4 12h2M10 12h10M4 18h7M15 18h5" /><circle cx="14" cy="6" r="2" /><circle cx="8" cy="12" r="2" /><circle cx="13" cy="18" r="2" /></svg>); }
function IconPropsPalette({ className }: { className?: string }) { return (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true"><path d="M12 21a9 9 0 1 1 9-9c0 2-1.5 3-3 3h-2a2 2 0 0 0-2 2c0 1 .5 1.5.5 2.5S13.5 21 12 21Z" /><circle cx="7.5" cy="11.5" r="1" /><circle cx="10.5" cy="7.5" r="1" /><circle cx="14.5" cy="7.5" r="1" /><circle cx="17" cy="11" r="1" /></svg>); }
function IconPropsWand({ className }: { className?: string }) { return (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true"><path d="m14 6 4 4L7 21l-4-4L14 6Z" /><path d="m14 6 2-2 4 4-2 2" /><path d="M5 3v4M3 5h4M19 3v4M17 5h4" /></svg>); }
function IconPropsCaptions({ className }: { className?: string }) { return (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M7 13h3M7 16h6M13 13h4M15 16h2" /></svg>); }
function IconPropsWrench({ className }: { className?: string }) { return (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true"><path d="M14.7 6.3a4.5 4.5 0 0 0-6 6L3 18l3 3 5.7-5.7a4.5 4.5 0 0 0 6-6L14 13l-3-3 3.7-3.7Z" /></svg>); }
function WaveformCanvas({ id, offset, duration, sourceDuration, assetKey, peaks: fallbackPeaks, width, selected, speed, trackStart, scrollRef }: { id: string; offset: number; duration: number; sourceDuration: number; assetKey: string; peaks: number[]; width: number; selected: boolean; speed: number; trackStart: number; scrollRef: { current: HTMLDivElement | null } }) {
const ref = useRef<HTMLCanvasElement>(null);
const [view, setView] = useState<{ left: number; px: number } | null>(null);
useEffect(() => {
const el = scrollRef?.current;
if (!el) return;
let raf = 0;
const update = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => setView({ left: el.scrollLeft, px: el.clientWidth })); };
update();
el.addEventListener('scroll', update, { passive: true });
const ro = new ResizeObserver(update);
ro.observe(el);
return () => { el.removeEventListener('scroll', update); ro.disconnect(); cancelAnimationFrame(raf); };
}, [scrollRef]);
const pps = width / Math.max(duration, 0.001);
const OVER_PX = 90;
const visS = view ? Math.max(0, (view.left - OVER_PX) / pps - trackStart) : 0;
const visE = view ? Math.min(duration, (view.left + view.px + OVER_PX) / pps - trackStart) : duration;
const cssLeft = visS * pps;
const cssWidth = Math.max(2, (visE - visS) * pps);
useEffect(() => {
const canvas = ref.current;
if (!canvas) return;
const ctx = canvas.getContext('2d');
if (!ctx) return;
const bars = Math.max(64, Math.min(2400, Math.round(cssWidth)));
canvas.width = bars;
canvas.height = 48;
ctx.clearRect(0, 0, bars, 48);
let vals: number[] | null = null;
if (audioDataMap.has(id)) {
const s0 = offset + visS * speed;
const s1 = offset + visE * speed;
vals = getPeaksForSegment(id, s0, Math.max(s1 - s0, 0.02), bars);
} else {
const hi = heavyWaveformCache.get(assetKey);
const src = hi && hi.length > 1
? { arr: hi, rate: HEAVY_PEAKS_PER_SEC }
: (fallbackPeaks && fallbackPeaks.length > 1 ? { arr: fallbackPeaks, rate: fallbackPeaks.length / Math.max(sourceDuration, 0.001) } : null);
if (!src) return;
const a = Math.max(0, Math.floor((offset + visS * speed) * src.rate));
const b = Math.min(src.arr.length, Math.max(a + 1, Math.ceil((offset + visE * speed) * src.rate)));
vals = new Array(bars);
const span = b - a;
for (let i = 0; i < bars; i++) {
const s = a + Math.floor((i * span) / bars);
const e = Math.max(s + 1, a + Math.floor(((i + 1) * span) / bars));
let m = 0;
for (let j = s; j < e; j++) { const v = src.arr[j] || 0; if (v > m) m = v; }
vals[i] = m;
}
}
const center = 24;
ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
ctx.lineWidth = 1;
ctx.beginPath(); ctx.moveTo(0, center); ctx.lineTo(bars, center); ctx.stroke();
const gradient = ctx.createLinearGradient(0, 5, 0, 43);
if (selected) { gradient.addColorStop(0, '#a5f3fc'); gradient.addColorStop(0.52, '#5eead4'); gradient.addColorStop(1, '#34d399'); }
else { gradient.addColorStop(0, '#67e8f9'); gradient.addColorStop(0.5, '#5eead4'); gradient.addColorStop(1, '#10b981'); }
ctx.fillStyle = gradient;
ctx.globalAlpha = 0.92;
const barWidth = bars / vals.length;
for (let i = 0; i < vals.length; i++) {
const peak = clamp(Number(vals[i]) || 0, 0, 1);
if (peak < 0.004) continue;
const h = Math.max(1.5, peak * 38);
ctx.fillRect(i * barWidth, center - h / 2, Math.max(1, barWidth * 0.8), h);
}
// ===== ENVOLVENTE DE AMPLITUD: línea verde neón (RMS suavizado) sobre las barritas =====
const env = new Array(bars);
if (audioDataMap.has(id)) {
const d0 = audioDataMap.get(id);
const s0 = offset + visS * speed;
const s1 = offset + visE * speed;
const a0 = Math.max(0, Math.floor(s0 * d0.sampleRate));
const a1 = Math.min(d0.channelData.length, Math.max(a0 + 1, Math.ceil(s1 * d0.sampleRate)));
const span = a1 - a0;
for (let i = 0; i < bars; i++) {
const b0 = a0 + Math.floor((i * span) / bars);
const b1 = Math.max(b0 + 1, a0 + Math.floor(((i + 1) * span) / bars));
let sum = 0;
for (let j = b0; j < b1; j++) { const v = d0.channelData[j] || 0; sum += v * v; }
env[i] = Math.sqrt(sum / (b1 - b0));
}
} else {
for (let i = 0; i < bars; i++) env[i] = Number(vals[i]) || 0;
}
for (let pass = 0; pass < 2; pass++) {
const sm = new Array(bars);
for (let i = 0; i < bars; i++) {
const a = env[Math.max(0, i - 2)]; const b = env[Math.max(0, i - 1)]; const c = env[i];
const d = env[Math.min(bars - 1, i + 1)]; const e = env[Math.min(bars - 1, i + 2)];
sm[i] = (a + 2 * b + 3 * c + 2 * d + e) / 9;
}
for (let i = 0; i < bars; i++) env[i] = sm[i];
}
ctx.save();
ctx.beginPath();
for (let i = 0; i < bars; i++) {
const y = center - clamp(env[i], 0, 1) * 19;
if (i === 0) ctx.moveTo(0, y); else ctx.lineTo(i * barWidth + barWidth / 2, y);
}
ctx.strokeStyle = 'rgba(74, 222, 128, 0.95)';
ctx.lineWidth = 1.6;
ctx.shadowColor = 'rgba(74, 222, 128, 0.7)';
ctx.shadowBlur = 4;
ctx.stroke();
ctx.restore();
ctx.globalAlpha = 1;
}, [id, offset, speed, duration, sourceDuration, assetKey, fallbackPeaks, visS, visE, cssWidth, selected]);
return <canvas ref={ref} className="absolute bottom-0 top-0 h-full" style={{ left: cssLeft, width: cssWidth }} />;
}

function ClipFilmstrip({ clip, trackStart, pps, scrollRef }: {
  clip: Clip; trackStart: number; pps: number;
  scrollRef: { current: HTMLDivElement | null };
}) {
  const [viewport, setViewport] = useState<{ left: number; width: number } | null>(null);
  const [frames, setFrames] = useState<{ key: string; localTime: number; src: string }[]>([]);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imagesRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const effectiveDuration = effLen(clip);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    let raf = 0;
    const update = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setViewport({ left: el.scrollLeft, width: el.clientWidth }));
    };
    update();
    el.addEventListener('scroll', update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => { el.removeEventListener('scroll', update); ro.disconnect(); cancelAnimationFrame(raf); };
  }, [scrollRef]);

  const clipStartPx = trackStart * pps;
  const marginPx = 100;
  const visibleStart = viewport ? clamp((viewport.left - marginPx - clipStartPx) / pps, 0, effectiveDuration) : 0;
  const visibleEnd = viewport ? clamp((viewport.left + viewport.width + marginPx - clipStartPx) / pps, 0, effectiveDuration) : 0;
  const visibleWidth = Math.max(1, (visibleEnd - visibleStart) * pps);
  const thumbStep = Math.max(1 / STUDIO_FPS, 72 / Math.max(pps, 1));
  const thumbWidth = Math.min(72, thumbStep * pps);

  useEffect(() => {
    const token: FilmstripToken = { cancelled: false };
    const targets: { key: string; localTime: number; sourceTime: number }[] = [];
    if (clip.assetId && clip.url && visibleEnd > visibleStart) {
      const first = Math.max(0, Math.floor(visibleStart / thumbStep) * thumbStep);
      for (let localTime = first; localTime <= visibleEnd + 0.0001; localTime += thumbStep) {
        if (localTime < visibleStart - thumbStep || localTime > effectiveDuration) continue;
        const sourceTime = clip.trimStart + localTime * clip.speed;
        if (sourceTime >= clip.trimEnd - 0.001) continue;
        const frameIndex = Math.max(0, Math.round(sourceTime * STUDIO_FPS));
        const key = filmstripFrameKey(clip.assetId, frameIndex);
        if (!targets.some((x) => x.key === key)) targets.push({ key, localTime, sourceTime });
      }
    }
    // Primero pintar el frame exacto si existe; si no, usar el vecino coarse
    // más cercano mientras se decodifica el fotograma de precisión.
    const initial = targets.flatMap((target) => {
      const exact = getCachedFilmstripFrame(target.key);
      const fallback = exact || getNearestCachedFilmstripFrame(clip.assetId, target.sourceTime, Math.max(2, thumbStep * clip.speed * 1.5));
      return fallback ? [{ key: target.key, localTime: target.localTime, src: fallback }] : [];
    });
    setFrames(initial);
    const priorityCenter = (visibleStart + visibleEnd) / 2;
    let pending: { key: string; localTime: number; src: string }[] = [];
    let flushRaf = 0;
    const flush = () => {
      flushRaf = 0;
      if (!pending.length || token.cancelled) return;
      const updates = pending; pending = [];
      setFrames((previous) => {
        const byKey = new Map(previous.map((frame) => [frame.key, frame]));
        updates.forEach((frame) => byKey.set(frame.key, frame));
        return Array.from(byKey.values());
      });
    };
    for (const target of targets) {
      const priority = Math.abs(target.localTime - priorityCenter);
      void requestFilmstripFrame(clip.assetId, clip.url, target.sourceTime, target.key, token, priority).then((src) => {
        if (!src || token.cancelled) return;
        pending.push({ key: target.key, localTime: target.localTime, src });
        if (!flushRaf) flushRaf = requestAnimationFrame(flush);
      });
    }
    return () => { token.cancelled = true; if (flushRaf) cancelAnimationFrame(flushRaf); };
  }, [clip.assetId, clip.url, clip.trimStart, clip.trimEnd, clip.speed, effectiveDuration, visibleStart, visibleEnd, thumbStep]);

  // Mantener vivas las Object URLs mientras este clip las está dibujando.
  useEffect(() => {
    const urls = Array.from(new Set(frames.map((frame) => frame.src)));
    urls.forEach(retainFilmstripUrl);
    return () => urls.forEach(releaseFilmstripUrl);
  }, [frames]);

  // Un único canvas por clip reemplaza un div/background por cada miniatura.
  // Las imágenes se decodifican una vez por URL y se reutilizan en los repintados.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let raf = 0;
    const draw = () => {
      raf = 0;
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const width = Math.max(1, Math.round(rect.width * dpr));
      const height = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const activeUrls = new Set(frames.map((frame) => frame.src));
      for (const [url, image] of imagesRef.current) {
        if (!activeUrls.has(url)) { image.onload = null; image.src = ''; imagesRef.current.delete(url); }
      }
      ctx.clearRect(0, 0, width, height);
      ctx.save(); ctx.scale(dpr, dpr);
      for (const frame of frames) {
        let img = imagesRef.current.get(frame.src);
        if (!img) {
          img = new Image();
          imagesRef.current.set(frame.src, img);
          img.onload = () => { if (!raf) raf = requestAnimationFrame(draw); };
          img.src = frame.src;
        }
        if (!img.complete || !img.naturalWidth) continue;
        // El canvas solo cubre la porción visible del clip. Así evitamos
        // superar los límites de dimensión de Canvas en películas largas.
        const x = (frame.localTime - visibleStart) * pps - thumbWidth / 2;
        const w = thumbWidth;
        const h = rect.height;
        const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
        const sw = w / scale, sh = h / scale;
        const sx = (img.naturalWidth - sw) / 2, sy = (img.naturalHeight - sh) / 2;
        ctx.drawImage(img, sx, sy, sw, sh, x, 0, w, h);
      }
      ctx.restore();
    };
    draw();
    const ro = new ResizeObserver(() => { if (!raf) raf = requestAnimationFrame(draw); });
    ro.observe(canvas);
    return () => { ro.disconnect(); if (raf) cancelAnimationFrame(raf); };
  }, [frames, visibleStart, visibleWidth, pps, thumbWidth]);

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-65">
      {!frames.length && <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 to-violet-500/10" />}
      <canvas
        ref={canvasRef}
        className="absolute top-0 h-full"
        style={{ left: visibleStart * pps, width: visibleWidth }}
      />
    </div>
  );
}

function TransitionPickerModal({ clip, onCancel, onApply }: { clip: Clip; onCancel: () => void; onApply: (type: TransitionType, duration: number) => void }) {
  const { t } = useI18n();
  const [picked, setPicked] = useState<TransitionType>(clip.transition?.type ?? 'none');
  const [dur, setDur] = useState<number>(clip.transition?.duration || 0.5);
  const [missing, setMissing] = useState<string[]>([]);
  const gridRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
    const box = gridRef.current;
    if (!box) return;
    box.querySelectorAll('video').forEach((v) => {
      if (v.dataset.tid === picked) v.play().catch(() => {});
      else { v.pause(); v.currentTime = 0; }
    });
  }, [picked]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onCancel(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onCancel]);
  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm" onClick={onCancel}>
      <div className="flex max-h-[86vh] w-[min(94vw,30rem)] flex-col overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl shadow-cyan-500/10" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
          <h2 className="text-sm font-black text-white">Transiciones</h2>
          <button onClick={onCancel} className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-800 hover:text-white" title="Cerrar">✕</button>
        </div>
        <div ref={gridRef} className="grid flex-1 grid-cols-2 gap-3 overflow-y-auto p-3 sm:grid-cols-3">
          {TRANSITION_TYPES.map((tr) => {
            const isPicked = picked === tr.id;
            const noVideo = missing.includes(tr.id);
            return (
              <button key={tr.id} onClick={() => setPicked(tr.id)}
                onMouseEnter={(e) => { const v = e.currentTarget.querySelector('video'); if (v) v.play().catch(() => {}); }}
                onMouseLeave={(e) => { const v = e.currentTarget.querySelector('video'); if (v && picked !== tr.id) { v.pause(); v.currentTime = 0; } }}
                className="group flex flex-col gap-1.5 outline-none">
                <div className={`relative overflow-hidden rounded-lg border-2 transition-all ${isPicked ? 'border-slate-200/90 shadow-lg shadow-slate-200/20 ring-2 ring-slate-200/40' : 'border-slate-700/60 group-hover:border-slate-500'}`}>
                  {noVideo ? (
                    <div className="flex aspect-video w-full items-center justify-center bg-gradient-to-br from-slate-800 to-slate-900 text-2xl">{tr.icon}</div>
                  ) : (
                    <video data-tid={tr.id} src={`/transitions/${tr.id}.mp4`} muted loop playsInline preload="metadata"
                      onError={() => setMissing((m) => (m.includes(tr.id) ? m : [...m, tr.id]))}
                      className="aspect-video w-full object-cover" />
                  )}
                </div>
                <span className={`truncate text-center text-[11px] font-semibold ${isPicked ? 'text-cyan-300' : 'text-slate-400 group-hover:text-slate-200'}`}>{t('studio.trans.' + tr.id)}</span>
              </button>
            );
          })}
        </div>
        <div className="space-y-3 border-t border-slate-800 bg-slate-950/60 px-4 py-3">
          <div>
            <div className="mb-1 flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-300">Duración</span>
              <span className="font-mono font-bold text-cyan-300">{dur.toFixed(1)}s</span>
            </div>
            <input type="range" min={0.1} max={2} step={0.1} value={dur} disabled={picked === 'none'}
              onChange={(e) => setDur(Number(e.target.value))}
              className="w-full accent-cyan-400 disabled:opacity-40" />
          </div>
          <div className="flex gap-2">
            <button onClick={onCancel} className="flex-1 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm font-bold text-slate-200 transition-colors hover:border-slate-500">{t('studio.actions.cancel')}</button>
            <button onClick={() => onApply(picked, picked === 'none' ? 0 : dur)} className="flex-1 rounded-xl bg-gradient-to-r from-cyan-400 to-violet-500 px-4 py-2.5 text-sm font-black text-white transition-transform hover:scale-[1.02] active:scale-95">{t('studio.modal.accept')}</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function AudioElement({ track, onReady, onCleanup }: { track: AudioTrack; onReady: (id: string, el: HTMLAudioElement) => void; onCleanup: (id: string) => void }) {
  const ref = useRef<HTMLAudioElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (el) { onReady(track.id, el); return () => { el.pause(); onCleanup(track.id); }; }
  }, [track.id, onReady, onCleanup]);
  useEffect(() => {
    const el = ref.current;
    if (el && track.url && el.src !== track.url) { el.src = track.url; el.load(); }
if (el && !track.url && el.getAttribute('src')) { el.removeAttribute('src'); el.load(); }
  }, [track.url]);
  return <audio ref={ref} src={track.url || undefined} preload="auto" className="hidden" />;
}

function SubtitleModal({ clipDuration, isPlus, isMobile, onCancel, onConfirm }: {
clipDuration: number; isPlus: boolean; isMobile: boolean;
onCancel: () => void;
onConfirm: (model: (typeof ASR_MODELS)[number], lang: AsrLanguage, remember: boolean) => void;
}) {
const { t, locale } = useI18n();
const AD = asrModelsDict(locale);
const pref = readAsrPref();
const [modelId, setModelId] = useState<AsrModelId>(() => {
const wanted = pref?.model ?? 'tiny';
const m = ASR_MODELS.find((x) => x.id === wanted);
if (!m) return 'tiny';
if ((m.plus && !isPlus) || (isMobile && m.factorMobile >= 999)) return 'tiny';
return m.id;
});
const [lang, setLang] = useState<AsrLanguage>(pref?.lang ?? 'es');
const [remember, setRemember] = useState(true);
const downloaded = asrDownloadedModels();
const model = ASR_MODELS.find((m) => m.id === modelId)!;
const locked = (m: (typeof ASR_MODELS)[number]) => (m.plus && !isPlus) || (isMobile && m.factorMobile >= 999);
const factor = isMobile ? model.factorMobile : model.factorDesktop;
const est = clipDuration * asrSpeedFactor(model.id, isMobile, factor);
const fmtEst = (s: number) => (s >= 900 ? '—' : s >= 90 ? `≈ ${Math.round(s / 60)} min` : `≈ ${Math.max(1, Math.round(s))} s`);
useEffect(() => {
const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onCancel(); };
window.addEventListener('keydown', onKey);
return () => window.removeEventListener('keydown', onKey);
}, [onCancel]);
return (
<div className="fixed inset-0 z-[160] flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm" onClick={onCancel}>
<div className="flex max-h-[88vh] w-[min(94vw,32rem)] flex-col overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl shadow-fuchsia-500/10" onClick={(e) => e.stopPropagation()}>
<div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
<h2 className="text-sm font-black text-white">{t('studio.subs.autoTitle')}</h2>
<button onClick={onCancel} className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-800 hover:text-white" title="Cerrar">✕</button>
</div>
<div className="space-y-3 overflow-y-auto p-4">
<p className="rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-3 py-2 text-[11px] leading-relaxed text-cyan-200">🔒 Whisper corre 100% en tu dispositivo: tu voz nunca sale de esta pestaña. La primera vez por modelo se descarga; después queda en caché (✓).</p>
<div className="grid grid-cols-2 gap-2">
{ASR_MODELS.map((m) => {
const dis = locked(m);
const sel = modelId === m.id;
const f = isMobile ? m.factorMobile : m.factorDesktop;
const e = clipDuration * asrSpeedFactor(m.id, isMobile, f);
return (
<button key={m.id} disabled={dis} onClick={() => setModelId(m.id)} title={downloaded.includes(m.id) ? AD.ui.cached : AD.ui.download + ' ~' + m.mb + ' MB'}
className={`relative rounded-xl border p-2.5 text-left transition ${sel ? 'border-fuchsia-400 bg-fuchsia-500/15 ring-1 ring-fuchsia-400' : dis ? 'border-slate-800 bg-slate-900/40 opacity-60' : 'border-slate-700 bg-slate-900/60 hover:border-slate-500'}`}>
{m.plus && !isPlus && <span className="absolute -right-1.5 -top-1.5 text-xs">🔒</span>}
<div className="flex items-center gap-1.5 text-sm font-black text-white">{m.icon} {(AD.models[m.id]?.label ?? m.label)}</div>
<div className="mt-0.5 text-[10px] text-amber-300">{'★'.repeat(m.stars)}{'☆'.repeat(5 - m.stars)}</div>
<p className="mt-1 text-[10px] leading-snug text-slate-400">{(AD.models[m.id]?.desc ?? m.desc)}</p>

{m.plus && !isPlus && <p className="mt-0.5 text-[9px] text-slate-500">{t('studio.subs.needsPlus')}</p>}
{isMobile && f >= 999 && <p className="mt-0.5 text-[9px] text-slate-500">{t('studio.subs.mobileOnly')}</p>}
</button>
);
})}
</div>

<label className="block text-xs font-semibold text-slate-300">{t('studio.subs.lang')}
<select value={lang} onChange={(e) => setLang(e.target.value as AsrLanguage)} className="mt-1 w-full rounded-lg bg-slate-800 px-2 py-2 text-sm text-slate-200 outline-none focus:ring-2 focus:ring-fuchsia-400">
{ASR_LANGS.map((l) => (<option key={l.id} value={l.id}>{l.label}</option>))}
</select>
</label>
<label className="flex items-center gap-2 text-[11px] text-slate-400">
<input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="accent-fuchsia-400" />
{t('studio.subs.remember')}
</label>
</div>
<div className="flex gap-2 border-t border-slate-800 bg-slate-950/60 px-4 py-3">
<button onClick={onCancel} className="flex-1 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm font-bold text-slate-200 transition-colors hover:border-slate-500">{t('studio.actions.cancel')}</button>
<button onClick={() => onConfirm(model, lang, remember)} disabled={locked(model)} className="flex-1 rounded-xl bg-gradient-to-r from-fuchsia-500 to-violet-500 px-4 py-2.5 text-sm font-black text-white transition-transform hover:scale-[1.02] active:scale-95 disabled:opacity-50">Generar · {fmtEst(est)}</button>
</div>
</div>
</div>
);
}



export default function Studio() {
  const { t, locale } = useI18n();
  const [clips, setClips] = useState<Clip[]>([]);
  const [imageOverlays, setImageOverlays] = useState<ImageOverlay[]>([]);
  const [textOverlays, setTextOverlays] = useState<TextOverlay[]>([]);
  const [audioTracks, setAudioTracks] = useState<AudioTrack[]>([]);
  const [, setWaveformRevision] = useState(0);
  const [videoOverlays, setVideoOverlays] = useState<VideoOverlay[]>([]);
  const [timelineLanes, setTimelineLanes] = useState<TimelineLane[]>(DEFAULT_TIMELINE_LANES);
  const [activeLaneIds, setActiveLaneIds] = useState<Record<TimelineLaneKind, string>>({ audio: 'audio-1', image: 'image-1', video: 'video-1', text: 'text-1', subtitle: 'subtitle-1' });
  const [focusedLaneId, setFocusedLaneId] = useState<string>('main');
  const [openLaneMenuId, setOpenLaneMenuId] = useState<string | null>(null);
  const [mainLaneVolume, setMainLaneVolume] = useState<number>(1);
  const [confirmDialog, setConfirmDialog] = useState<{
    icon: string;
    title: string;
    message: string;
    detail?: string;
    confirmLabel: string;
    danger?: boolean;
    onConfirm: () => void;
  } | null>(null);
  const [selectedEventIds, setSelectedEventIds] = useState<string[]>([]);
  const [selectedVoId, setSelectedVoId] = useState<string | null>(null);
  const [playhead, setPlayhead] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [fileDropLane, setFileDropLane] = useState<{ laneKey: string; ok: boolean; warn?: boolean; msg?: string; l: number; t: number; w: number; h: number } | null>(null);
  const [dragBlocked, setDragBlocked] = useState(false);
  const [blockLane, setBlockLane] = useState<{ laneKey: string; msg: string; l: number; t: number; w: number; h: number } | null>(null);
  const [, setDragProbeTick] = useState(0);
  const dragSizeProbeRef = useRef<{ sig: string; maxBytes: number | null }>({ sig: '', maxBytes: null });
  const noDropCursor = dragBlocked || (fileDropLane ? !fileDropLane.ok : false);

  // Cursor de prohibido mientras un clip interno sobrevuela una pista que no es de su familia.
  useEffect(() => {
    const ID = 'clipedia-nodrop-cursor';
    if (!noDropCursor) { document.getElementById(ID)?.remove(); return; }
    let el = document.getElementById(ID) as HTMLStyleElement | null;
    if (!el) { el = document.createElement('style'); el.id = ID; document.head.appendChild(el); }
    el.textContent = '*,*::before,*::after{cursor:not-allowed !important}';
    return () => { document.getElementById(ID)?.remove(); };
  }, [noDropCursor]);

  // Si el arrastre muere fuera de la ventana, ningún resaltado queda pegado.
  useEffect(() => {
    const clear = () => { setFileDropLane(null); setBlockLane(null); setDragOver(false); setDragBlocked(false); dragDepthRef.current = 0; dragSizeProbeRef.current = { sig: '', maxBytes: null }; };
    window.addEventListener('dragend', clear);
    window.addEventListener('drop', clear);
    return () => { window.removeEventListener('dragend', clear); window.removeEventListener('drop', clear); };
  }, []);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedImageId, setSelectedImageId] = useState<string | null>(null);
  const [selectedTextId, setSelectedTextId] = useState<string | null>(null);
  const [selectedAudioId, setSelectedAudioId] = useState<string | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [showExportModal, setShowExportModal] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState<ExportProgress>(null);
const [exportThumb, setExportThumb] = useState<string | null>(null);
const [exportThumbBusy, setExportThumbBusy] = useState(false);
const [exportPaused, setExportPaused] = useState(false);
const exportPausedRef = useRef(false);
const exportCancelledRef = useRef(false);
const exportFFRef = useRef<any>(null);
const exportNameRef = useRef<HTMLInputElement>(null);
  const [exportSettings, setExportSettings] = useState<ExportSettings>({
    ratio: '16:9', resolution: '1080p', format: 'mp4', quality: 'balanced',
    filename: `clipedia_export_${new Date().toISOString().slice(0, 10)}`,
    fit: 'adaptar',
  });
  const [stage, setStage] = useState<StageRect | null>(null);
  const [histVersion, setHistVersion] = useState(0);
  const [pps, setPps] = useState(DEFAULT_PPS);
  const [timelinePanning, setTimelinePanning] = useState(false);
  const [transitionPicker, setTransitionPicker] = useState<number | null>(null);
  const [previewTransitions, setPreviewTransitions] = useState(false);
  const [propsOpen, setPropsOpen] = useState(false);
const [importOpen, setImportOpen] = useState(false);
const [cpediaMissing, setCpediaMissing] = useState<CpediaAsset[] | null>(null);
const [cpediaResolvedIds, setCpediaResolvedIds] = useState<string[]>([]);
const cpediaPendingRef = useRef<CpediaDoc | null>(null);
const [importStep, setImportStep] = useState<string | null>(null);
const [importProgress, setImportProgress] = useState<{ file: string; step: string; idx: number; total: number } | null>(null);
const [subtitleFor, setSubtitleFor] = useState<string | null>(null);
const [subtitleStudioOpen, setSubtitleStudioOpen] = useState(false);
const [silenceFor, setSilenceFor] = useState<string | null>(null);
const [silenceCfg, setSilenceCfg] = useState<{ method: 'whisper' | 'energy'; minSilence: number; pad: number }>({ method: 'whisper', minSilence: 0.6, pad: 0.15 });
const [silencePlan, setSilencePlan] = useState<{ segments: { s: number; e: number }[]; kept: number; removed: number } | null>(null);
const [silenceBusy, setSilenceBusy] = useState(false);
const [silencePct, setSilencePct] = useState(0);
const [silenceMsg, setSilenceMsg] = useState<string | null>(null);
const [asrProgress, setAsrProgress] = useState<{ phase: 'model' | 'transcribe'; pct: number } | null>(null);
const [proxiesOn, setProxiesOn] = useState(false);
const [fsMode, setFsMode] = useState<'none' | 'native' | 'css'>('none');
const [propsTab, setPropsTab] = useState('inspector');
const [commentStudioOpen, setCommentStudioOpen] = useState(false);
const [mediaLibOpen, setMediaLibOpen] = useState(false);
const [openingStudioOpen, setOpeningStudioOpen] = useState(false);
const [titleStudioOpen, setTitleStudioOpen] = useState(false);
const [plusGate, setPlusGate] = useState<StudioGateKey | null>(null);
const [asrModelPick, setAsrModelPick] = useState<AsrModelId>(() => { const pref = readAsrPref(); const wanted = pref?.model ?? 'tiny'; return (ASR_MODELS.some((m) => m.id === wanted) ? wanted : 'tiny') as AsrModelId; });
const [asrLangPick, setAsrLangPick] = useState<AsrLanguage>(() => (readAsrPref()?.lang ?? 'es') as AsrLanguage);
const [asrRemember, setAsrRemember] = useState(true);
const fmtAsrEst = (s: number) => (s >= 900 ? '—' : s >= 90 ? '≈ ' + Math.round(s / 60) + ' min' : '≈ ' + Math.max(1, Math.round(s)) + ' s');
const PJ = studioProjectDict(locale);
const AD = asrModelsDict(locale);
  useEffect(() => { setProxiesOn(proxiesEnabled); }, []);
// IndexedDB es almacenamiento "best-effort": con el disco lleno, el navegador
// puede evacuarlo sin aviso. Pedir persistencia no es un backup (no protege
// de borrados manuales ni de mudar el proyecto de máquina: para eso está el
// embebido del .cpedia), pero elimina la evaporación silenciosa.
useEffect(() => {
  try {
    if (typeof navigator !== 'undefined' && navigator.storage && typeof navigator.storage.persist === 'function') {
      navigator.storage.persist().then((ok) => { if (ok) console.info('[Clipedia] almacenamiento persistente concedido'); }).catch(() => {});
    }
  } catch (e) {}
}, []);
// ===== PREVIEW FULLSCREEN: sincronizar estado con la API del navegador =====
useEffect(() => {
const onFsChange = () => { if (document.fullscreenElement !== previewBoxRef.current) setFsMode((m) => (m === 'native' ? 'none' : m)); };
const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setFsMode((m) => (m === 'css' ? 'none' : m)); };
document.addEventListener('fullscreenchange', onFsChange);
window.addEventListener('keydown', onKey);
return () => { document.removeEventListener('fullscreenchange', onFsChange); window.removeEventListener('keydown', onKey); };
}, []);
// ===== SHELL MÓVIL: descontar el header real (logo + banner) del alto visible =====
useEffect(() => {
const el = shellRef.current;
if (!el) return;
const compute = () => { const top = el.getBoundingClientRect().top + window.scrollY; setShellOffset(Math.max(0, Math.round(top))); };
compute();
window.addEventListener('resize', compute);
window.addEventListener('orientationchange', compute);
window.visualViewport?.addEventListener('resize', compute);
return () => { window.removeEventListener('resize', compute); window.removeEventListener('orientationchange', compute); window.visualViewport?.removeEventListener('resize', compute); };
}, []);

  const videoRef = useRef<HTMLVideoElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const previewBoxRef = useRef<HTMLDivElement>(null);
  const rulerRef = useRef<HTMLDivElement>(null);
  const timelineScrollRef = useRef<HTMLDivElement>(null);
  const timelinePanRef = useRef<TimelinePanDrag | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const audioInputRef = useRef<HTMLInputElement>(null);
  const voInputRef = useRef<HTMLInputElement>(null);
const cpediaInputRef = useRef<HTMLInputElement>(null);
const relinkInputRef = useRef<HTMLInputElement>(null);
  const rafRef = useRef(0);
  const lastTsRef = useRef(0);
  const playheadRef = useRef(0);
  const clipsRef = useRef<Clip[]>([]);
  const imageOverlaysRef = useRef<ImageOverlay[]>([]);
  const textOverlaysRef = useRef<TextOverlay[]>([]);
  const audioTracksRef = useRef<AudioTrack[]>([]);
  const videoOverlaysRef = useRef<VideoOverlay[]>([]);
  const voElementsRef = useRef<Map<string, HTMLVideoElement>>(new Map());
  const audioElementsRef = useRef<Map<string, HTMLAudioElement>>(new Map());
  const projectDurationRef = useRef(0);
  const playingRef = useRef(false);
  const scrubbingRef = useRef(false);
  const dragDepthRef = useRef(0);
  const trimDragRef = useRef<TrimDrag | null>(null);
  const moveDragRef = useRef<MoveDrag | null>(null);
  const overlayTimeDragRef = useRef<OverlayTimeDrag | null>(null);
  const overlayPosDragRef = useRef<{ type: 'text' | 'image' | 'video'; id: string } | null>(null);
const liftTimerRef = useRef<number | null>(null);
const liftedRef = useRef(false);
const lastPointerRef = useRef({ x: 0, y: 0 });
const ghostWRef = useRef(120);
const ghostRef = useRef<HTMLDivElement | null>(null);
const [ghost, setGhost] = useState<{ x: number; y: number; w: number; label: string; cls: string } | null>(null);
const [dropPreview, setDropPreview] = useState<{ laneKey: string; start: number; end: number; snapped: boolean } | null>(null);
  const [crossConvert, setCrossConvert] = useState<{ kind: 'toOverlay' | 'toMain'; itemId: string; laneKey: string; time: number } | null>(null);
  const crossConvertRef = useRef<{ kind: 'toOverlay' | 'toMain'; itemId: string; laneKey: string; time: number } | null>(null);
  crossConvertRef.current = crossConvert;
const [clipboardItem, setClipboardItem] = useState<
  | { kind: 'clip'; data: Clip }
  | { kind: 'image'; data: ImageOverlay }
  | { kind: 'text'; data: TextOverlay }
  | { kind: 'video'; data: VideoOverlay }
  | { kind: 'audio'; data: AudioTrack }
  | null
>(null);
const [ctxMenu, setCtxMenu] = useState<{
  x: number;
  y: number;
  target: 'item' | 'lane';
  itemType?: 'clip' | 'image' | 'text' | 'video' | 'audio';
  itemId?: string;
  laneKind?: TimelineLaneKind | 'main';
  laneId?: string;
  timeAtCursor: number;
} | null>(null);
const longPressTimerRef = useRef<number | null>(null);
const longPressStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
const laneMenuRef = useRef<HTMLDivElement>(null);
const [laneMenuPos, setLaneMenuPos] = useState<{ left: number; top: number; ready: boolean }>({ left: -9999, top: -9999, ready: false });
useLayoutEffect(() => {
if (!openLaneMenuId) { setLaneMenuPos((p) => (p.ready ? { ...p, ready: false } : p)); return; }
const el = laneMenuRef.current;
if (!el) return;
const place = () => {
const gear = document.querySelector('[data-lane-gear="' + openLaneMenuId + '"]') as HTMLElement | null;
if (!gear) { setOpenLaneMenuId(null); return; }
const r = gear.getBoundingClientRect();
const h = el.offsetHeight; const w = el.offsetWidth;
const vw = window.innerWidth; const vh = window.innerHeight; const m = 8;
let left = r.right + 6;
if (left + w > vw - m) left = Math.max(m, r.left - w - 6);
let top = r.top + r.height / 2 - h / 2;
top = Math.min(top, vh - m - h);
top = Math.max(m, top);
setLaneMenuPos({ left, top, ready: true });
};
place();
const onDocDown = (e: PointerEvent) => {
const t = e.target as HTMLElement;
if (t.closest('[data-lane-menu]') || t.closest('[data-lane-gear]')) return;
setOpenLaneMenuId(null);
};
window.addEventListener('resize', place);
window.addEventListener('scroll', place, true);
document.addEventListener('pointerdown', onDocDown);
return () => { window.removeEventListener('resize', place); window.removeEventListener('scroll', place, true); document.removeEventListener('pointerdown', onDocDown); };
}, [openLaneMenuId]);
function clearLongPress() {
  if (longPressTimerRef.current) {
    window.clearTimeout(longPressTimerRef.current);
    longPressTimerRef.current = null;
  }
}
  const panDragRef = useRef<PanDrag | null>(null);
  const historyPast = useRef<string[]>([]);
  const historyFuture = useRef<string[]>([]);
  const lastSnapshotRef = useRef<string>('');
  const applyingRef = useRef(false);
  const ppsRef = useRef(pps);
  const pendingAnchorRef = useRef<{ time: number; offsetX: number } | null>(null);
  const renderStartRef = useRef(0);
  const playheadLineRef = useRef<HTMLDivElement>(null);
  const playheadHeadRef = useRef<HTMLDivElement>(null);
  const tcMobileRef = useRef<HTMLSpanElement>(null);
  const tcDesktopRef = useRef<HTMLSpanElement>(null);
  const lastUiTenthRef = useRef(-1);
  const transitionVideoRef = useRef<HTMLVideoElement>(null);
  const transitionLayerRef = useRef<HTMLDivElement>(null);
  const videoStartsRef = useRef<number[]>([]);
const videoTotalRef = useRef(0);
  const previewTransitionsRef = useRef(false);
  const previewFFRef = useRef<any>(null);
  const previewCacheRef = useRef<Map<string, string>>(new Map());
  const previewQueueRef = useRef<number[]>([]);
  const previewQueueRunningRef = useRef(false);
  const previewRunIdRef = useRef(0);
  const doneRef = useRef(0);
  const totalRef = useRef(0);
  const previewInFlightRef = useRef<number | null>(null);
  const previewProgCtxRef = useRef<{ d: number; active: boolean; startedAt: number }>({ d: 1, active: false, startedAt: 0 });
  const snippetProgressRef = useRef(0);
  const snippetReadyForRef = useRef<string>('');
  const handoffClipRef = useRef<string>('');
  const handoffReadyRef = useRef(false);
  const progressSeenRef = useRef(false);
  const [, setProgressTick] = useState(0);
  const [previewRenderStatus, setPreviewRenderStatus] = useState<{ rendering: boolean; done: number; total: number }>({ rendering: false, done: 0, total: 0 });
  const [previewCacheVersion, setPreviewCacheVersion] = useState(0);
  const [snippetProgress, setSnippetProgress] = useState(0);
  const [proxyVersion, setProxyVersion] = useState(0);
const [shellOffset, setShellOffset] = useState(0);
const shellRef = useRef<HTMLDivElement>(null);
  const proxyQueueRef = useRef<{ assetId: string; url: string }[]>([]);
  const proxyRunningRef = useRef(false);

  clipsRef.current = clips;
  imageOverlaysRef.current = imageOverlays;
  textOverlaysRef.current = textOverlays;
  audioTracksRef.current = audioTracks;
  videoOverlaysRef.current = videoOverlays;
  playingRef.current = playing;
  ppsRef.current = pps;
  previewTransitionsRef.current = previewTransitions;

  const currentRatio = RATIO_PRESETS[exportSettings.ratio];
  const REF_WIDTH = currentRatio.w;
  const REF_HEIGHT = currentRatio.h;
  const isCover = exportSettings.fit === 'recortar';
// tick es useCallback(…, []): captura las funciones del primer render.
// Leer isCover/REF_WIDTH por ref evita que la reproducción deshaga el
// encuadre con el valor del montaje (que siempre es adaptar / 16:9).
const isCoverRef = useRef(isCover);
isCoverRef.current = isCover;
const refWidthRef = useRef(REF_WIDTH);
refWidthRef.current = REF_WIDTH;
  const plan = usePlan();
const isPlus = plan.plan === 'plus';
  const resInfo = RESOLUTION_PRESETS[exportSettings.resolution];
  const fmtInfo = FORMAT_PRESETS[exportSettings.format];
  const qualInfo = QUALITY_PRESETS[exportSettings.quality];

// Duración real de la mezcla de una transición (independiente del modo preview):
// es exactamente lo que el xfade del export funde (cola de A + cabeza de B).
const blendLen = (i: number): number => {
  if (i < 0 || i >= clips.length - 1) return 0;
  const tr = clips[i].transition;
  if (!tr || tr.type === 'none') return 0;
  return clamp(tr.duration, 0, Math.min(effLen(clips[i]), effLen(clips[i + 1])));
};

  // ===== GEOMETRÍA DE TIMELINE (comprimida en modo preview de transiciones) =====
  const dAfter = (i: number): number => {
// GEOMETRÍA CANÓNICA (29/10): la compresión por transiciones ya no depende
// del modo 🟢: la timeline muestra SIEMPRE el solape real que el export
// produce, y el audio vinculado vive en ese mismo espacio de tiempo.
if (i < 0 || i >= clips.length - 1) return 0;
    const tr = clips[i].transition;
    if (!tr || tr.type === 'none') return 0;
    return clamp(tr.duration, 0, Math.min(effLen(clips[i]), effLen(clips[i + 1])));
  };
  const videoStarts: number[] = [];
  let accStart = 0;
  for (let i = 0; i < clips.length; i++) { videoStarts.push(accStart); accStart += effLen(clips[i]) - dAfter(i); }
  const videoTotal = clips.length ? videoStarts[clips.length - 1] + effLen(clips[clips.length - 1]) : 0;
  videoStartsRef.current = videoStarts;
videoTotalRef.current = videoTotal;

// ===== AUDIO VINCULADO (imantado al clip): geometría derivada =====
const linkedInfo = (track: AudioTrack): { idx: number; start: number; duration: number; offset: number; speed: number } | null => {
if (!track.sourceVideoId || track.released) return null;
const idx = clips.findIndex((c) => c.id === track.sourceVideoId);
if (idx < 0) return null;
const c = clips[idx];
return { idx, start: videoStarts[idx], duration: effLen(c), offset: c.trimStart, speed: c.speed };
};
const trackGeom = (track: AudioTrack) => linkedInfo(track) ?? { idx: -1, start: track.start, duration: track.duration, offset: track.offset, speed: 1 };
const crossFades = (track: AudioTrack): { dIn: number; dOut: number } => {
const li = linkedInfo(track);
if (!li) return { dIn: 0, dOut: 0 };
return { dIn: li.idx > 0 ? blendLen(li.idx - 1) : 0, dOut: blendLen(li.idx) };
};

const projectDuration = Math.max(
videoTotal,
audioTracks.reduce((a, t) => { const g = trackGeom(t); return Math.max(a, g.start + g.duration); }, 0),
    imageOverlays.reduce((a, t) => Math.max(a, t.end), 0),
    textOverlays.reduce((a, t) => Math.max(a, t.end), 0),
videoOverlays.reduce((a, t) => Math.max(a, t.end), 0), 0
);
  useEffect(() => { projectDurationRef.current = projectDuration; }, [projectDuration]);

  const prevRatioRef = useRef<AspectRatio>('16:9');
  useEffect(() => {
    if (prevRatioRef.current === exportSettings.ratio) return;
    const oldR = RATIO_PRESETS[prevRatioRef.current];
    const newR = RATIO_PRESETS[exportSettings.ratio];
    const sx = newR.w / oldR.w;
    const sy = newR.h / oldR.h;
    setImageOverlays((prev) => prev.map((img) => ({ ...img, x: img.x * sx, y: img.y * sy, size: img.size * sx })));
    setTextOverlays((prev) => prev.map((txt) => ({
      ...txt,
      x: txt.x * sx,
      y: txt.y * sy,
      // Los subtítulos automáticos mantienen una escala legible respecto de
      // la altura del lienzo; los textos comunes conservan su escala horizontal.
      size: Math.round(txt.size * (txt.kind === 'subtitulo' ? sy : sx)),
    })));
    setVideoOverlays((prev) => prev.map((vo) => ({ ...vo, x: vo.x * sx, y: vo.y * sy, size: vo.size * sx })));
    prevRatioRef.current = exportSettings.ratio;
  }, [exportSettings.ratio]);

  useEffect(() => {
    const w = wrapperRef.current;
    if (!w) return;
    const measure = () => {
      const ww = w.offsetWidth;
      const wh = w.offsetHeight;
      const k = Math.min(ww / REF_WIDTH, wh / REF_HEIGHT);
      const sw = REF_WIDTH * k;
      const sh = REF_HEIGHT * k;
      setStage({ left: (ww - sw) / 2, top: (wh - sh) / 2, width: sw, height: sh });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(w);
    return () => ro.disconnect();
  }, [REF_WIDTH, REF_HEIGHT]);

  // ===== RUEDA DE TIMELINE: scroll vertical normal / zoom con CTRL =====
  useEffect(() => {
    const container = timelineScrollRef.current;
    if (!container) return;
    const onWheel = (e: WheelEvent) => {
      // La rueda normal conserva el scroll nativo vertical para recorrer pistas.
      // Solo CTRL + rueda intercepta el gesto para modificar el zoom horizontal.
      if (!e.ctrlKey || Math.abs(e.deltaY) < 0.5 || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      e.preventDefault();
      const rect = container.getBoundingClientRect();
      const offsetX = e.clientX - rect.left;
      const cur = ppsRef.current;
      const timeAtCursor = (offsetX + container.scrollLeft) / cur;
      const factor = e.deltaY < 0 ? 1.15 : 1 / 1.15;
      pendingAnchorRef.current = { time: timeAtCursor, offsetX };
      setPps(clamp(cur * factor, MIN_PPS, MAX_PPS));
    };
    container.addEventListener('wheel', onWheel, { passive: false });
    return () => container.removeEventListener('wheel', onWheel);
  }, []);

  useLayoutEffect(() => {
    const anchor = pendingAnchorRef.current;
    const container = timelineScrollRef.current;
    if (!anchor || !container) return;
    container.scrollLeft = anchor.time * pps - anchor.offsetX;
    pendingAnchorRef.current = null;
  }, [pps]);

  // Mantiene el cabezal dentro del área visible sin pelearse con el scroll manual.
  // Mientras reproduce acompaña suavemente; al hacer seek fuera de pantalla lo revela.
  useEffect(() => {
    const container = timelineScrollRef.current;
    if (!container) return;
    const x = playhead * pps;
    const left = container.scrollLeft;
    const right = left + container.clientWidth;
    const margin = Math.max(48, container.clientWidth * 0.12);
    if (x >= left + margin && x <= right - margin) return;
    const target = Math.max(0, x < left + margin ? x - margin : x - container.clientWidth * 0.72);
    if (playing) container.scrollLeft = left + (target - left) * 0.28;
    else container.scrollLeft = target;
  }, [playhead, playing, pps]);

  function zoomBy(factor: number) {
    const container = timelineScrollRef.current;
    const cur = ppsRef.current;
    const offsetX = container ? container.clientWidth / 2 : 0;
    const timeAtCursor = container ? (offsetX + container.scrollLeft) / cur : 0;
    pendingAnchorRef.current = container ? { time: timeAtCursor, offsetX } : null;
    setPps(clamp(cur * factor, MIN_PPS, MAX_PPS));
  }

// ===== PINCH-TO-ZOOM TÁCTIL (2 dedos, anclado al punto medio) =====
const pinchRef = useRef<{ dist: number; pps: number; timeAtMid: number; lastMidY: number } | null>(null);
const pinchHintRef = useRef(false);
useEffect(() => {
const container = timelineScrollRef.current;
if (!container) return;
const distOf = (e: TouchEvent) => Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
const midOf = (e: TouchEvent) => {
const rect = container.getBoundingClientRect();
return { x: (e.touches[0].clientX + e.touches[1].clientX) / 2 - rect.left, y: (e.touches[0].clientY + e.touches[1].clientY) / 2 - rect.top };
};
const onStart = (e: TouchEvent) => {
if (e.touches.length !== 2) return;
// El pinch manda: cancelamos cualquier drag de 1 dedo en vuelo
endTrimDrag(); endMoveDrag(); endOverlayTimeDrag(); endPanDrag(); endOverlayPosDrag();
scrubbingRef.current = false;
setDraggingId(null);
const cur = ppsRef.current;
const mid = midOf(e);
pinchRef.current = { dist: distOf(e), pps: cur, timeAtMid: (mid.x + container.scrollLeft) / cur, lastMidY: mid.y };
if (!pinchHintRef.current) { pinchHintRef.current = true; showToast('🤏 Pinch = zoom · dos dedos arrastrando = pan vertical', 'info', 2600); }
e.preventDefault();
};
const onMove = (e: TouchEvent) => {
const p = pinchRef.current;
if (!p || e.touches.length !== 2) return;
e.preventDefault();
const mid = midOf(e);
// Pan vertical: el punto medio que se desplaza mueve las pistas (mapa táctil)
container.scrollTop -= mid.y - p.lastMidY;
p.lastMidY = mid.y;
// Zoom por separación de dedos, anclado al tiempo bajo el punto medio
const factor = distOf(e) / Math.max(p.dist, 1);
pendingAnchorRef.current = { time: p.timeAtMid, offsetX: mid.x };
setPps(clamp(p.pps * factor, MIN_PPS, MAX_PPS));
};
const onEnd = (e: TouchEvent) => { if (e.touches.length < 2) pinchRef.current = null; };
container.addEventListener('touchstart', onStart, { passive: false });
container.addEventListener('touchmove', onMove, { passive: false });
container.addEventListener('touchend', onEnd);
container.addEventListener('touchcancel', onEnd);
return () => {
container.removeEventListener('touchstart', onStart);
container.removeEventListener('touchmove', onMove);
container.removeEventListener('touchend', onEnd);
container.removeEventListener('touchcancel', onEnd);
};
// eslint-disable-next-line react-hooks/exhaustive-deps
}, []);

  // ===== DRAG TÁCTIL CON "CLIP EN LA MANO": mientras esté levantado, el scroll se congela =====
useEffect(() => {
const onTouchMove = (e: TouchEvent) => { if (liftedRef.current) e.preventDefault(); };
window.addEventListener('touchmove', onTouchMove, { passive: false });
return () => window.removeEventListener('touchmove', onTouchMove);
}, []);
// ===== RESTAURAR AUTOSAVE =====
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const proj = await loadProject();
        if (!proj || cancelled) return;
        const rc: Clip[] = []; const ri: ImageOverlay[] = []; const ra: AudioTrack[] = [];
        let missing = 0;
                for (const c of proj.clips || []) {
          const blob = c.assetId ? await getAsset(c.assetId) : null;
          if (!blob) { missing++; continue; }
c.url = URL.createObjectURL(blob);
clipBlobMap.set(c.id, blob);
if (c.bytes === undefined) c.bytes = blob.size;
if (proxiesEnabled && c.assetId && !proxyUrlMap.has(c.assetId)) {
            const pb = await getAsset(`proxy:v2:${c.assetId}`);
            if (pb) proxyUrlMap.set(c.assetId, URL.createObjectURL(pb));
            else enqueueProxy(c.assetId, c.url);
          }
          rc.push(c);
        }
        for (const img of proj.imageOverlays || []) {
          const blob = img.assetId ? await getAsset(img.assetId) : null;
          if (!blob) { missing++; continue; }
          img.url = URL.createObjectURL(blob);
          ri.push(img);
        }
        for (const a of proj.audioTracks || []) {
          const blob = a.assetId ? await getAsset(a.assetId) : null;
          if (!blob) { missing++; continue; }
          a.url = URL.createObjectURL(blob);
const decoded = await decodeAudioBlob(blob);
if (decoded) audioDataMap.set(a.id, { channelData: decoded.channelData, sampleRate: decoded.sampleRate });
if (a.sourceVideoId && a.released === undefined) a.released = true; // separados viejos = liberados
ra.push(a);
        }
const rv: VideoOverlay[] = [];
for (const vo of proj.videoOverlays || []) {
  const blob = vo.assetId ? await getAsset(vo.assetId) : null;
  if (!blob) { missing++; continue; }
  vo.url = URL.createObjectURL(blob);
  rv.push(vo);
}

// MIGRACIÓN 29/10: clips viejos con audio integrado pasan a audio vinculado
// MIGRACIÓN FASE 6: clips pesados restaurados → pista vinculada sin decodificar
for (const c of rc) {
if ((c.bytes ?? 0) <= SKIP_HEAVY_BYTES) continue;
if (ra.some((t) => t.sourceVideoId === c.id)) continue;
const trackId = uid();
ra.push({ id: trackId, assetId: c.assetId, name: `Audio de ${c.name}`, url: c.url, duration: c.duration, offset: 0, start: 0, volume: 1, fadeIn: 0, fadeOut: 0, muted: false, peaks: Array(WAVEFORM_SAMPLES).fill(0), sourceVideoId: c.id, released: false });
c.muted = true;
c.hasAudio = true;
}
// MIGRACIÓN 29/10: clips viejos con audio integrado pasan a audio vinculado
for (const c of rc) {
if ((c.bytes ?? 0) > SKIP_HEAVY_BYTES) continue; // pesados: ya migrados arriba
if (c.hasAudio === false) continue;
if (ra.some((t) => t.sourceVideoId === c.id)) continue;
const dec = await extractAudioFromVideo(c.url);
if (!dec) continue;
const trackId = uid();
audioDataMap.set(trackId, { channelData: dec.channelData, sampleRate: dec.sampleRate });
ra.push({ id: trackId, assetId: c.assetId, name: `Audio de ${c.name}`, url: c.url, duration: c.duration, offset: 0, start: 0, volume: 1, fadeIn: 0, fadeOut: 0, muted: false, peaks: getPeaksForSegment(trackId, 0, c.duration), sourceVideoId: c.id, released: false });
c.muted = true;
}

        const rt: TextOverlay[] = proj.textOverlays || [];
// Migración: los subtítulos de rondas anteriores (outline=true) pasan a la pista SUB
rt.forEach((t) => { if (t.kind === undefined && t.outline === true) t.kind = 'subtitulo'; });
        // Migración compatible: se conservan las filas numéricas que ya existían y se
        // convierten en identificadores estables para poder agregar/reordenar pistas.
        const storedLanes = (proj as StoredProject & { timelineLanes?: TimelineLane[] }).timelineLanes;
        let restoredLanes: TimelineLane[] = storedLanes?.length ? storedLanes.map((l) => ({ ...l, muted: !!l.muted })) : [];
        const ensureLane = (kind: TimelineLaneKind, index: number) => {
          const id = `${kind}-${index + 1}`;
          let lane = restoredLanes.find((l) => l.id === id);
          if (!lane) {
            const prefix = kind === 'subtitle' ? 'SUB' : kind === 'text' ? 'T' : kind === 'audio' ? 'A' : kind === 'image' ? 'I' : 'V';
            lane = { id, kind, name: `${prefix}${kind === 'video' ? index + 2 : index + 1}`, muted: false };
            restoredLanes.push(lane);
          }
          return lane.id;
        };
        if (!storedLanes?.length) {
          ensureLane('subtitle', 0); ensureLane('text', 0);
          for (let i = 0; i < Math.max(1, ri.reduce((m, x) => Math.max(m, (x.lane ?? 0) + 1), 1)); i++) ensureLane('image', i);
          for (let i = 0; i < Math.max(1, rv.reduce((m, x) => Math.max(m, (x.lane ?? 0) + 1), 1)); i++) ensureLane('video', i);
          // Los proyectos anteriores dibujaban cada audio en su propia fila.
          for (let i = 0; i < Math.max(1, ra.length); i++) ensureLane('audio', i);
        }
        ri.forEach((img) => { if (!img.laneId) img.laneId = ensureLane('image', img.lane ?? 0); });
        rv.forEach((vo) => { if (!vo.laneId) vo.laneId = ensureLane('video', vo.lane ?? 0); });
        rt.forEach((txt) => { const kind: TimelineLaneKind = txt.kind === 'subtitulo' ? 'subtitle' : 'text'; if (!txt.laneId) txt.laneId = ensureLane(kind, 0); });
        ra.forEach((aud, i) => { if (!aud.laneId) aud.laneId = ensureLane('audio', storedLanes?.length ? 0 : i); });
        if (cancelled) return;
        if (rc.length || ri.length || rt.length || ra.length || rv.length || missing || restoredLanes.length) {
          applyingRef.current = true;
          setClips(rc); setImageOverlays(ri); setTextOverlays(rt); setAudioTracks(ra); setVideoOverlays(rv); setTimelineLanes(restoredLanes);
          setActiveLaneIds({ audio: restoredLanes.find((l) => l.kind === 'audio')?.id || 'audio-1', image: restoredLanes.find((l) => l.kind === 'image')?.id || 'image-1', video: restoredLanes.find((l) => l.kind === 'video')?.id || 'video-1', text: restoredLanes.find((l) => l.kind === 'text')?.id || 'text-1', subtitle: restoredLanes.find((l) => l.kind === 'subtitle')?.id || 'subtitle-1' });
          // La posición de los overlays ya está guardada en las coordenadas
          // del formato del proyecto. Sincronizamos la referencia ANTES de
          // restaurar settings para que el efecto de cambio de aspecto no vuelva
          // a escalar subtítulos/textos al montar (podían quedar fuera del lienzo).
          if (proj.settings?.ratio && RATIO_PRESETS[proj.settings.ratio as AspectRatio]) {
            prevRatioRef.current = proj.settings.ratio as AspectRatio;
          }
          if (proj.settings) setExportSettings((s) => ({ ...s, ...proj.settings }));
          setTimeout(() => { applyingRef.current = false; }, 80);
          showToast(missing ? `📂 Proyecto restaurado (${missing} elemento(s) sin archivo local)` : '📂 Proyecto restaurado desde tu navegador', 'info');
        }
      } catch (e) { console.error('[Autosave] Error restaurando:', e); }
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ===== HISTORIA (UNDO/REDO) =====
  const snapshotOf = (c: Clip[], i: ImageOverlay[], t: TextOverlay[], a: AudioTrack[], v: VideoOverlay[], lanes: TimelineLane[]) => JSON.stringify([c, i, t, a, v, lanes]);
  useEffect(() => {
    if (applyingRef.current) return;
    const snap = snapshotOf(clips, imageOverlays, textOverlays, audioTracks, videoOverlays, timelineLanes);
    if (snap === lastSnapshotRef.current) return;
    const timer = setTimeout(() => {
      if (applyingRef.current) return;
      if (lastSnapshotRef.current === '') { lastSnapshotRef.current = snap; return; }
      historyPast.current.push(lastSnapshotRef.current);
      if (historyPast.current.length > HISTORY_LIMIT) historyPast.current.shift();
      historyFuture.current = [];
      lastSnapshotRef.current = snap;
      setHistVersion((v) => v + 1);
    }, 400);
    return () => clearTimeout(timer);
  }, [clips, imageOverlays, textOverlays, audioTracks, videoOverlays, timelineLanes]);

  const applySnapshot = useCallback((s: string) => {
    applyingRef.current = true;
    const [c, i, t, a, v, lanes] = JSON.parse(s);
    setClips(c); setImageOverlays(i); setTextOverlays(t); setAudioTracks(a); setVideoOverlays(v || []); if (lanes) { setTimelineLanes(lanes); setActiveLaneIds({ audio: lanes.find((l: TimelineLane) => l.kind === 'audio')?.id || 'audio-1', image: lanes.find((l: TimelineLane) => l.kind === 'image')?.id || 'image-1', video: lanes.find((l: TimelineLane) => l.kind === 'video')?.id || 'video-1', text: lanes.find((l: TimelineLane) => l.kind === 'text')?.id || 'text-1', subtitle: lanes.find((l: TimelineLane) => l.kind === 'subtitle')?.id || 'subtitle-1' }); }
    lastSnapshotRef.current = s;
    setHistVersion((v) => v + 1);
    setTimeout(() => { applyingRef.current = false; }, 80);
  }, []);
  const undo = useCallback(() => {
    const prev = historyPast.current.pop();
    if (!prev) return;
    historyFuture.current.push(lastSnapshotRef.current);
    applySnapshot(prev);
  }, [applySnapshot]);
  const redo = useCallback(() => {
    const next = historyFuture.current.pop();
    if (!next) return;
    historyPast.current.push(lastSnapshotRef.current);
    applySnapshot(next);
  }, [applySnapshot]);

  // ===== AUTOGUARDADO =====
  useEffect(() => {
    const t = setTimeout(() => {
      if (applyingRef.current) return;
      const proj = { version: 1, savedAt: Date.now(), settings: exportSettings, clips, imageOverlays, textOverlays, audioTracks, videoOverlays, timelineLanes } as StoredProject;
      saveProject(proj).catch((e) => console.error('[Autosave] Error guardando:', e));
    }, 1200);
    return () => clearTimeout(t);
  }, [clips, imageOverlays, textOverlays, audioTracks, videoOverlays, timelineLanes, exportSettings]);

  // ===== MODO PREVIEW DE TRANSICIONES: huella digital de la pista de video =====
  const fp = clips.map((c) => `${c.id}:${c.trimStart.toFixed(3)}:${c.trimEnd.toFixed(3)}:${c.speed}`).join('|');
  const fpRef = useRef(fp);
  useEffect(() => {
    if (fpRef.current === fp) return;
    fpRef.current = fp;
    if (previewTransitionsRef.current) {
      setPreviewTransitions(false);
      showToast('🔴 Previsualización desactivada: modificaste la pista de video', 'info');
    }
  }, [fp]);

  // ===== PROXY RENDER: snippets reales de transición con FFmpeg =====
  function transitionCacheKey(i: number): string | null {
    const list = clipsRef.current;
    if (i < 0 || i >= list.length - 1) return null;
    const a = list[i]; const b = list[i + 1];
    const tr = a.transition;
    if (!tr || tr.type === 'none') return null;
    const type = XFADE_VALID.has(tr.type) ? tr.type : 'fade';
    const d = clamp(tr.duration, 0, Math.min(effLen(a), effLen(b)));
    if (d <= 0) return null;
    const pw = Math.max(2, Math.round((REF_WIDTH * (PREVIEW_PROXY_HEIGHT / REF_HEIGHT)) / 2) * 2);
    return [a.id, a.trimStart.toFixed(2), a.trimEnd.toFixed(2), a.speed, a.rotate, a.cropX.toFixed(2), a.cropY.toFixed(2), a.fadeOut.toFixed(1), a.filter || 'none', a.adjust ? JSON.stringify(a.adjust) : '-',
b.id, b.trimStart.toFixed(2), b.trimEnd.toFixed(2), b.speed, b.rotate, b.cropX.toFixed(2), b.cropY.toFixed(2), b.fadeIn.toFixed(1), b.filter || 'none', b.adjust ? JSON.stringify(b.adjust) : '-',
type, d.toFixed(2), pw, PREVIEW_PROXY_HEIGHT, exportSettings.fit, a.muted ? 1 : 0, a.hasAudio === false ? 1 : 0, b.muted ? 1 : 0, b.hasAudio === false ? 1 : 0].join('|');
  
}

  async function getPreviewFF() {
    if (previewFFRef.current) return previewFFRef.current;
    const { FFmpeg } = await loadFFmpegLib();
    const ff = new FFmpeg();
    const coreURL = await toBlobURL('/ffmpeg-core.js', 'text/javascript');
    const wasmURL = await toBlobURL('/ffmpeg-core.wasm', 'application/wasm');
        await ff.load({ coreURL, wasmURL });
        ff.on('progress', ({ time }: any) => {
      const ctx = previewProgCtxRef.current;
      if (!ctx.active) return;
      const secs = (Number(time) || 0) / 1_000_000;
      // Anti-eventos-viejos: un progress del exec ANTERIOR que llegue tarde al
      // re-armar el contexto diría "ya terminé" (100% fantasma). El tiempo de salida
      // jamás puede superar al tiempo de pared del exec actual + un slack generoso.
      const elapsed = (performance.now() - ctx.startedAt) / 1000;
      if (secs > elapsed + Math.max(0.4, ctx.d * 0.5)) return;
      snippetProgressRef.current = clamp(secs / Math.max(ctx.d, 0.1), 0, 1);
      progressSeenRef.current = true;
    });
ff.on('log', ({ message }: any) => { previewLogs.push(String(message)); if (previewLogs.length > 300) previewLogs.shift(); console.log('[FFmpeg Preview]', message); });
    previewFFRef.current = ff;
    return ff;
  }

// Recupera el Blob original del clip sin volver a descargar su blob: URL.
// Prioridad: caché en memoria → almacenamiento local del proyecto → URL como último recurso.
// Esto evita duplicar videos grandes en RAM y también repara URLs blob vencidas.
async function getClipSourceBlob(clip: Clip): Promise<Blob> {
  const cached = clipBlobMap.get(clip.id);
  if (cached) return cached;

  if (clip.assetId) {
    try {
      const stored = await getAsset(clip.assetId);
      if (stored) {
        clipBlobMap.set(clip.id, stored);
        // La URL anterior puede haber expirado aunque conserve el prefijo blob:.
        // Regenerarla desde el asset local deja el clip utilizable también en el preview.
        clip.url = URL.createObjectURL(stored);
        return stored;
      }
    } catch (e) {
      console.warn('[ClipBlob] No se pudo recuperar el asset local:', clip.name, e);
    }
  }

  // No hacemos fetch(clip.url) cuando es una URL blob:. Puede haber quedado
  // revocada y, además, volver a leerla duplica en RAM un archivo de varios GB.
  // El Blob debe venir de la caché original o del almacenamiento local (IndexedDB).
  throw new Error(
    `No está disponible el archivo original de «${clip.name}» (clip ${clip.id}, asset ${clip.assetId || 'sin asset'}). ` +
    'La vista previa no puede recuperarlo desde una URL temporal; volvé a seleccionar el archivo si el proyecto no lo guardó localmente.'
  );
}

// Analiza audio AAC en ventanas pequeñas usando byte-ranges. Nunca decodifica
// el video completo ni mantiene todo el audio de un archivo de varios GB en RAM.
async function buildHeavyWaveform(assetId: string, blob: Blob, duration: number, alreadyQueued = false) {
  if (!assetId || heavyWaveformCache.has(assetId) || (heavyWaveformJobs.has(assetId) && !alreadyQueued)) return;
    heavyWaveformJobs.add(assetId);
  const peaks = Array(Math.max(1, Math.ceil(duration * HEAVY_PEAKS_PER_SEC))).fill(0);
  heavyWaveformCache.set(assetId, peaks.slice());
  setWaveformRevision((v) => v + 1);
  let waveformContext: AudioContext | null = null;
  try {
    const AudioContextCtor = window.AudioContext || (window as any).webkitAudioContext;
    waveformContext = new AudioContextCtor();
    const windowSeconds = 30;
    for (let t0 = 0; t0 < duration; t0 += windowSeconds) {
      const t1 = Math.min(duration, t0 + windowSeconds);
      const segment = await extractAudioSegment(blob, t0, t1, () => {});
      if (!segment) {
        if (t0 === 0) showToast('⚠️ No se pudo generar la forma de onda: el extractor visual necesita audio AAC compatible.', 'warn', 8000);
        break;
      }
      const mp4Bytes = segment.mp4.slice().buffer as ArrayBuffer;
      const decoded = await decodeAudioBlob(new Blob([mp4Bytes], { type: 'audio/mp4' }), waveformContext || undefined);
      if (!decoded || !decoded.channelData.length) {
        if (t0 === 0) showToast('⚠️ El navegador no pudo decodificar el fragmento de audio para dibujar la onda.', 'warn', 8000);
        break;
      }
            const data = decoded.channelData;
      const sr = decoded.sampleRate || 44100;
      // Pico máximo real por columna temporal (64 columnas/segundo): resolución
      // suficiente para cualquier zoom sin morir de memoria. (t0 = inicio de la
      // ventana: el segmento decodificado ya viene rebasado a cero.)
      for (let i = 0; i < data.length; i++) {
        const sourceTime = t0 + i / sr;
        if (sourceTime < 0 || sourceTime >= duration) continue;
        const bin = Math.min(peaks.length - 1, Math.floor(sourceTime * HEAVY_PEAKS_PER_SEC));
        const value = Math.abs(data[i] || 0);
        if (value > peaks[bin]) peaks[bin] = value;
      }
      heavyWaveformCache.set(assetId, peaks.slice());
      setWaveformRevision((v) => v + 1);
      // Ceder el hilo entre ventanas para no perjudicar playback ni edición.
      await new Promise<void>((resolve) => setTimeout(resolve, 0));
    }
  } catch (error) {
    console.warn('[Waveform] No se pudo completar la forma de onda:', error);
  } finally {
    if (waveformContext && waveformContext.state !== 'closed') {
      try { await waveformContext.close(); } catch {}
    }
    heavyWaveformJobs.delete(assetId);
    heavyWaveformCache.set(assetId, peaks.slice());
    setWaveformRevision((v) => v + 1);
  }
}

// Se activa tanto al importar como al restaurar proyectos antiguos. El assetId
// permite compartir el análisis entre los dos lados de un clip dividido.
useEffect(() => {
  for (const track of audioTracks) {
    if (!track.sourceVideoId || track.released) continue;
    const clip = clips.find((item) => item.id === track.sourceVideoId);
    if (!clip || (clip.bytes ?? 0) <= SKIP_HEAVY_BYTES || !clip.assetId) continue;
    if (heavyWaveformCache.has(clip.assetId) || heavyWaveformJobs.has(clip.assetId)) continue;
    heavyWaveformJobs.add(clip.assetId);
    getClipSourceBlob(clip).then((blob) => buildHeavyWaveform(clip.assetId, blob, clip.duration, true)).catch((error) => {
      heavyWaveformJobs.delete(clip.assetId);
      console.warn('[Waveform] No se pudo recuperar el archivo para analizarlo:', error);
    });
  }
}, [clips, audioTracks]);

// ===== FASE 6 · PASO 2: entrada de FFmpeg por byte-ranges para clips pesados =====
// Escalera de caminos: (1) clips chicos → archivo entero en MEMFS;
// (2) clips grandes → byte-ranges Annex-B (RAM = solo la ventana);
// (3) si byte-ranges falla y el clip aún entra en la zona segura de MEMFS
//     (≤1.5GB), fallback a archivo entero; (4) si no, skip honesto con razón.
async function segmentInputFor(clip: Clip, t0: number, t1: number, ff: any, base: string): Promise<{ mode: 'mp4' | 'h264'; fps: number; lead: number } | null> {
let srcBlob: Blob;
try { srcBlob = await getClipSourceBlob(clip); } catch (e) { lastSegmentReason = e instanceof Error ? e.message : 'no se pudo recuperar el archivo local'; return null; }
const bytes = clip.bytes ?? srcBlob.size;
// (1) Clips chicos: camino clásico de archivo entero
if (bytes <= EXTRACT_THRESHOLD) {
await ff.writeFile(`${base}.mp4`, new Uint8Array(await srcBlob.arrayBuffer()));
return { mode: 'mp4', fps: 30, lead: 0 };
}
// (2) Clips grandes: byte-ranges (el archivo entero jamás entra a RAM)
let reason = '';
const seg = await extractSegment(srcBlob, t0, t1, (s) => { console.log('[Segment]', s); if (s.startsWith('⚠️')) reason = s; });
if (seg) {
await ff.writeFile(`${base}.h264`, seg.annexB);
return { mode: 'h264', fps: Math.max(seg.fps || 30, 1), lead: seg.firstTs };
}
// (3) Fallback: si el clip entra en la zona segura de MEMFS, archivo entero
if (bytes <= SAFE_PROC_BYTES) {
console.warn('[Segment] byte-ranges falló; fallback a archivo entero para', clip.name);
await ff.writeFile(`${base}.mp4`, new Uint8Array(await srcBlob.arrayBuffer()));
return { mode: 'mp4', fps: 30, lead: 0 };
}
// (4) Skip honesto con razón visible
lastSegmentReason = reason || 'razón desconocida (revisá consola [Segment])';
return null;
}

  async function renderTransitionSnippet(i: number, key: string) {
const list = clipsRef.current;
const a = list[i]; const b = list[i + 1];

    const tr = a.transition!;
    const type = XFADE_VALID.has(tr.type) ? tr.type : 'fade';
    const d = clamp(tr.duration, 0, Math.min(effLen(a), effLen(b)));
    const pw = Math.max(2, Math.round((REF_WIDTH * (PREVIEW_PROXY_HEIGHT / REF_HEIGHT)) / 2) * 2);
    const ph = PREVIEW_PROXY_HEIGHT;
        const ff = await getPreviewFF();
                snippetProgressRef.current = 0;
    progressSeenRef.current = false;
    previewProgCtxRef.current = { d, active: false, startedAt: 0 };
    const fitFor = (c: Clip) => exportSettings.fit === 'recortar'
      ? `scale=${pw}:${ph}:force_original_aspect_ratio=increase,crop=${pw}:${ph}:(iw-${pw})*${c.cropX}:(ih-${ph})*${c.cropY}`
      : `scale=${pw}:${ph}:force_original_aspect_ratio=decrease,pad=${pw}:${ph}:(ow-iw)/2:(oh-ih)/2`;
    const rotFor = (c: Clip) => c.rotate === 90 ? 'transpose=1,' : c.rotate === 180 ? 'hflip,vflip,' : c.rotate === 270 ? 'transpose=2,' : '';
    const aStart = Math.max(a.trimEnd - d * a.speed, a.trimStart);
    const bEnd = Math.min(b.trimStart + d * b.speed, b.trimEnd);
    const aFadeOut = a.fadeOut > 0 ? `,fade=t=out:st=${Math.max(d - a.fadeOut, 0)}:d=${Math.min(a.fadeOut, d)}` : '';
    const bFadeIn = b.fadeIn > 0 ? `,fade=t=in:st=0:d=${Math.min(b.fadeIn, d)}` : '';
    const fA = specToFF(effSpec(a));
const fB = specToFF(effSpec(b));
// El audio de la ventana lo llevan las PISTAS VINCULADAS con su crossfade
// triangular (paridad con el export). El snippet vuelve a ser video puro:
// wasm más liviano en móvil (decisión de la fundadora, 29/10).
const audioChain = '';
// PASO 2: cada entrada se resuelve por byte-ranges (pesado) o archivo entero (liviano)
const segA = await segmentInputFor(a, aStart, a.trimEnd, ff, 'pa');
if (!segA) { showToast(`⚠️ "${a.name}": ${lastSegmentReason || 'no se pudo segmentar'} · preview real salteado.`, 'warn', 7000); throw new Error('SKIP: segmentación A falló'); }
const segB = await segmentInputFor(b, b.trimStart, bEnd, ff, 'pb');
if (!segB) { showToast(`⚠️ "${b.name}": ${lastSegmentReason || 'no se pudo segmentar'} · preview real salteado.`, 'warn', 7000); throw new Error('SKIP: segmentación B falló'); }
// En modo h264 el stream arranca en firstTs (keyframe previo): corremos el trim
// para que la ventana pedida quede alineada al timeline del segmento.
const aT0 = segA.mode === 'h264' ? Math.max(aStart - segA.lead, 0) : aStart;
const aT1 = segA.mode === 'h264' ? Math.max(a.trimEnd - segA.lead, aT0 + 0.04) : a.trimEnd;
const bT0 = segB.mode === 'h264' ? Math.max(b.trimStart - segB.lead, 0) : b.trimStart;
const bT1 = segB.mode === 'h264' ? Math.max(bEnd - segB.lead, bT0 + 0.04) : bEnd;
const filterComplex =
`[0:v]trim=${aT0}:${aT1},setpts=(PTS-STARTPTS)/${a.speed},${rotFor(a)}fps=30,${fitFor(a)}${fA ? ',' + fA : ''}${aFadeOut}[pa];` +
`[1:v]trim=${bT0}:${bT1},setpts=(PTS-STARTPTS)/${b.speed},${rotFor(b)}fps=30,${fitFor(b)}${fB ? ',' + fB : ''}${bFadeIn}[pb];` +
audioChain +
`[pa]format=yuv420p[pan];[pb]format=yuv420p[pbn];[pan][pbn]xfade=transition=${type}:duration=${d}:offset=0[finalv]`;
const inputs: string[] = [];
inputs.push(...(segA.mode === 'mp4' ? ['-i', 'pa.mp4'] : ['-f', 'h264', '-framerate', segA.fps.toFixed(3), '-i', 'pa.h264']));
inputs.push(...(segB.mode === 'mp4' ? ['-i', 'pb.mp4'] : ['-f', 'h264', '-framerate', segB.fps.toFixed(3), '-i', 'pb.h264']));
const outName = `prev_${Date.now()}.mp4`;
previewProgCtxRef.current = { d, active: true, startedAt: performance.now() };
try {
const code = await ff.exec([...inputs, '-filter_complex', filterComplex, '-map', '[finalv]', '-an', '-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '30', '-pix_fmt', 'yuv420p', '-r', '30', '-f', 'mp4', '-movflags', '+faststart', '-y', outName]);
      if (code !== 0) throw new Error(`xfade preview terminó con código ${code} · ${previewLogs.slice(-4).join(' | ')}`);
const data = await ff.readFile(outName);
if (!data || data.length === 0) throw new Error(`Snippet vacío (el render no produjo archivo) · ${previewLogs.slice(-4).join(' | ')}`);
      {
const cache = previewCacheRef.current;
const snippetUrl = URL.createObjectURL(new Blob([data], { type: 'video/mp4' }));
if (cache.has(key)) URL.revokeObjectURL(cache.get(key)!);
cache.set(key, snippetUrl);
while (cache.size > 24) {
const oldest = cache.keys().next().value as string;
URL.revokeObjectURL(cache.get(oldest)!);
cache.delete(oldest);
}
}
      setPreviewCacheVersion((v) => v + 1);
    } finally {
      previewProgCtxRef.current.active = false;
      snippetProgressRef.current = 0;
      progressSeenRef.current = false;
      // Limpieza del FS SIN await: ningún yield entre el fin del exec y el apagado
      // del contexto → la barra no puede publicar un 100% fantasma en el handoff.
      for (const f of ['pa.mp4', 'pb.mp4', 'pa.h264', 'pb.h264', outName]) { Promise.resolve(ff.deleteFile(f)).catch(() => {}); }
    }
  }
    function enqueueTransitionRenders() {
    const list = clipsRef.current;
    let pushed = 0;
    for (let i = 0; i < list.length - 1; i++) {
      const key = transitionCacheKey(i);
      if (!key || previewCacheRef.current.has(key) || previewQueueRef.current.includes(i) || previewInFlightRef.current === i) continue;
      previewQueueRef.current.push(i);
      pushed += 1;
    }
    if (pushed > 0) {
      totalRef.current += pushed;
      setPreviewRenderStatus({ rendering: true, done: doneRef.current, total: totalRef.current });
    }
    if (previewQueueRef.current.length && !previewQueueRunningRef.current) void processPreviewQueue();
  }
    async function processPreviewQueue() {
    const runId = ++previewRunIdRef.current;
    previewQueueRunningRef.current = true;
    setPreviewRenderStatus({ rendering: true, done: doneRef.current, total: totalRef.current });
    let renderedThisRun = 0;
    let lastIdx: number | null = null;
    try {
      while (previewQueueRef.current.length > 0) {
        if (runId !== previewRunIdRef.current) return; // cancelado: mutis, sin tocar la UI
        if (!previewTransitionsRef.current) break;     // modo apagado: la cola queda intacta
        const i = previewQueueRef.current.shift()!;
        const key = transitionCacheKey(i);
        if (!key || previewCacheRef.current.has(key)) continue;
                lastIdx = i;
        previewInFlightRef.current = i;
        snippetProgressRef.current = 0;
        progressSeenRef.current = false;
        showToast(`🎬 Renderizando transición ${doneRef.current + 1}/${totalRef.current}...`, 'info', 2200);
        await renderTransitionSnippet(i, key);
        previewInFlightRef.current = null;
        if (runId !== previewRunIdRef.current) return; // se canceló durante el render
        doneRef.current += 1;
        renderedThisRun += 1;
        setPreviewRenderStatus({ rendering: previewQueueRef.current.length > 0, done: doneRef.current, total: totalRef.current });
      }
      if (renderedThisRun > 0 && previewTransitionsRef.current && runId === previewRunIdRef.current) {
        showToast('✨ Transiciones reales listas en el preview', 'info');
      }
} catch (e: any) {
previewInFlightRef.current = null;
if (runId === previewRunIdRef.current) {
console.error('[PreviewTransitions] Error renderizando snippet:', e);
if (!String(e?.message || '').startsWith('SKIP:')) showToast('⚠️ No se pudo renderizar una transición real; seguimos con corte limpio', 'warn');
}
    } finally {
      // SIEMPRE liberamos el flag y relanzamos si quedó cola, aunque este run haya
      // muerto por cancel: ningún fantasma se lleva más las llaves de la cola. 👻🔑
      if (lastIdx !== null && previewInFlightRef.current === lastIdx) previewInFlightRef.current = null;
      previewQueueRunningRef.current = false;
      if (runId === previewRunIdRef.current) {
        setPreviewRenderStatus((s) => ({ ...s, rendering: false }));
      }
      if (previewQueueRef.current.length && previewTransitionsRef.current) void processPreviewQueue();
    }
  }
  const transSig = clips.map((c, i) => `${i}:${c.transition?.type ?? 'none'}:${(c.transition?.duration ?? 0).toFixed(2)}:${c.trimStart.toFixed(2)}:${c.trimEnd.toFixed(2)}:${c.speed}:${c.rotate}:${c.filter ?? 'none'}`).join('|') + `::${exportSettings.fit}::${exportSettings.ratio}`;
  useEffect(() => {
    if (!previewTransitions) return;
    const t = setTimeout(() => { enqueueTransitionRenders(); }, 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [transSig, previewTransitions]);
  // Watchdog: si alguna vez queda cola huérfana con el modo activo, la relanzamos al toque
  useEffect(() => {
    if (previewTransitions && previewQueueRef.current.length && !previewQueueRunningRef.current) void processPreviewQueue();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [previewTransitions, previewCacheVersion]);

  // Ticker: mientras haya render activo, la barra relee el progreso 4 veces por segundo
  useEffect(() => {
    if (!previewRenderStatus.rendering) return;
    const id = window.setInterval(() => { setProgressTick((t) => t + 1); }, 250);
    return () => window.clearInterval(id);
  }, [previewRenderStatus.rendering]);

  function notifyTransitionApplied() {
    if (previewTransitionsRef.current) showToast('✨ Transición aplicada — renderizando preview…', 'info', 2600);
    else showToast('✨ Transición aplicada — presioná "Previsualizar transiciones" para verla', 'info', 4200);
  }

  function applyPickedTransition(clipIndex: number, type: TransitionType, duration: number) {
    const actual = clips[clipIndex]?.transition;
    const cambioReal = actual?.type !== type || (type !== 'none' && (actual?.duration || 0.5) !== duration);
    setClips((prev) => prev.map((c, i) => (i === clipIndex ? { ...c, transition: { type, duration: type === 'none' ? 0 : duration } } : c)));
    setTransitionPicker(null);
    if (cambioReal) notifyTransitionApplied();
  }

        function cancelPreviewRenders() {
    previewRunIdRef.current += 1; // invalida el run en vuelo
    if (previewFFRef.current) { try { previewFFRef.current.terminate(); } catch (e) {} previewFFRef.current = null; }
    previewQueueRef.current = [];
    previewQueueRunningRef.current = false;
    doneRef.current = 0;
    totalRef.current = 0;
    setPreviewRenderStatus({ rendering: false, done: 0, total: 0 });
    snippetProgressRef.current = 0;
    progressSeenRef.current = false;
    setPreviewTransitions(false);
    showToast('⊘ Render de transiciones cancelado', 'info');
  }
  function togglePreviewTransitions() {
    if (clips.length < 2) { showToast('⚠️ Agregá al menos 2 clips para previsualizar transiciones', 'warn'); return; }
    if (previewTransitions && previewRenderStatus.rendering) { showToast('⏳ Render en curso: mirá la barra de progreso sobre el preview (✕ para cancelar)', 'info', 3000); return; }
    const next = !previewTransitions;
    setPreviewTransitions(next);
    if (next) {
      const hay = clips.some((c, i) => i < clips.length - 1 && c.transition && c.transition.type !== 'none');
      showToast(hay ? '🟢 Previsualización activada: las transiciones se ven en el preview' : '🟢 Modo activado, pero no hay transiciones configuradas todavía (usá el botón ✨ entre clips)', 'info', 5000);
      doneRef.current = 0;
      totalRef.current = previewQueueRef.current.length;
      if (hay) enqueueTransitionRenders();
    }
  }
const syncLayerRef = useRef<(t: number) => void>(() => {});
 function syncTransitionLayer(t: number) {
const layer = transitionLayerRef.current;
const sec = transitionVideoRef.current;
if (!layer || !sec) return;
const list = clipsRef.current;
const starts = videoStartsRef.current;
const mainVideo = videoRef.current;
const { index } = locateVideo(t, list, starts);
const dCur = index >= 0 ? dAfter(index) : 0;
const winStart = index >= 0 && index < list.length - 1 ? starts[index + 1] : 0;
const dPrev = index >= 0 ? dAfter(index - 1) : 0;
const winEndPrev = index >= 0 ? starts[index] + dPrev : 0;
const on = previewTransitionsRef.current;
const inBlend = on && dCur > 0 && t >= winStart && t < winStart + dCur;
const inHandoff = on && dPrev > 0 && !inBlend && t >= winEndPrev && t < winEndPrev + 0.6;
const inArmed = on && dCur > 0 && !inBlend && t >= winStart - 0.6 && t < winStart;
// ===== IDLE: capa apagada y memoria del handoff limpia =====
if (!inBlend && !inHandoff && !inArmed) {
layer.style.display = 'none';
if (!sec.paused) sec.pause();
if (mainVideo) mainVideo.volume = 1;
if (handoffClipRef.current) { handoffClipRef.current = ''; handoffReadyRef.current = false; }
return;
}
// ===== ARMED: el snippet se carga ANTES de que abra la ventana =====
if (inArmed) {
const key = transitionCacheKey(index);
const url = key ? previewCacheRef.current.get(key) : undefined;
if (url && sec.dataset.snippetUrl !== url) { sec.dataset.snippetUrl = url; sec.src = url; }
if (!sec.paused) sec.pause();
if (sec.readyState >= 1 && Math.abs(sec.currentTime) > 0.05) sec.currentTime = 0;
layer.style.display = 'none';
handoffClipRef.current = '';
handoffReadyRef.current = false;
if (mainVideo && !list[index].muted) mainVideo.volume = 1;
return;
}
// ===== BLEND: el snippet manda en pantalla; B se prepara debajo =====
if (inBlend) {
const d = dCur;
const p = clamp((t - winStart) / d, 0, 1);
const key = transitionCacheKey(index);
const url = key ? previewCacheRef.current.get(key) : undefined;
if (!url) { layer.style.display = 'none'; if (!sec.paused) sec.pause(); return; }
if (sec.dataset.snippetUrl !== url) { sec.dataset.snippetUrl = url; sec.src = url; }
if (mainVideo && mainVideo.dataset.clipId === list[index].id && !list[index].muted) mainVideo.volume = clamp(1 - p, 0, 1);
const target = clamp(t - winStart, 0, d);
if (snippetReadyForRef.current === url) {
if (playingRef.current) {
if (Math.abs(sec.currentTime - target) > 0.05) sec.currentTime = target;
if (sec.paused) sec.play().catch(() => {});
} else {
if (!sec.paused) sec.pause();
if (Math.abs(sec.currentTime - target) > 0.02) sec.currentTime = target;
}
layer.style.display = 'block';
layer.style.opacity = '1'; layer.style.clipPath = 'none'; layer.style.transform = 'none'; layer.style.filter = 'none';
layer.style.maskImage = 'none'; (layer.style as any).webkitMaskImage = 'none';
} else {
layer.style.display = 'none';
if (!sec.paused) sec.pause();
}
const nextClip = list[index + 1];
if (nextClip && mainVideo && p >= 0.35) {
const handoffFileTime = Math.min(nextClip.trimStart + d * nextClip.speed, nextClip.trimEnd);
if (mainVideo.dataset.clipId !== nextClip.id) {
bindVideoToClip(nextClip);
mainVideo.muted = true;
mainVideo.pause();
mainVideo.currentTime = handoffFileTime;
handoffClipRef.current = nextClip.id;
handoffReadyRef.current = false;
} else if (!handoffReadyRef.current && !mainVideo.paused) {
mainVideo.pause();
mainVideo.currentTime = handoffFileTime;
handoffClipRef.current = nextClip.id;
}
}
return;
}
// ===== HANDOFF: la tapa solo se levanta cuando el decoder de B lo jura =====
const bClip = list[index];
const preparing = handoffClipRef.current === bClip.id && !handoffReadyRef.current;
if (preparing && t < winEndPrev + 0.6) {
if (!sec.paused) sec.pause();
if (sec.readyState >= 2 && Math.abs(sec.currentTime - dPrev) > 0.05) sec.currentTime = dPrev;
layer.style.display = 'block';
layer.style.opacity = '1';
return;
}
layer.style.display = 'none';
if (!sec.paused) sec.pause();
if (mainVideo && mainVideo.dataset.clipId === bClip.id) {
mainVideo.muted = bClip.muted;
mainVideo.volume = bClip.muted ? 0 : clamp((bClip.volume ?? 1) * mainLaneVolume, 0, 1);
if (playingRef.current && mainVideo.paused && !mainVideo.seeking) mainVideo.play().catch(() => {});
}
handoffClipRef.current = '';
handoffReadyRef.current = false;
}
syncLayerRef.current = syncTransitionLayer;
  useEffect(() => { syncTransitionLayer(playhead); }, [playhead, previewTransitions, clips, playing, previewCacheVersion]);
// EVENTOS = VERDAD: el snippet avisa cuando tiene frame, y el video principal
// avisa (seeked/loadeddata) cuando el frame del handoff está realmente pintado.
// La máquina de estados se re-evalúa en ese instante, no por polling a ciegas.
useEffect(() => {
const sec = transitionVideoRef.current;
const v = videoRef.current;
if (!sec || !v) return;
const onSecReady = () => {
if (sec.readyState >= 2 && sec.dataset.snippetUrl) snippetReadyForRef.current = sec.dataset.snippetUrl;
syncLayerRef.current(playheadRef.current);
};
const onMainReady = () => {
if (handoffClipRef.current && v.dataset.clipId === handoffClipRef.current && v.readyState >= 2) {
handoffReadyRef.current = true;
syncLayerRef.current(playheadRef.current);
}
};
sec.addEventListener('loadeddata', onSecReady);
sec.addEventListener('canplay', onSecReady);
sec.addEventListener('seeked', onSecReady);
v.addEventListener('seeked', onMainReady);
v.addEventListener('loadeddata', onMainReady);
return () => {
sec.removeEventListener('loadeddata', onSecReady);
sec.removeEventListener('canplay', onSecReady);
sec.removeEventListener('seeked', onSecReady);
v.removeEventListener('seeked', onMainReady);
v.removeEventListener('loadeddata', onMainReady);
};
}, [stage]);
  useEffect(() => () => {
    previewQueueRef.current = [];
    if (previewFFRef.current) { try { previewFFRef.current.terminate(); } catch (e) {} previewFFRef.current = null; }
        previewCacheRef.current.forEach((url) => URL.revokeObjectURL(url));
    previewCacheRef.current.clear();
    proxyUrlMap.forEach((url) => URL.revokeObjectURL(url));
    proxyUrlMap.clear();
  }, []);

  const { index: activeIndex, localProj: activeLocalProj, localFile: activeLocalFile } = locateVideo(playhead, clips, videoStarts);
  const activeClip = activeIndex >= 0 ? clips[activeIndex] : null;
const activeUsesProxy = activeClip ? previewSrc(activeClip) !== activeClip.url : false;
const pastVideoEnd = clips.length > 0 && playhead >= videoTotal - 0.0005;
    const pendingWork = previewQueueRef.current.length + (previewInFlightRef.current !== null ? 1 : 0);
  const totalNow = Math.max(totalRef.current, doneRef.current + pendingWork);
  const previewPercent = totalNow > 0 ? Math.min(100, Math.round(((doneRef.current + clamp(snippetProgressRef.current, 0, 1)) / totalNow) * 100)) : 0;
  const previewPreparing = previewRenderStatus.rendering && !progressSeenRef.current;
  const selectedClip = clips.find((c) => c.id === selectedId) ?? null;
  const selectedImage = imageOverlays.find((t) => t.id === selectedImageId) ?? null;
  const selectedText = textOverlays.find((t) => t.id === selectedTextId) ?? null;
const subtitleOverlays = textOverlays.filter((t) => t.kind === 'subtitulo');
const plainTextOverlays = textOverlays.filter((t) => t.kind !== 'subtitulo');
  const selectedAudio = audioTracks.find((t) => t.id === selectedAudioId) ?? null;
  const selectedVo = videoOverlays.find((v) => v.id === selectedVoId) ?? null;
useEffect(() => { setPropsTab(selectedText?.kind === 'subtitulo' ? 'estilo' : 'inspector'); }, [selectedId, selectedImageId, selectedTextId, selectedAudioId, selectedVoId]);

  let previewAlpha = 1;
  if (activeClip) {
    const len = effLen(activeClip);
    if (activeClip.fadeIn > 0 && activeLocalProj < activeClip.fadeIn) previewAlpha = Math.max(activeLocalProj / activeClip.fadeIn, 0);
    if (activeClip.fadeOut > 0 && activeLocalProj > len - activeClip.fadeOut) previewAlpha = Math.max((len - activeLocalProj) / activeClip.fadeOut, 0);
  }
  const previewRotate = activeClip?.rotate ?? 0;
  const videoElemW = stage ? (previewRotate === 90 || previewRotate === 270 ? stage.height : stage.width) : 0;
  const videoElemH = stage ? (previewRotate === 90 || previewRotate === 270 ? stage.width : stage.height) : 0;
  // La composición de preview admite varias imágenes y textos al mismo tiempo,
  // igual que el render final y las pistas independientes de la timeline.
  const activeImages = imageOverlays.filter((img) => playhead >= img.start && playhead <= img.end && !isLaneMuted(img.laneId));
  const activeTexts = textOverlays.filter((txt) => playhead >= txt.start && playhead <= txt.end && !isLaneMuted(txt.laneId));

  function showToast(msg: string, kind: Toast['kind'] = 'info', ms = 3200) {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, msg, kind }]);
    window.setTimeout(() => { setToasts((prev) => prev.filter((t) => t.id !== id)); }, ms);
  }
  const registerAudio = useCallback((id: string, el: HTMLAudioElement) => { audioElementsRef.current.set(id, el); }, []);
  const unregisterAudio = useCallback((id: string) => {
    const el = audioElementsRef.current.get(id);
    if (el) { el.pause(); el.src = ''; }
    audioElementsRef.current.delete(id);
  }, []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const t = e.target as HTMLElement;
      if (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable) return;
      if (e.key === 'Escape') { setCtxMenu(null); }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) { e.preventDefault(); undo(); return; }
      if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === 'y' || (e.shiftKey && e.key.toLowerCase() === 'z'))) { e.preventDefault(); redo(); return; }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'c') { e.preventDefault(); copySelected(); return; }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'v') { e.preventDefault(); pasteClipboard(); return; }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd') { e.preventDefault(); duplicateItem(); return; }
      // Dividir en el cabezal de reproducción (Ctrl+B / Cmd+B).
      // Se intercepta antes que Chrome, que usa Ctrl+B para la barra de marcadores.
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') { e.preventDefault(); splitAtPlayhead(); return; }
      if (e.key === 'Delete' || e.key === 'Backspace') {
        // La selección múltiple tiene prioridad sobre los IDs individuales del inspector.
        // Así Delete/Backspace elimina todos los elementos seleccionados, no solo el último clicado.
        if (selectedEventIds.length > 1) {
          e.preventDefault();
          const ids = new Set(selectedEventIds);
          const removedClipIds = new Set(clipsRef.current.filter((c) => ids.has(c.id)).map((c) => c.id));
          setClips((prev) => prev.filter((c) => !ids.has(c.id)));
          setImageOverlays((prev) => prev.filter((x) => !ids.has(x.id)));
          setTextOverlays((prev) => prev.filter((x) => !ids.has(x.id)));
          setVideoOverlays((prev) => prev.filter((x) => !ids.has(x.id)));
          setAudioTracks((prev) => prev
            .filter((x) => !ids.has(x.id) && !(x.sourceVideoId && removedClipIds.has(x.sourceVideoId) && !x.released))
            .map((x) => x.sourceVideoId && removedClipIds.has(x.sourceVideoId) ? { ...x, sourceVideoId: undefined } : x));
          setSelectedEventIds([]);
          setSelectedId(null); setSelectedImageId(null); setSelectedTextId(null); setSelectedAudioId(null); setSelectedVoId(null);
          showToast(`🗑️ ${ids.size} elementos eliminados`, 'info');
          return;
        }
        if (selectedAudioId) { e.preventDefault(); setAudioTracks((prev) => prev.filter((a) => a.id !== selectedAudioId)); setSelectedAudioId(null); }
        else if (selectedImageId) { e.preventDefault(); setImageOverlays((prev) => prev.filter((a) => a.id !== selectedImageId)); setSelectedImageId(null); }
        else if (selectedTextId) { e.preventDefault(); setTextOverlays((prev) => prev.filter((a) => a.id !== selectedTextId)); setSelectedTextId(null); }
else if (selectedVoId) { e.preventDefault(); setVideoOverlays((prev) => prev.filter((a) => a.id !== selectedVoId)); setSelectedVoId(null); }
        else if (selectedId) {
e.preventDefault();
const cid = selectedId;
const hadRel = audioTracksRef.current.some((t) => t.sourceVideoId === cid && t.released);
setClips((prev) => prev.filter((c) => c.id !== cid));
setAudioTracks((prev) => prev.filter((t) => !(t.sourceVideoId === cid && !t.released)).map((t) => (t.sourceVideoId === cid ? { ...t, sourceVideoId: undefined } : t)));
if (hadRel) showToast('🔓 El video se borró: su audio liberado quedó como pista independiente', 'info');
setSelectedId(null);
}
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedId, selectedAudioId, selectedImageId, selectedTextId, selectedVoId, selectedEventIds, undo, redo]);

  useEffect(() => {
    if (playheadRef.current > projectDurationRef.current) seek(projectDurationRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectDuration]);

  // Si no quedan clips, limpiamos el <video> para que no quede "quemado" el último frame
  useEffect(() => {
    if (clips.length === 0) {
      const v = videoRef.current;
      if (v && v.getAttribute('src')) {
        v.pause();
        v.removeAttribute('src');
        v.load();
        // Sin esto, bindVideoToClip cree que el src sigue puesto y no lo reasigna.
        delete v.dataset.clipId;
        delete v.dataset.clipSrc;
        v.style.opacity = '1';
      }
    }
  }, [clips.length]);

  useEffect(() => {
const v = videoRef.current;
if (!v || activeIndex < 0) return;

// Durante la reproducción, tick y syncTransitionLayer gobiernan el handoff de clips.
// Este useEffect solo debe actuar cuando está pausado/scrubbeando para no pisar la pre-carga.
if (playingRef.current) return;

const clip = clips[activeIndex];
if (!clip) return;
bindVideoToClip(clip);
if (!playingRef.current) v.currentTime = Math.min(activeLocalFile, clip.trimEnd);
v.playbackRate = clip.speed;
v.muted = clip.muted;
if (playing) v.play().catch(() => {});
}, [activeIndex, clips]);

  useEffect(() => {
    const tracks = audioTracksRef.current;
    const isPlaying = playingRef.current;
    const currentTime = playheadRef.current;
    tracks.forEach((track) => {
const audio = audioElementsRef.current.get(track.id);
if (!audio) return;
const g = trackGeom(track);
const cf = crossFades(track);
const isActive = currentTime >= g.start && currentTime < g.start + g.duration;
const localTime = currentTime - g.start;
if (isActive) {
const targetTime = g.offset + localTime * g.speed;
if (Math.abs(audio.currentTime - targetTime) > 0.5) audio.currentTime = targetTime;
if (Math.abs(audio.playbackRate - g.speed) > 0.01) audio.playbackRate = g.speed;
const linkedClipVol = track.sourceVideoId && !track.released
  ? (clipsRef.current.find((c) => c.id === track.sourceVideoId)?.volume ?? 1) * mainLaneVolume
  : 1;
let volume = (track.muted || isLaneMuted(track.laneId)) ? 0 : track.volume * getLaneVolume(track.laneId) * linkedClipVol;
if (track.fadeIn > 0 && localTime < track.fadeIn) volume *= localTime / track.fadeIn;
if (track.fadeOut > 0 && localTime > g.duration - track.fadeOut) volume *= (g.duration - localTime) / track.fadeOut;
// CROSSFADE DE TRANSICIÓN: las pistas vinculadas se entrelazan en el solape
// (rampa triangular idéntica al acrossfade del export).
if (cf.dOut > 0 && localTime > g.duration - cf.dOut) volume *= Math.max((g.duration - localTime) / cf.dOut, 0);
if (cf.dIn > 0 && localTime < cf.dIn) volume *= Math.max(localTime / cf.dIn, 0);
audio.volume = clamp(volume, 0, 1);
if (isPlaying && audio.paused) audio.play().catch(() => {});
else if (!isPlaying && !audio.paused) audio.pause();
} else { if (!audio.paused) audio.pause(); }
});
}, [playhead, playing, audioTracks, timelineLanes]);
// ===== SYNC DE CAPAS DE VIDEO: cada <video> sigue al playhead dentro de su ventana =====

// ===== SYNC DE CAPAS DE VIDEO: cada <video> sigue al playhead dentro de su ventana =====
useEffect(() => {
const isPlaying = playingRef.current;
const t = playheadRef.current;
videoOverlaysRef.current.forEach((vo) => {
const el = voElementsRef.current.get(vo.id);
if (!el) return;
const active = t >= vo.start && t <= vo.end && !isLaneMuted(vo.laneId);
if (active) {
const target = vo.offset + (t - vo.start);
if (Math.abs(el.currentTime - target) > 0.5) el.currentTime = target;
el.muted = vo.muted || isLaneMuted(vo.laneId);
el.volume = clamp((vo.volume ?? 1) * getLaneVolume(vo.laneId), 0, 1);
if (isPlaying && el.paused) el.play().catch(() => {});
else if (!isPlaying && !el.paused) el.pause();
} else if (!el.paused) el.pause();
});
}, [playhead, playing, videoOverlays, timelineLanes]);

 const proxyToastRef = useRef(false);

// ===== COLA NEGRA: pasado el final de V1 el lienzo es negro, no el último frame =====
function isPastVideoEnd(t: number) {
return clipsRef.current.length > 0 && t >= videoTotalRef.current - 0.0005;
}
function blankVideoIfPastEnd(t: number): boolean {
const past = isPastVideoEnd(t);
const v = videoRef.current;
if (past && v) {
if (!v.paused) v.pause();
v.muted = true;
v.style.opacity = '0';
}
return past;
}
function applyClipVisualsToDom(clip: Clip) {
const v = videoRef.current;
if (!v) return;
const st = stageRef.current;
const scale = st ? st.offsetWidth / refWidthRef.current : 0;
const sp = effSpec(clip);
const cssFilter = specToCss(sp, scale);
// Aplicamos directo al DOM para evitar el delay de 1-2 frames de React
v.style.filter = cssFilter === 'none' ? '' : cssFilter;
// Un inline normal pierde contra el object-fit: contain !important que
// inyectan algunas extensiones de ultrawide. Con !important inline, gana.
v.style.setProperty('object-fit', isCoverRef.current ? 'cover' : 'contain', 'important');
v.style.setProperty('object-position', objectPositionFor(clip), 'important');
}

function bindVideoToClip(clip: Clip) {
const v = videoRef.current;
if (!v) return;
const src = previewSrc(clip);

// 1. Sincronizar filtro y encuadre en el DOM de inmediato (bypass del delay de React)
applyClipVisualsToDom(clip);

if (v.dataset.clipId !== clip.id || v.dataset.clipSrc !== src) {
const sameSrc = v.dataset.clipSrc === src && !!v.getAttribute('src');
v.dataset.clipId = clip.id;
v.dataset.clipSrc = src;
if (!sameSrc) {
if (src) v.src = src;
else { v.removeAttribute('src'); v.load(); }
if (playingRef.current && src) v.play().catch(() => {});
}
v.playbackRate = clip.speed;
v.muted = clip.muted;
if (src !== clip.url && !proxyToastRef.current) {
proxyToastRef.current = true;
showToast('⚡ Preview usando proxy 480p', 'info');
}
}
}

  // ===== PROXIES 480p PARA EDICIÓN FLUIDA EN MÓVILES =====
  async function renderProxy(assetId: string, url: string) {
    const ff = await getPreviewFF();
    await ff.writeFile('pin.mp4', new Uint8Array(await (await fetch(url)).arrayBuffer()));
    const code = await ff.exec(['-i', 'pin.mp4', '-vf', 'scale=-2:480:flags=fast_bilinear', '-r', '30', '-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '32', '-g', '30', '-keyint_min', '30', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '96k', '-ac', '2', '-movflags', '+faststart', '-y', 'pout.mp4']);
    if (code !== 0) throw new Error(`proxy terminó con código ${code}`);
    const data = await ff.readFile('pout.mp4');
    await putAsset(`proxy:v2:${assetId}`, new Blob([data], { type: 'video/mp4' }));
    proxyUrlMap.set(assetId, URL.createObjectURL(new Blob([data], { type: 'video/mp4' })));
    try { await ff.deleteFile('pin.mp4'); await ff.deleteFile('pout.mp4'); } catch (e) {}
  }
  function enqueueProxy(assetId: string, url: string) {
    if (!proxiesEnabled) return;
    if (proxyUrlMap.has(assetId) || proxyQueueRef.current.some((q) => q.assetId === assetId)) return;
    proxyQueueRef.current.push({ assetId, url });
    if (!proxyRunningRef.current) void processProxyQueue();
  }
  async function processProxyQueue() {
    proxyRunningRef.current = true;
    const total = proxyQueueRef.current.length;
    let done = 0;
    try {
          while (proxyQueueRef.current.length > 0) {
      if (!proxiesEnabled) break;
      const item = proxyQueueRef.current.shift()!;
        showToast(`⚡ Generando proxy 480p ${done + 1}/${total}...`, 'info', 2500);
        await renderProxy(item.assetId, item.url);
        done += 1;
        setProxyVersion((v) => v + 1);
      }
      if (done > 0) showToast('⚡ Proxies listos: preview fluido en 480p (el export usa el original)', 'info', 5000);
    } catch (e) {
      console.error('[Proxy] Error:', e);
      showToast('⚠️ No se pudo generar el proxy; seguimos con el original', 'warn');
    } finally {
      proxyRunningRef.current = false;
    }
  }
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const { index, localFile } = locateVideo(playheadRef.current, clipsRef.current, videoStartsRef.current);
    if (index >= 0) {
      const clip = clipsRef.current[index];
      bindVideoToClip(clip);
      v.currentTime = Math.min(localFile, clip.trimEnd);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [proxyVersion]);

  const tick = useCallback((ts: number) => {
    if (!playingRef.current) return;
    const dt = lastTsRef.current ? (ts - lastTsRef.current) / 1000 : 0;
    lastTsRef.current = ts;
    const v = videoRef.current;
    const list = clipsRef.current;
    const starts = videoStartsRef.current;

    let t = playheadRef.current + dt;

    // Verificar si estamos en ventana de transición activa
    const loc0 = locateVideo(playheadRef.current, list, starts);
    const d0 = loc0.index >= 0 && previewTransitionsRef.current ? dAfter(loc0.index) : 0;
    const winStart0 = loc0.index >= 0 && loc0.index < list.length - 1 ? starts[loc0.index + 1] : 0;
    const inTransWin = d0 > 0 && playheadRef.current >= winStart0 && playheadRef.current < winStart0 + d0;

    // RELOJ ESCLAVO: solo lee del video principal si NO estamos pre-cargando el clip B en una transición
    if (!inTransWin && v && list.length > 0 && !v.paused && v.readyState >= 1) {
      if (loc0.index >= 0 && v.dataset.clipId === list[loc0.index].id) {
        const clip = list[loc0.index];
        const localProj = (v.currentTime - clip.trimStart) / clip.speed;
        const mediaT = starts[loc0.index] + Math.max(localProj, 0);
        if (mediaT >= playheadRef.current - 0.02 && mediaT <= playheadRef.current + dt + 0.25) t = mediaT;
      }
    }

    const total = projectDurationRef.current;
    if (t >= total) { t = total; playingRef.current = false; setPlaying(false); }
    playheadRef.current = t;

    // DOM directo a 60fps: línea y timecodes sin re-render
    const line = playheadLineRef.current;
    if (line) line.style.left = `${TIMELINE_GUTTER_WIDTH + t * ppsRef.current}px`;
    const head = playheadHeadRef.current;
    if (head) head.style.left = `${t * ppsRef.current}px`;
    const tc = formatTime(t);
    if (tcMobileRef.current) tcMobileRef.current.textContent = tc;
    if (tcDesktopRef.current) tcDesktopRef.current.textContent = tc;

    // Manejo del video principal a 60fps (evita frames fantasma de filtro/opacidad)
if (v && list.length > 0 && !blankVideoIfPastEnd(t)) {
const { localFile, index } = locateVideo(t, list, starts);
const d = index >= 0 && previewTransitionsRef.current ? dAfter(index) : 0;
const winStart = index >= 0 && index < list.length - 1 ? starts[index + 1] : 0;
const nowInWin = d > 0 && t >= winStart && t < winStart + d;

// Si NO estamos en la ventana de transición, manejamos el video principal normalmente
if (!nowInWin && index >= 0) {
const clip = list[index];
const prevBoundId = v.dataset.clipId;
bindVideoToClip(clip);
// Fin del pre-roll muteado: B recupera su audio real recién al destaparse
// (bindVideoToClip no lo hace porque el src no cambió desde el pre-bind).
v.muted = clip.muted;
v.volume = clip.muted ? 0 : clamp((clip.volume ?? 1) * mainLaneVolume, 0, 1);

// Sincronizar opacidad de fadeIn/fadeOut a 60fps en el DOM
const len = effLen(clip);
const localProj = t - starts[index];
let alpha = 1;
if (clip.fadeIn > 0 && localProj < clip.fadeIn) alpha = Math.max(localProj / clip.fadeIn, 0);
if (clip.fadeOut > 0 && localProj > len - clip.fadeOut) alpha = Math.max((len - localProj) / clip.fadeOut, 0);
v.style.opacity = String(alpha);

const clampedLocalFile = Math.min(localFile, clip.trimEnd);

// No iniciar otro seek mientras el navegador todavía procesa el anterior.
const clipChanged = prevBoundId !== clip.id;
const timeDrift = Math.abs(v.currentTime - clampedLocalFile);

if (!v.seeking && (clipChanged || timeDrift > 0.4)) {
  v.currentTime = clampedLocalFile;
}

// Si el clip cambió, dejamos que el navegador comience a cargarlo.
// Si ya está cargado, podemos reanudarlo normalmente.
const preparingHandoff = handoffClipRef.current === clip.id && !handoffReadyRef.current;
if (v.paused && playingRef.current && !v.seeking && !preparingHandoff) {
v.play().catch(() => {});
}
}
}

    // Sincronizar la capa de transición a 60fps en el mismo frame de pintado
    syncLayerRef.current(t);

    // React state solo a UI_HZ
    const uiStep = Math.round(t * UI_HZ);
    if (uiStep !== lastUiTenthRef.current || t >= total) {
      lastUiTenthRef.current = uiStep;
      setPlayhead(t);
    }
    rafRef.current = requestAnimationFrame(tick);
  }, []);

  useEffect(() => {
    const v = videoRef.current;
    if (playing) { lastTsRef.current = 0; v?.play().catch(() => {}); rafRef.current = requestAnimationFrame(tick); }
    else { v?.pause(); cancelAnimationFrame(rafRef.current); }
    return () => cancelAnimationFrame(rafRef.current);
  }, [playing, tick]);

  // ===== COLA NEGRA EN PREVIEW (pausa / scrub): negro y vuelta limpia al video =====
useEffect(() => {
const v = videoRef.current;
if (!v || clips.length === 0) return;
if (playingRef.current) return;
if (isPastVideoEnd(playhead)) { blankVideoIfPastEnd(playhead); return; }
const { index, localProj } = locateVideo(playhead, clips, videoStarts);
if (index < 0) return;
const c = clips[index];
const len = effLen(c);
let a = 1;
if (c.fadeIn > 0 && localProj < c.fadeIn) a = Math.max(localProj / c.fadeIn, 0);
if (c.fadeOut > 0 && localProj > len - c.fadeOut) a = Math.max((len - localProj) / c.fadeOut, 0);
v.style.opacity = String(a);
v.muted = c.muted;
// eslint-disable-next-line react-hooks/exhaustive-deps
}, [playhead, clips, videoTotal, playing]);
// Con reproducción pausada (scrub, zoom, edits), el DOM se sincroniza desde el state
  useEffect(() => {
    if (playingRef.current) return;
    const line = playheadLineRef.current;
    if (line) line.style.left = `${TIMELINE_GUTTER_WIDTH + playhead * pps}px`;
    const head = playheadHeadRef.current;
    if (head) head.style.left = `${playhead * pps}px`;
    const tc = formatTime(playhead);
    if (tcMobileRef.current) tcMobileRef.current.textContent = tc;
    if (tcDesktopRef.current) tcDesktopRef.current.textContent = tc;
  }, [playhead, pps]);

  const seek = useCallback((t: number) => {
    const total = projectDurationRef.current;
    const clamped = Math.min(Math.max(t, 0), total);
blankVideoIfPastEnd(clamped);
    playheadRef.current = clamped;
    setPlayhead(clamped);
    const v = videoRef.current;
    if (!v || clipsRef.current.length === 0) return;
    const { index, localFile } = locateVideo(clamped, clipsRef.current, videoStartsRef.current);
    if (index < 0) return;
        const clip = clipsRef.current[index];
    bindVideoToClip(clip);
    v.currentTime = Math.min(localFile, clip.trimEnd);
  }, []);

    // ===== TECLADO DE TRANSPORTE: Espacio = play/pausa · ←/→ = frame a frame =====
  // Se monta una sola vez y lee todo por refs: los cambios de selección no
  // reinician el pulso de una flecha que esté mantenida.
  const transportBlockedRef = useRef(false);
  transportBlockedRef.current = Boolean(
    showExportModal || subtitleFor || subtitleStudioOpen || silenceFor || cpediaMissing ||
    mediaLibOpen || commentStudioOpen || openingStudioOpen || titleStudioOpen || transitionPicker !== null ||
    confirmDialog || ctxMenu || openLaneMenuId
  );
  const frameHoldRef = useRef<{ dir: -1 | 0 | 1; delay: number | null; pulse: number | null }>({ dir: 0, delay: null, pulse: null });
  const frameFlashRef = useRef<number | null>(null);

  useEffect(() => {
    const stopHold = () => {
      const h = frameHoldRef.current;
      if (h.delay !== null) { window.clearTimeout(h.delay); h.delay = null; }
      if (h.pulse !== null) { window.clearInterval(h.pulse); h.pulse = null; }
      h.dir = 0;
    };
    // Feedback perceptible: el timecode destella en cada frame que se mueve.
    const flashTimecode = () => {
      const els = [tcDesktopRef.current, tcMobileRef.current];
      for (const el of els) if (el) el.style.color = '#e0f2fe';
      if (frameFlashRef.current !== null) window.clearTimeout(frameFlashRef.current);
      frameFlashRef.current = window.setTimeout(() => {
        for (const el of els) if (el) el.style.color = '';
        frameFlashRef.current = null;
      }, 140);
    };
    const stepFrame = (dir: -1 | 1) => {
      if (playingRef.current) { videoRef.current?.pause(); setPlaying(false); }
      seek(playheadRef.current + dir * FRAME_STEP);
      flashTimecode();
    };
    const startHold = (dir: -1 | 1) => {
      stopHold();
      const h = frameHoldRef.current;
      h.dir = dir;
      h.delay = window.setTimeout(() => {
        h.delay = null;
        h.pulse = window.setInterval(() => stepFrame(dir), FRAME_HOLD_MS);
      }, FRAME_HOLD_DELAY_MS);
    };
    const isFormField = (el: EventTarget | null) => {
      const t = el as HTMLElement | null;
      if (!t || !t.tagName) return false;
      return t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable;
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (isFormField(e.target)) return;
      if (e.code === 'Space' || e.key === ' ') {
        e.preventDefault();
        if (transportBlockedRef.current) return;
        stopHold();
        const next = !playingRef.current;
        if (next) videoRef.current?.play().catch(() => {});
        setPlaying(next);
        return;
      }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        if (transportBlockedRef.current) return;
        if (e.repeat) return; // el pulso propio ya está corriendo
        const dir: -1 | 1 = e.key === 'ArrowLeft' ? -1 : 1;
        stepFrame(dir);
        startHold(dir);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      const dir: -1 | 1 = e.key === 'ArrowLeft' ? -1 : 1;
      if (frameHoldRef.current.dir === dir) stopHold();
    };
    const onBlur = () => stopHold();
    const onVisibility = () => { if (document.visibilityState === 'hidden') stopHold(); };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      stopHold();
      if (frameFlashRef.current !== null) window.clearTimeout(frameFlashRef.current);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      document.removeEventListener('visibilitychange', onVisibility);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

async function addFiles(list: FileList | File[]) {
    const files = Array.from(list);
    const videos = files.filter((f) => f.type.startsWith('video/'));
    // El primer video de un proyecto vacío puede definir el formato inicial.
    // No cambiamos el formato al agregar material a un proyecto ya editado.
    let detectInitialRatio = clipsRef.current.length === 0 && exportSettings.ratio === '16:9';
    const images = files.filter((f) => f.type.startsWith('image/'));
    const audios = files.filter((f) => f.type.startsWith('audio/'));
    if (videos.length > 0) {
for (let vi = 0; vi < videos.length; vi++) {
const f = videos[vi];
const url = URL.createObjectURL(f);
setImportProgress({ file: f.name, step: 'Leyendo metadatos…', idx: vi, total: videos.length });
const meta = await probeVideoMeta(url);
if (detectInitialRatio && meta.width > 0 && meta.height > 0) {
  const aspect = meta.width / meta.height;
  const detected: AspectRatio = aspect > 1.65 ? '16:9' : aspect < 0.62 ? '9:16' : Math.abs(aspect - 1) < 0.08 ? '1:1' : Math.abs(aspect - 4 / 3) < 0.08 ? '4:3' : aspect >= 1 ? '16:9' : '9:16';
  setExportSettings((prev) => ({ ...prev, ratio: detected }));
  detectInitialRatio = false;
}
        const duration = meta.duration;
        if (duration > 0) {
          if (meta.width >= 3000 || meta.height >= 3000) {
            showToast('🎥 Archivo 4K detectado: editar y exportar desde el navegador puede ser lento y requerir un PC de gama alta. Para un flujo más ágil, probá trabajando en 1080p.', 'warn', 8000);
          }
          const assetId = uid();
setImportProgress({ file: f.name, step: 'Guardando en tu navegador…', idx: vi, total: videos.length });
try { await putAsset(assetId, f); } catch (e) { console.error('[Autosave] No se pudo guardar el asset:', e); }
const clipId = uid();
clipBlobMap.set(clipId, f);
setImportProgress({ file: f.name, step: f.size > SKIP_HEAVY_BYTES ? 'Preparando audio por fragmentos…' : 'Extrayendo audio…', idx: vi, total: videos.length });
const isHeavy = f.size > SKIP_HEAVY_BYTES;
const audioData = isHeavy ? null : await extractAudioFromVideo(url);
const newClip: Clip = { id: clipId, assetId, name: f.name, url, duration, trimStart: 0, trimEnd: duration, rotate: 0, speed: 1, fadeIn: 0, fadeOut: 0, muted: isHeavy ? true : !!audioData, cropX: 0.5, cropY: 0.5, hasAudio: isHeavy ? true : !!audioData, bytes: f.size, transition: { type: 'fade', duration: 0.5 } };
if (audioData) {
audioDataMap.set(clipId, { channelData: audioData.channelData, sampleRate: audioData.sampleRate });
const trackId = uid();
audioDataMap.set(trackId, audioData);
const linked: AudioTrack = { id: trackId, assetId, name: `Audio de ${f.name}`, url, duration, offset: 0, start: 0, volume: 1, fadeIn: 0, fadeOut: 0, muted: false, peaks: getPeaksForSegment(trackId, 0, duration), sourceVideoId: clipId, released: false, laneId: activeLaneIds.audio };
setAudioTracks((prev) => [...prev, linked]);
}

else if (isHeavy) {
// FASE 6: los pesados no decodifican audio al importar (RAM). Pista vinculada
// sin decodificar audio al importar: la onda se calcula después por byte-ranges;
// el preview reproduce por streaming de disco y el export usa el extractor local.
const trackId = uid();
const linked: AudioTrack = { id: trackId, assetId, name: `Audio de ${f.name}`, url, duration, offset: 0, start: 0, volume: 1, fadeIn: 0, fadeOut: 0, muted: false, peaks: Array(WAVEFORM_SAMPLES).fill(0), sourceVideoId: clipId, released: false, laneId: activeLaneIds.audio };
setAudioTracks((prev) => [...prev, linked]);
}
                    setClips((prev) => [...prev, newClip]);
setImportProgress({ file: f.name, step: 'Preparando video…', idx: vi, total: videos.length });
if (f.size <= SKIP_HEAVY_BYTES) enqueueProxy(assetId, url);
else showToast('🎵 Archivo pesado: la forma de onda se está calculando por fragmentos, sin cargar el audio completo en memoria.', 'info', 6000);
          showToast(audioData || isHeavy ? `🎬 Video "${f.name}" agregado · audio vinculado en la pista 🔗` : `🎬 Video "${f.name}" agregado (sin audio)`, 'info');
        }
      }
    }
    if (images.length > 0) {
      const laneId = activeLaneIds.image;
      const occupied = getSiblingsIntervals('image', laneId, new Set());
      let desiredStart = playheadRef.current;
      for (const f of images) {
        const duration = 5;
        const { start } = resolveMagneticSlot(desiredStart, duration, occupied, [desiredStart, playheadRef.current], 0.05);
        const url = URL.createObjectURL(f);
        const assetId = uid();
        try { await putAsset(assetId, f); } catch (e) { console.error('[Autosave] No se pudo guardar el asset:', e); }
        const newOverlay: ImageOverlay = { id: uid(), assetId, name: f.name, url, start, end: start + duration, x: REF_WIDTH * 0.5, y: REF_HEIGHT * 0.5, size: 20, rotate: 0, fadeIn: 0, fadeOut: 0, laneId };
        occupied.push({ s: start, e: start + duration });
        occupied.sort((a, b) => a.s - b.s);
        desiredStart = start + duration;
        setImageOverlays((prev) => [...prev, newOverlay]);
        showToast(`🖼️ Imagen "${f.name}" agregada`, 'info');
      }
    }
    if (audios.length > 0) {
      const laneId = activeLaneIds.audio;
      const occupied = getSiblingsIntervals('audio', laneId, new Set());
      let desiredStart = playheadRef.current;
      for (const f of audios) {
        const url = URL.createObjectURL(f);
        const assetId = uid();
        try { await putAsset(assetId, f); } catch (e) { console.error('[Autosave] No se pudo guardar el asset:', e); }
        const decoded = await decodeAudioBlob(f);
        if (decoded) {
          const { start } = resolveMagneticSlot(desiredStart, decoded.duration, occupied, [desiredStart, playheadRef.current], 0.05);
          const newTrack: AudioTrack = { id: uid(), assetId, name: f.name, url, duration: decoded.duration, offset: 0, start, volume: 1, fadeIn: 0, fadeOut: 0, muted: false, peaks: [], laneId };
          occupied.push({ s: start, e: start + decoded.duration });
          occupied.sort((a, b) => a.s - b.s);
          desiredStart = start + decoded.duration;
          audioDataMap.set(newTrack.id, { channelData: decoded.channelData, sampleRate: decoded.sampleRate });
          newTrack.peaks = getPeaksForSegment(newTrack.id, 0, decoded.duration);
          setAudioTracks((prev) => [...prev, newTrack]);
          showToast(`🎵 Audio "${f.name}" agregado`, 'info');
        }
      }
    }
setImportProgress(null);
}

  function toggleRelease(trackId: string) {
const track = audioTracksRef.current.find((t) => t.id === trackId);
if (!track || !track.sourceVideoId) return;
if (!track.released) {
const g = trackGeom(track);
setAudioTracks((prev) => prev.map((t) => (t.id === trackId ? { ...t, released: true, start: g.start, duration: g.duration, offset: g.offset } : t)));
showToast('🔓 Audio liberado: ahora se mueve y recorta independiente', 'info');
} else {
setAudioTracks((prev) => prev.map((t) => (t.id === trackId ? { ...t, released: false } : t)));
showToast('🔗 Audio re-vinculado: sigue al video de nuevo', 'info');
}
}
function clipAudioMode(clip: Clip): 'linked' | 'released' | 'muted' | 'integrated' {
const t = audioTracks.find((x) => x.sourceVideoId === clip.id);
if (t) return t.released ? 'released' : 'linked';
return clip.muted ? 'muted' : 'integrated';
}
function cycleClipAudio(clip: Clip) {
const mode = clipAudioMode(clip);
const existing = audioTracks.find((x) => x.sourceVideoId === clip.id);
if ((mode === 'linked' || mode === 'released') && existing) { toggleRelease(existing.id); return; }
if (mode === 'muted') { updateClip(clip.id, { muted: false }); showToast('🔊 Audio devuelto al video', 'info'); return; }
if (!clip.hasAudio) { showToast('⚠️ Este video no tiene pista de audio', 'warn'); return; }
const data = audioDataMap.get(clip.id);
const trackId = uid();
if (data) audioDataMap.set(trackId, data);
setAudioTracks((prev) => [...prev, { id: trackId, assetId: clip.assetId, name: `Audio de ${clip.name}`, url: clip.url, duration: clip.duration, offset: 0, start: 0, volume: 1, fadeIn: 0, fadeOut: 0, muted: false, peaks: data ? getPeaksForSegment(trackId, 0, clip.duration) : [], sourceVideoId: clip.id, released: false, laneId: activeLaneIds.audio }]);
updateClip(clip.id, { muted: true });
showToast('🎵 Audio vinculado en la pista de audio', 'info');
}

  async function enterFullscreenPreview() {
const el = previewBoxRef.current;
if (!el) return;
try {
if (el.requestFullscreen) { await el.requestFullscreen(); setFsMode('native'); return; }
} catch (e) { console.warn('[Fullscreen] nativo falló, usando modo teatro:', e); }
setFsMode('css');
}
function exitFullscreenPreview() {
if (document.fullscreenElement) { document.exitFullscreen().catch(() => {}); }
setFsMode('none');
}
function toggleProxies() {
    const next = !proxiesOn;
    setProxiesOn(next);
    proxiesEnabled = next;
    try { window.localStorage.setItem('clipedia:proxies', next ? 'on' : 'off'); } catch (e) {}
    if (next) {
      clipsRef.current.forEach((c) => enqueueProxy(c.assetId, c.url));
      showToast('⚡ Proxies activados: el preview usará las versiones 480p', 'info');
    } else {
      showToast('🎥 Proxies desactivados: el preview decodifica el original. Si sentís tirones, reactivá.', 'warn', 5000);
    }
    setProxyVersion((v) => v + 1);
  }

  function cycleRatio() {
    const order: AspectRatio[] = ['16:9', '9:16', '1:1', '4:3'];
    const i = order.indexOf(exportSettings.ratio);
    setExportSettings((s) => ({ ...s, ratio: order[(i + 1) % order.length] }));
  }


  function togglePlay() { if (!playing) videoRef.current?.play().catch(() => {}); setPlaying(!playing); }
  function updateClip(id: string, patch: Partial<Clip>) { setClips((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c))); }
  function updateImageOverlay(id: string, patch: Partial<ImageOverlay>) { setImageOverlays((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t))); }
  function updateTextOverlay(id: string, patch: Partial<TextOverlay>) {
    setTextOverlays((prev) => prev.map((t) => {
      if (t.id !== id) return t;
      const nextStart = patch.start ?? t.start;
      const nextEnd = patch.end ?? t.end;
      const timingChanged = patch.start !== undefined || patch.end !== undefined;
      // Los tiempos de las palabras del karaoke se guardan en segundos absolutos.
      // Al mover el bloque, trasladamos cada palabra con él; al recortarlo,
      // redistribuimos proporcionalmente sus tiempos dentro de la nueva duración.
      // Así la animación siempre queda anclada al clip y no al segundo original.
      let nextWords = patch.words ?? t.words;
      if (timingChanged && patch.words === undefined && t.words?.length) {
        const oldDuration = Math.max(0.001, t.end - t.start);
        const newDuration = Math.max(0.001, nextEnd - nextStart);
        nextWords = t.words.map((word) => ({
          ...word,
          start: nextStart + ((word.start - t.start) / oldDuration) * newDuration,
          end: nextStart + ((word.end - t.start) / oldDuration) * newDuration,
        }));
      }
      return { ...t, ...patch, ...(timingChanged && patch.words === undefined ? { words: nextWords } : {}) };
    }));
  }
function applySubtitleStudioStyle(scope: 'clip' | 'track', style: SubtitleStudioStyle) {
  const target = textOverlaysRef.current.find((t) => t.id === selectedTextId && t.kind === 'subtitulo');
  if (!target) { showToast('Seleccioná primero un clip de subtítulo en la timeline', 'warn'); return; }
  const patch: Partial<TextOverlay> = { ...style, size: Math.max(8, Math.round((style.size ?? 54) * (REF_HEIGHT / 1080))) };
  if (scope === 'clip') {
    updateTextOverlay(target.id, patch);
    showToast('✨ Estilo aplicado al subtítulo seleccionado', 'info');
    return;
  }
  const laneId = target.laneId || 'subtitle-1';
  const total = textOverlaysRef.current.filter((t) => t.kind === 'subtitulo' && (t.laneId || 'subtitle-1') === laneId).length;
  setTextOverlays((prev) => prev.map((t) => t.kind === 'subtitulo' && (t.laneId || 'subtitle-1') === laneId ? { ...t, ...patch } : t));
  showToast(`✨ Estilo aplicado a ${total} subtítulos de la pista`, 'info');
}

function applyStyleToAllSubtitles(src: TextOverlay) {
const total = textOverlaysRef.current.filter((t) => t.kind === 'subtitulo').length;
setTextOverlays((prev) => prev.map((t) => (t.kind === 'subtitulo' ? { ...t, font: src.font, size: src.size, bold: src.bold, color: src.color, fadeIn: src.fadeIn, fadeOut: src.fadeOut, x: src.x, y: src.y, outline: src.outline, subStyle: src.subStyle, highlightColor: src.highlightColor, animIn: src.animIn, animInDur: src.animInDur, animOut: src.animOut, animOutDur: src.animOutDur, shadow: src.shadow, shadowColor: src.shadowColor, shadowOpacity: src.shadowOpacity, shadowX: src.shadowX, shadowY: src.shadowY, subtitleEffect: src.subtitleEffect, subtitleEffectDur: src.subtitleEffectDur } : t)));
showToast(`📑 Estilo aplicado a ${total} subtítulos de la pista SUB`, 'info');
}
  function updateAudioTrack(id: string, patch: Partial<AudioTrack>) { setAudioTracks((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t))); }
function updateVideoOverlay(id: string, patch: Partial<VideoOverlay>) { setVideoOverlays((prev) => prev.map((v) => (v.id === id ? { ...v, ...patch } : v))); }
  function selectOnly(id: string, type: 'clip' | 'image' | 'text' | 'audio' | 'video', additive = false) {
    if (additive) setSelectedEventIds((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);
    else setSelectedEventIds([id]);
    setSelectedId(type === 'clip' ? id : null); setSelectedImageId(type === 'image' ? id : null);
    setSelectedTextId(type === 'text' ? id : null); setSelectedAudioId(type === 'audio' ? id : null);
    setSelectedVoId(type === 'video' ? id : null);
    if (type === 'clip') {
      setFocusedLaneId('main');
    } else if (type === 'image') {
      const item = imageOverlaysRef.current.find((x) => x.id === id);
      const lid = item?.laneId || 'image-1';
      setFocusedLaneId(lid);
      setActiveLaneIds((prev) => ({ ...prev, image: lid }));
    } else if (type === 'text') {
      const item = textOverlaysRef.current.find((x) => x.id === id);
      const fam: TimelineLaneKind = item?.kind === 'subtitulo' ? 'subtitle' : 'text';
      const lid = item?.laneId || (fam === 'subtitle' ? 'subtitle-1' : 'text-1');
      setFocusedLaneId(lid);
      setActiveLaneIds((prev) => ({ ...prev, [fam]: lid }));
    } else if (type === 'video') {
      const item = videoOverlaysRef.current.find((x) => x.id === id);
      const lid = item?.laneId || 'video-1';
      setFocusedLaneId(lid);
      setActiveLaneIds((prev) => ({ ...prev, video: lid }));
    } else if (type === 'audio') {
      const item = audioTracksRef.current.find((x) => x.id === id);
      const lid = item?.laneId || 'audio-1';
      setFocusedLaneId(lid);
      setActiveLaneIds((prev) => ({ ...prev, audio: lid }));
    }
  }
  function isEventSelected(id: string) { return selectedEventIds.includes(id); }
  function isLaneMuted(laneId?: string) { return !!timelineLanes.find((lane) => lane.id === laneId)?.muted; }
  function getLaneVolume(laneId?: string) {
    if (laneId === 'main') return mainLaneVolume;
    const lane = timelineLanes.find((l) => l.id === laneId);
    return lane?.volume ?? 1;
  }
  function setTimelineLaneVolume(laneId: string, volume: number) {
    const v = clamp(volume, 0, 1);
    if (laneId === 'main') {
      setMainLaneVolume(v);
      return;
    }
    setTimelineLanes((prev) => prev.map((lane) => (lane.id === laneId ? { ...lane, volume: v } : lane)));
  }
  function laneList(kind: TimelineLaneKind) { return timelineLanes.filter((lane) => lane.kind === kind); }
// ===== Z-ORDER SEGÚN TIMELINE (regla Vegas: la fila de arriba = capa al frente) =====
// Familias en el orden de filas de la timeline (V profundas → SUB al frente);
// dentro de cada familia, la pista más arriba (posición 0) se pinta al final.
const FAMILY_RANK: Record<'video' | 'text' | 'image' | 'subtitle', number> = { video: 0, text: 1, image: 2, subtitle: 3 };
function lanePosOf(kind: TimelineLaneKind, laneId?: string): number {
const list = laneList(kind);
const idx = list.findIndex((l) => l.id === laneId);
return idx < 0 ? 0 : idx;
}
function paintKeyOf(laneId: string | undefined, family: 'video' | 'text' | 'image' | 'subtitle', arrayIdx: number): number {
return FAMILY_RANK[family] * 100000 - lanePosOf(family, laneId) * 1000 + arrayIdx;
}
  function addTimelineLane(kind: TimelineLaneKind) {
    const prefix = kind === 'subtitle' ? 'SUB' : kind === 'text' ? 'T' : kind === 'audio' ? 'A' : kind === 'image' ? 'I' : 'V';
    const existingNumbers = laneList(kind).map((x) => Number(x.name.match(/\d+/)?.[0] || 0));
    const nextNumber = Math.max(kind === 'video' ? 1 : 0, ...existingNumbers) + 1;
    const lane: TimelineLane = { id: uid(), kind, name: `${prefix}${nextNumber}`, muted: false };
    setTimelineLanes((prev) => [...prev, lane]);
    setActiveLaneIds((prev) => ({ ...prev, [kind]: lane.id }));
    setFocusedLaneId(lane.id);
    showToast(`➕ Pista ${lane.name} creada`, 'info');
  }
  function moveTimelineLane(laneId: string, direction: -1 | 1) {
    setTimelineLanes((prev) => {
      const lane = prev.find((x) => x.id === laneId); if (!lane) return prev;
      const same = prev.filter((x) => x.kind === lane.kind); const from = same.findIndex((x) => x.id === laneId); const to = from + direction;
      if (to < 0 || to >= same.length) return prev;
      const reordered = [...same]; const [item] = reordered.splice(from, 1); reordered.splice(to, 0, item);
      let cursor = 0;
      const next = prev.map((x) => x.kind === lane.kind ? reordered[cursor++] : x);
      const prefix = lane.kind === 'subtitle' ? 'SUB' : lane.kind === 'text' ? 'T' : lane.kind === 'audio' ? 'A' : lane.kind === 'image' ? 'I' : 'V';
      let n = 0;
      return next.map((x) => x.kind === lane.kind ? { ...x, name: `${prefix}${lane.kind === 'video' ? ++n + 1 : ++n}` } : x);
    });
  }
  function toggleTimelineLaneMute(laneId: string) {
    setTimelineLanes((prev) => prev.map((lane) => lane.id === laneId ? { ...lane, muted: !lane.muted } : lane));
  }
  function duplicateTimelineLane(laneId: string) {
    const lane = timelineLanes.find((x) => x.id === laneId);
    if (!lane) return;
    const newLaneId = uid();
    const prefix = lane.kind === 'subtitle' ? 'SUB' : lane.kind === 'text' ? 'T' : lane.kind === 'audio' ? 'A' : lane.kind === 'image' ? 'I' : 'V';

    // Insertar la pista clonada justo debajo de la original y renumerar las de su misma familia
    setTimelineLanes((prev) => {
      const idx = prev.findIndex((x) => x.id === laneId);
      const cloneLane: TimelineLane = { id: newLaneId, kind: lane.kind, name: lane.name, muted: lane.muted };
      const next = [...prev];
      next.splice(idx + 1, 0, cloneLane);
      let n = 0;
      return next.map((x) => (x.kind === lane.kind ? { ...x, name: `${prefix}${lane.kind === 'video' ? ++n + 1 : ++n}` } : x));
    });

    // Duplicar todos los clips que viven en esa pista
    if (lane.kind === 'image') {
      const toClone = imageOverlaysRef.current.filter((x) => (x.laneId || 'image-1') === laneId);
      const clones = toClone.map((img) => ({ ...img, id: uid(), laneId: newLaneId }));
      if (clones.length) setImageOverlays((prev) => [...prev, ...clones]);
    } else if (lane.kind === 'video') {
      const toClone = videoOverlaysRef.current.filter((x) => (x.laneId || 'video-1') === laneId);
      const clones = toClone.map((vo) => ({ ...vo, id: uid(), laneId: newLaneId }));
      if (clones.length) setVideoOverlays((prev) => [...prev, ...clones]);
    } else if (lane.kind === 'text' || lane.kind === 'subtitle') {
      const fallback = lane.kind === 'subtitle' ? 'subtitle-1' : 'text-1';
      const toClone = textOverlaysRef.current.filter(
        (x) => (x.kind === 'subtitulo' ? 'subtitle' : 'text') === lane.kind && (x.laneId || fallback) === laneId
      );
      const clones = toClone.map((txt) => ({
        ...txt,
        id: uid(),
        laneId: newLaneId,
        words: txt.words ? txt.words.map((w) => ({ ...w })) : undefined,
      }));
      if (clones.length) setTextOverlays((prev) => [...prev, ...clones]);
    } else if (lane.kind === 'audio') {
      const toClone = audioTracksRef.current.filter((x) => (x.laneId || 'audio-1') === laneId);
      const clones = toClone.map((aud) => {
        const g = trackGeom(aud);
        const newAudId = uid();
        const rawData = audioDataMap.get(aud.id) || (aud.sourceVideoId ? audioDataMap.get(aud.sourceVideoId) : undefined);
        if (rawData) audioDataMap.set(newAudId, rawData);
        return {
          ...aud,
          id: newAudId,
          start: g.start,
          duration: g.duration,
          offset: g.offset,
          sourceVideoId: undefined,
          released: true,
          laneId: newLaneId,
        };
      });
      if (clones.length) setAudioTracks((prev) => [...prev, ...clones]);
    }

    setActiveLaneIds((prev) => ({ ...prev, [lane.kind]: newLaneId }));
    setFocusedLaneId(newLaneId);
    setOpenLaneMenuId(null);
    showToast(`📑 Pista ${lane.name} duplicada con todo su contenido`, 'info');
  }

  function renderLaneControls(lane: TimelineLane) {
const siblings = laneList(lane.kind); const index = siblings.findIndex((x) => x.id === lane.id);
const count = lane.kind === 'audio' ? audioTracks.filter((x) => x.laneId === lane.id).length : lane.kind === 'image' ? imageOverlays.filter((x) => x.laneId === lane.id).length : lane.kind === 'video' ? videoOverlays.filter((x) => x.laneId === lane.id).length : textOverlays.filter((x) => x.laneId === lane.id).length;
const active = focusedLaneId === lane.id;
const isOpen = openLaneMenuId === lane.id;
return (
<div data-lane-controls="true" onPointerDown={(e) => e.stopPropagation()} onClick={() => { setFocusedLaneId(lane.id); setActiveLaneIds((prev) => ({ ...prev, [lane.kind]: lane.id })); }}
className={cx('sticky left-0 relative flex min-h-[48px] w-[52px] shrink-0 cursor-pointer flex-col items-center justify-center gap-1 rounded-l-lg border px-1 py-1 transition-all duration-150', isOpen ? 'z-40' : 'z-30', lane.muted ? 'border-rose-500/60 bg-[#2a0e17] shadow-[6px_0_14px_rgba(2,6,23,0.85)]' : active ? 'border-cyan-400/90 border-l-[3px] border-l-cyan-300 bg-gradient-to-r from-[#144b6b] via-[#0e2f4f] to-[#0a2038] shadow-[0_0_16px_rgba(34,211,238,0.32),6px_0_14px_rgba(2,6,23,0.9)]' : 'border-slate-800 bg-[#07111f] hover:border-slate-700 hover:bg-[#0b192c] shadow-[6px_0_14px_rgba(2,6,23,0.85)]')}>
<button type="button" onClick={(e) => { e.stopPropagation(); setFocusedLaneId(lane.id); setActiveLaneIds((prev) => ({ ...prev, [lane.kind]: lane.id })); }} className="flex w-full items-center justify-center gap-1 rounded py-0.5 leading-none transition" title={'Seleccionar ' + lane.name + ' como pista activa (' + count + ' clips)'}>
<span className={cx('text-[11px] font-black tracking-wide transition-colors', lane.muted ? 'text-rose-300 line-through' : active ? 'text-white drop-shadow-[0_0_8px_rgba(34,211,238,0.9)]' : 'text-slate-400')}>{lane.name}</span>
{lane.muted ? (<span className="h-1.5 w-1.5 shrink-0 rounded-full bg-rose-400 shadow-[0_0_6px_rgba(251,113,133,0.95)]" />) : active ? (<span className="h-2 w-2 shrink-0 rounded-full bg-cyan-300 shadow-[0_0_8px_rgba(34,211,238,1)] ring-2 ring-cyan-400/40" />) : null}
</button>
<button type="button" data-lane-gear={lane.id} onClick={(e) => { e.stopPropagation(); setFocusedLaneId(lane.id); setActiveLaneIds((prev) => ({ ...prev, [lane.kind]: lane.id })); setOpenLaneMenuId((prev) => (prev === lane.id ? null : lane.id)); }}
className={cx('flex h-6 w-8 items-center justify-center rounded-md border transition', isOpen ? 'border-cyan-400 bg-cyan-500/25 text-cyan-200 shadow-[0_0_10px_rgba(34,211,238,0.3)]' : 'border-slate-700/80 bg-slate-800/70 text-slate-300 hover:border-cyan-400/50 hover:text-cyan-200')} title={'Opciones de pista ' + lane.name}>
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={cx('h-3.5 w-3.5 transition-transform duration-200', isOpen && 'rotate-90 text-cyan-300')} aria-hidden="true"><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" /></svg>
</button>
</div>
);
}
function executeDeleteTimelineLane(lane: TimelineLane, target: TimelineLane, deleteClips: boolean) {
    if (deleteClips) {
      if (lane.kind === 'audio') setAudioTracks((prev) => prev.filter((x) => x.laneId !== lane.id));
      else if (lane.kind === 'image') setImageOverlays((prev) => prev.filter((x) => x.laneId !== lane.id));
      else if (lane.kind === 'video') setVideoOverlays((prev) => prev.filter((x) => x.laneId !== lane.id));
      else setTextOverlays((prev) => prev.filter((x) => x.laneId !== lane.id));
    } else {
      if (lane.kind === 'audio') setAudioTracks((prev) => prev.map((x) => x.laneId === lane.id ? { ...x, laneId: target.id } : x));
      else if (lane.kind === 'image') setImageOverlays((prev) => prev.map((x) => x.laneId === lane.id ? { ...x, laneId: target.id } : x));
      else if (lane.kind === 'video') setVideoOverlays((prev) => prev.map((x) => x.laneId === lane.id ? { ...x, laneId: target.id } : x));
      else setTextOverlays((prev) => prev.map((x) => x.laneId === lane.id ? { ...x, laneId: target.id } : x));
    }
    setTimelineLanes((prev) => {
      const filtered = prev.filter((x) => x.id !== lane.id);
      const prefix = lane.kind === 'subtitle' ? 'SUB' : lane.kind === 'text' ? 'T' : lane.kind === 'audio' ? 'A' : lane.kind === 'image' ? 'I' : 'V';
      let n = 0;
      return filtered.map((x) => x.kind === lane.kind ? { ...x, name: `${prefix}${lane.kind === 'video' ? ++n + 1 : ++n}` } : x);
    });
    setActiveLaneIds((prev) => ({ ...prev, [lane.kind]: prev[lane.kind] === lane.id ? target.id : prev[lane.kind] }));
    showToast(`🗑️ Pista ${lane.name} eliminada`, 'info');
  }

  function deleteTimelineLane(laneId: string) {
    const lane = timelineLanes.find((x) => x.id === laneId); if (!lane) return;
    const siblings = timelineLanes.filter((x) => x.kind === lane.kind);
    if (siblings.length <= 1) { showToast('⚠️ Tiene que quedar al menos una pista de cada tipo', 'warn'); return; }
    const target = siblings.find((x) => x.id !== laneId)!;
    const items = lane.kind === 'audio' ? audioTracks.filter((x) => x.laneId === laneId) : lane.kind === 'image' ? imageOverlays.filter((x) => x.laneId === laneId) : lane.kind === 'video' ? videoOverlays.filter((x) => x.laneId === laneId) : textOverlays.filter((x) => x.laneId === laneId);
    if (items.length > 0) {
      setConfirmDialog({
        icon: '🗑️',
        title: `Eliminar pista ${lane.name}`,
        message: 'Tienes clips en esta pista, ¿estás seguro que quieres eliminarla?',
        detail: `Contiene ${items.length} ${items.length === 1 ? 'clip' : 'clips'} que también se eliminarán de la línea de tiempo (podés deshacer con Ctrl+Z).`,
        confirmLabel: 'Sí, eliminar pista',
        danger: true,
        onConfirm: () => {
          setConfirmDialog(null);
          executeDeleteTimelineLane(lane, target, true);
        },
      });
      return;
    }
    executeDeleteTimelineLane(lane, target, false);
  }
  function selectAndSeek(id: string) { selectOnly(id, 'clip'); }

  // ===== ARCHIVO DE PROYECTO PORTABLE .cpedia =====
// Guarda la arquitectura completa (timeline, edits, pistas, carriles, settings)
// y un manifiesto de medios SIN copiar los blobs. Al abrir, cada medio se
// resuelve: caché del navegador → re-vínculo por nombre+peso → modo sin archivo.
// ===== .CPEDIA: MEDIOS GENERADOS EMBEBIDOS =====
// Los exports de Title/Opening Studio, stickers, SFX y comentarios nacen
// dentro del navegador: su única copia durable es IndexedDB. Un .cpedia
// abierto en otra máquina no tendría qué re-vincular para ellos, así que
// viajan embebidos en base64 con techo por pieza y por archivo: el resto
// (filmaciones, música propia) sigue siendo referencia liviana.
const CPEDIA_EMBED_MAX_BYTES = 15 * 1024 * 1024;
const CPEDIA_EMBED_TOTAL_BYTES = 40 * 1024 * 1024;
function blobToDataUrl(b: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const fr = new FileReader();
    fr.onload = () => resolve(String(fr.result));
    fr.onerror = () => reject(fr.error || new Error('no se pudo leer el blob'));
    fr.readAsDataURL(b);
  });
}
async function saveCpediaFile() {
  if (exporting) return;
  const ids = new Map<string, CpediaAsset['kind']>();
  // Orden y guarda: un assetId compartido (clip ↔ capa ↔ pista de audio
  // vinculada/liberada) se registra UNA sola vez, con el nombre del archivo
  // que realmente existe en disco. Antes el loop de audio pisaba al del clip
  // y el modal pedía "Audio de X.mp4", un archivo que nadie tiene.
  clips.forEach((c) => { if (c.assetId) ids.set(c.assetId, 'video'); });
  videoOverlays.forEach((v) => { if (v.assetId && !ids.has(v.assetId)) ids.set(v.assetId, 'layer'); });
  imageOverlays.forEach((i) => { if (i.assetId && !ids.has(i.assetId)) ids.set(i.assetId, 'image'); });
  audioTracks.forEach((a) => { if (a.assetId && !ids.has(a.assetId)) ids.set(a.assetId, 'audio'); });
  const assets: CpediaAsset[] = [];
  let embedBudget = CPEDIA_EMBED_TOTAL_BYTES;
  for (const [id, kind] of ids) {
    const nm = kind === 'video' ? clips.find((c) => c.assetId === id)?.name
      : kind === 'image' ? imageOverlays.find((x) => x.assetId === id)?.name
      : kind === 'audio' ? audioTracks.find((x) => x.assetId === id)?.name
      : videoOverlays.find((x) => x.assetId === id)?.name;
    const du = kind === 'video' ? (clips.find((c) => c.assetId === id)?.duration ?? null)
      : kind === 'audio' ? (audioTracks.find((x) => x.assetId === id)?.duration ?? null) : null;
    let size: number | null = null;
    let embed: string | undefined;
    const gn = kind === 'video' ? clips.find((c) => c.assetId === id)?.gen
      : kind === 'image' ? imageOverlays.find((x) => x.assetId === id)?.gen
      : kind === 'audio' ? audioTracks.find((x) => x.assetId === id)?.gen
      : videoOverlays.find((x) => x.assetId === id)?.gen;
    try {
      const b = await getAsset(id);
      size = b ? b.size : null;
      if (gn && b && b.size <= CPEDIA_EMBED_MAX_BYTES && embedBudget >= b.size) {
        embed = await blobToDataUrl(b);
        embedBudget -= b.size;
      }
    } catch (e) {}
    assets.push({ id, kind, name: nm || 'medio', size, duration: du, generated: !!gn, embed });
  }
  const base = exportSettings.filename || 'clipedia_proyecto';
  const doc = buildCpediaDoc({
    name: base,
    settings: exportSettings,
    lanes: { timelineLanes, activeLaneIds, mainLaneVolume },
    project: { clips, imageOverlays, textOverlays, audioTracks, videoOverlays },
    assets,
  });
  downloadCpedia(base + '.cpedia', serializeCpedia(doc));
  showToast(PJ.toastSaved.replace('{n}', String(assets.length)), 'info', 6000);
}
async function onCpediaFilePicked(e: React.ChangeEvent<HTMLInputElement>) {
  const f = e.target.files?.[0];
  e.target.value = '';
  if (!f) return;
  const text = await f.text();
  const res = parseCpedia(text);
  if (!res.ok) { showToast('⚠️ ' + res.error, 'warn', 7000); return; }
  const doc = res.doc;
  // Primero se restauran los medios que vienen embebidos (títulos, openings,
  // stickers…): se escriben en IndexedDB bajo su assetId original, y recién
  // después se mira qué quedó faltando.
  for (const a of doc.assets) {
    if (!a.embed) continue;
    try {
      const ya = await getAsset(a.id).catch(() => null);
      if (ya) continue;
      const r2 = await fetch(a.embed);
      const bl = await r2.blob();
      await putAsset(a.id, bl);
    } catch (e) { console.warn('[cpedia] no se pudo restaurar el medio embebido', a.name, e); }
  }
  const missing: CpediaAsset[] = [];
  for (const a of doc.assets) {
    const b = await getAsset(a.id).catch(() => null);
    if (!b) missing.push(a);
  }
  cpediaPendingRef.current = doc;
  if (!missing.length) { await applyCpediaDoc(doc, []); return; }
  setCpediaResolvedIds([]);
  setCpediaMissing(missing);
  showToast(PJ.toastRead.replace('{n}', String(missing.length)), 'info', 5000);
}
async function relinkFiles(files: FileList | File[]) {
  const miss = cpediaMissing || [];
  const resolved: string[] = [];
  let warned = 0;
  for (const f of Array.from(files)) {
    const entry = miss.find((a) => !resolved.includes(a.id) && fileMatchesAsset(f, a));
    if (!entry) continue;
    if (fileMatchesAsset(f, entry) === 'name') warned++;
    await putAsset(entry.id, f);
    resolved.push(entry.id);
  }
  if (resolved.length) setCpediaResolvedIds((prev) => Array.from(new Set(prev.concat(resolved))));
  showToast(resolved.length ? PJ.toastRelinked.replace('{n}', String(resolved.length)) + (warned ? ' · ' + warned + ' ' + PJ.toastRelinkWarn : '') : PJ.toastNoMatch, resolved.length ? 'info' : 'warn', 5000);
}
async function finishCpediaLoad() {
  const doc = cpediaPendingRef.current;
  if (!doc) return;
  const still = (cpediaMissing || []).filter((a) => !cpediaResolvedIds.includes(a.id)).map((a) => a.id);
  setCpediaMissing(null);
  cpediaPendingRef.current = null;
  await applyCpediaDoc(doc, still);
}
async function applyCpediaDoc(doc: CpediaDoc, offlineIds: string[]) {
  const off = new Set(offlineIds);
  const rc: Clip[] = []; const ri: ImageOverlay[] = []; const ra: AudioTrack[] = []; const rv: VideoOverlay[] = [];
  let linked = 0;
  for (const raw of doc.project.clips) {
    const c = raw as Clip;
    const blob = c.assetId && !off.has(c.assetId) ? await getAsset(c.assetId).catch(() => null) : null;
    if (blob) {
      c.url = URL.createObjectURL(blob);
      clipBlobMap.set(c.id, blob);
      if (c.bytes == null) c.bytes = blob.size;
      if (proxiesEnabled && c.assetId && !proxyUrlMap.has(c.assetId)) {
        const pb = await getAsset('proxy:v2:' + c.assetId);
        if (pb) proxyUrlMap.set(c.assetId, URL.createObjectURL(pb));
        else enqueueProxy(c.assetId, c.url);
      }
      linked++;
    } else c.url = '';
    rc.push(c);
  }
  for (const raw of doc.project.imageOverlays) {
    const img = raw as ImageOverlay;
    const blob = img.assetId && !off.has(img.assetId) ? await getAsset(img.assetId).catch(() => null) : null;
    if (blob) { img.url = URL.createObjectURL(blob); linked++; } else img.url = OFFLINE_IMAGE;
    ri.push(img);
  }
  for (const raw of doc.project.audioTracks) {
    const a = raw as AudioTrack;
    const blob = a.assetId && !off.has(a.assetId) ? await getAsset(a.assetId).catch(() => null) : null;
    if (blob) {
      a.url = URL.createObjectURL(blob); linked++;
      const dec = await decodeAudioBlob(blob);
      if (dec) audioDataMap.set(a.id, { channelData: dec.channelData, sampleRate: dec.sampleRate });
    } else a.url = '';
    ra.push(a);
  }
  for (const raw of doc.project.videoOverlays) {
    const v = raw as VideoOverlay;
    const blob = v.assetId && !off.has(v.assetId) ? await getAsset(v.assetId).catch(() => null) : null;
    if (blob) { v.url = URL.createObjectURL(blob); linked++; } else v.url = '';
    rv.push(v);
  }
  const rt = doc.project.textOverlays as TextOverlay[];
  rt.forEach((t) => { if (t.kind === undefined && (t as any).outline === true) t.kind = 'subtitulo'; });
  const laneArr = (doc.lanes && doc.lanes.timelineLanes) as TimelineLane[] | undefined;
  const ai = (doc.lanes && doc.lanes.activeLaneIds) || {};
  const pick = (kind: TimelineLaneKind, fallback: string) => {
    const want = (ai as any)[kind];
    if (want && laneArr && laneArr.some((l) => l.id === want)) return want;
    const found = laneArr && laneArr.find((l) => l.kind === kind);
    return found ? found.id : fallback;
  };
  const st = doc.settings as Partial<ExportSettings> | undefined;
  if (st && st.ratio && RATIO_PRESETS[st.ratio as AspectRatio]) prevRatioRef.current = st.ratio as AspectRatio;
  setClips(rc); setImageOverlays(ri); setTextOverlays(rt); setAudioTracks(ra); setVideoOverlays(rv);
  if (laneArr && laneArr.length) setTimelineLanes(laneArr);
  setActiveLaneIds({ audio: pick('audio', 'audio-1'), image: pick('image', 'image-1'), video: pick('video', 'video-1'), text: pick('text', 'text-1'), subtitle: pick('subtitle', 'subtitle-1') });
  setFocusedLaneId('main');
  if (doc.lanes && typeof doc.lanes.mainLaneVolume === 'number') setMainLaneVolume(doc.lanes.mainLaneVolume);
  if (st) setExportSettings((prev) => Object.assign({}, prev, st));
  setSelectedEventIds([]); setSelectedId(null); setSelectedImageId(null); setSelectedTextId(null); setSelectedAudioId(null); setSelectedVoId(null);
  playheadRef.current = 0; setPlayhead(0); setPlaying(false);
  setWaveformRevision((v) => v + 1);
  const offCount = off.size;
  showToast(PJ.toastLoaded.replace('{n}', String(rc.length + ri.length + ra.length + rv.length + rt.length)).replace('{m}', String(linked)) + (offCount ? PJ.toastOffline.replace('{k}', String(offCount)) : ''), offCount ? 'warn' : 'info', 8000);
}
function executeNewProject() {
    applyingRef.current = true;
    setClips([]); setImageOverlays([]); setTextOverlays([]); setAudioTracks([]); setVideoOverlays([]); setTimelineLanes(DEFAULT_TIMELINE_LANES); setActiveLaneIds({ audio: 'audio-1', image: 'image-1', video: 'video-1', text: 'text-1', subtitle: 'subtitle-1' }); setSelectedEventIds([]);
    setSelectedId(null); setSelectedImageId(null); setSelectedTextId(null); setSelectedAudioId(null); setSelectedVoId(null);
    setPlayhead(0); playheadRef.current = 0;
    historyPast.current = []; historyFuture.current = []; lastSnapshotRef.current = '';
    setHistVersion((v) => v + 1);
    clearProject().catch(() => {});
    setTimeout(() => { applyingRef.current = false; }, 80);
    showToast('🆕 Proyecto nuevo listo', 'info');
  }

  function newProject() {
    const hasContent = clips.length > 0 || imageOverlays.length > 0 || textOverlays.length > 0 || audioTracks.length > 0 || videoOverlays.length > 0;
    if (!hasContent) {
      executeNewProject();
      return;
    }
    setConfirmDialog({
      icon: '🆕',
      title: 'Empezar proyecto nuevo',
      message: '¿Estás seguro que quieres empezar un proyecto desde cero?',
      detail: 'Se limpiará toda la línea de tiempo actual y se reemplazará el autoguardado de tu navegador.',
      confirmLabel: 'Sí, crear nuevo',
      danger: true,
      onConfirm: () => {
        setConfirmDialog(null);
        executeNewProject();
      },
    });
  }

  function splitAtPlayhead() {
    const currentTime = playheadRef.current;
    if (selectedId) {
      const { index, localFile } = locateVideo(currentTime, clipsRef.current, videoStartsRef.current);
      const clip = clipsRef.current.find((c) => c.id === selectedId);
      if (clip && index >= 0 && clipsRef.current[index].id === selectedId) {
        if (localFile - clip.trimStart >= MIN_LEN && clip.trimEnd - localFile >= MIN_LEN) {
const partA: Clip = { ...clip, id: uid(), trimEnd: localFile, transition: { type: 'none', duration: 0 } };
const partB: Clip = { ...clip, id: uid(), trimStart: localFile };
// Al dividir un clip cambian sus IDs. Compartimos el Blob original con ambos
// fragmentos: no se copia el video ni se vuelve a cargar en memoria.
const originalBlob = clipBlobMap.get(clip.id);
if (originalBlob) {
  clipBlobMap.set(partA.id, originalBlob);
  clipBlobMap.set(partB.id, originalBlob);
}
setClips((prev) => { const next = [...prev]; next.splice(index, 1, partA, partB); return next; });
const lt = audioTracksRef.current.find((t) => t.sourceVideoId === clip.id && !t.released);
if (lt) {
const data = audioDataMap.get(lt.id);
const idA = uid(); const idB = uid();
if (data) { audioDataMap.set(idA, data); audioDataMap.set(idB, data); }
setAudioTracks((prev) => { const idx = prev.findIndex((t) => t.id === lt.id); if (idx < 0) return prev; const next = [...prev];
next.splice(idx, 1, { ...lt, id: idA, sourceVideoId: partA.id }, { ...lt, id: idB, sourceVideoId: partB.id }); return next; });
}

// REGLA FUNDADORA (29/10): si el clip se divide mientras su audio está
// LIBERADO, el lazo se corta ahí mismo: el audio pasa a ser pista
// independiente (chau candadito, chau estados huérfanos). Simple y honesto.
const rel = audioTracksRef.current.find((t) => t.sourceVideoId === clip.id && t.released);
if (rel) {
setAudioTracks((prev) => prev.map((t) => (t.id === rel.id ? { ...t, sourceVideoId: undefined } : t)));
showToast('🔓 El video se dividió: su audio liberado ahora es pista independiente', 'info');
}
        }
      }
    } else if (selectedAudioId) {
const track = audioTracksRef.current.find((t) => t.id === selectedAudioId);
if (track && track.sourceVideoId && !track.released) { showToast('🔗 El audio vinculado se divide con el clip: seleccioná el video y usá Dividir', 'info'); return; }
const g0 = track ? trackGeom(track) : null;
if (track && g0 && currentTime >= g0.start && currentTime < g0.start + g0.duration) {
const localTime = currentTime - g0.start;
if (localTime >= MIN_LEN && g0.duration - localTime >= MIN_LEN) {
          const rawData = audioDataMap.get(track.id);
          const partA: AudioTrack = { ...track, id: uid(), duration: localTime };
const partB: AudioTrack = { ...track, id: uid(), start: currentTime, duration: g0.duration - localTime, offset: g0.offset + localTime };
          if (rawData) { audioDataMap.set(partA.id, { ...rawData }); audioDataMap.set(partB.id, { ...rawData }); }
          setAudioTracks((prev) => { const idx = prev.findIndex((t) => t.id === track.id); if (idx >= 0) { const next = [...prev]; next.splice(idx, 1, partA, partB); return next; } return prev; });
        }
      }
    } else if (selectedImageId) {
      const img = imageOverlaysRef.current.find((t) => t.id === selectedImageId);
      if (img && currentTime >= img.start && currentTime < img.end) {
        const localTime = currentTime - img.start;
        if (localTime >= MIN_OVERLAY_LEN && img.end - currentTime >= MIN_OVERLAY_LEN) {
          const partA: ImageOverlay = { ...img, id: uid(), end: currentTime };
          const partB: ImageOverlay = { ...img, id: uid(), start: currentTime };
          setImageOverlays((prev) => { const idx = prev.findIndex((t) => t.id === img.id); if (idx >= 0) { const next = [...prev]; next.splice(idx, 1, partA, partB); return next; } return prev; });
        }
      }
    } else if (selectedTextId) {
      const txt = textOverlaysRef.current.find((t) => t.id === selectedTextId);
      if (txt && currentTime >= txt.start && currentTime < txt.end) {
        const localTime = currentTime - txt.start;
        if (localTime >= MIN_OVERLAY_LEN && txt.end - currentTime >= MIN_OVERLAY_LEN) {
          const partA: TextOverlay = { ...txt, id: uid(), end: currentTime };
          const partB: TextOverlay = { ...txt, id: uid(), start: currentTime };
          setTextOverlays((prev) => { const idx = prev.findIndex((t) => t.id === txt.id); if (idx >= 0) { const next = [...prev]; next.splice(idx, 1, partA, partB); return next; } return prev; });
        }
      }
    }
  }

  // ===== COPIAR, PEGAR, DUPLICAR Y MENÚ CONTEXTUAL =====
  function copySelected(explicitType?: 'clip' | 'image' | 'text' | 'video' | 'audio', explicitId?: string) {
    const tType = explicitType || (selectedId ? 'clip' : selectedImageId ? 'image' : selectedTextId ? 'text' : selectedVoId ? 'video' : selectedAudioId ? 'audio' : null);
    const tId = explicitId || selectedId || selectedImageId || selectedTextId || selectedVoId || selectedAudioId;
    if (!tType || !tId) {
      showToast('⚠️ Seleccioná primero un clip de la timeline para copiar', 'warn');
      return;
    }
    if (tType === 'clip') {
      const c = clipsRef.current.find((x) => x.id === tId);
      if (!c) return;
      setClipboardItem({ kind: 'clip', data: { ...c } });
      showToast(`📋 Video "${c.name}" copiado`, 'info', 2200);
    } else if (tType === 'image') {
      const img = imageOverlaysRef.current.find((x) => x.id === tId);
      if (!img) return;
      setClipboardItem({ kind: 'image', data: { ...img } });
      showToast(`📋 Imagen "${img.name}" copiada`, 'info', 2200);
    } else if (tType === 'text') {
      const txt = textOverlaysRef.current.find((x) => x.id === tId);
      if (!txt) return;
      setClipboardItem({ kind: 'text', data: { ...txt, words: txt.words ? txt.words.map((w) => ({ ...w })) : undefined } });
      showToast(`📋 ${txt.kind === 'subtitulo' ? 'Subtítulo' : t('studio.pasteText')} copiado`, 'info', 2200);
    } else if (tType === 'video') {
      const vo = videoOverlaysRef.current.find((x) => x.id === tId);
      if (!vo) return;
      setClipboardItem({ kind: 'video', data: { ...vo } });
      showToast(`📋 Superposición "${vo.name}" copiada`, 'info', 2200);
    } else if (tType === 'audio') {
      const aud = audioTracksRef.current.find((x) => x.id === tId);
      if (!aud) return;
      const g = trackGeom(aud);
      setClipboardItem({ kind: 'audio', data: { ...aud, start: g.start, duration: g.duration, offset: g.offset } });
      showToast(`📋 Audio "${aud.name}" copiado`, 'info', 2200);
    }
    setCtxMenu(null);
  }

  function pasteClipboard(opts?: { targetTime?: number; targetLaneKind?: TimelineLaneKind | 'main'; targetLaneId?: string }) {
    if (!clipboardItem) {
      showToast('⚠️ El portapapeles está vacío (copiá un clip primero)', 'warn');
      return;
    }
    const desiredTime = Math.max(0, opts?.targetTime ?? playheadRef.current);

    if (clipboardItem.kind === 'clip') {
      const srcClip = clipboardItem.data;
      const newClipId = uid();
      const cloned: Clip = { ...srcClip, id: newClipId };
      const origBlob = clipBlobMap.get(srcClip.id);
      if (origBlob) clipBlobMap.set(newClipId, origBlob);
      const rawAud = audioDataMap.get(srcClip.id);
      if (rawAud) audioDataMap.set(newClipId, rawAud);

      // Insertar después del clip donde está el tiempo objetivo (o al final de V1)
      const loc = locateVideo(desiredTime, clipsRef.current, videoStartsRef.current);
      const insertIdx = clipsRef.current.length === 0 ? 0 : loc.index + 1;
      setClips((prev) => {
        const next = [...prev];
        next.splice(insertIdx, 0, cloned);
        return next;
      });

      // Si el clip original tenía audio vinculado, creamos también su pista de audio vinculada
      const linkedOrig = audioTracksRef.current.find((t) => t.sourceVideoId === srcClip.id);
      if (linkedOrig || srcClip.hasAudio) {
        const newTrackId = uid();
        const audData = (linkedOrig && audioDataMap.get(linkedOrig.id)) || rawAud;
        if (audData) audioDataMap.set(newTrackId, audData);
        const targetAudLane =
          (opts?.targetLaneKind === 'audio' && opts.targetLaneId) ||
          (linkedOrig?.laneId && timelineLanes.some((l) => l.id === linkedOrig.laneId) ? linkedOrig.laneId : activeLaneIds.audio);
        const newLinked: AudioTrack = {
          id: newTrackId,
          assetId: srcClip.assetId,
          name: linkedOrig?.name || `Audio de ${srcClip.name}`,
          url: srcClip.url,
          duration: srcClip.duration,
          offset: 0,
          start: 0,
          volume: linkedOrig?.volume ?? 1,
          fadeIn: linkedOrig?.fadeIn ?? 0,
          fadeOut: linkedOrig?.fadeOut ?? 0,
          muted: linkedOrig?.muted ?? false,
          peaks: audData ? getPeaksForSegment(newTrackId, 0, srcClip.duration) : (linkedOrig?.peaks || Array(WAVEFORM_SAMPLES).fill(0)),
          sourceVideoId: newClipId,
          released: false,
          laneId: targetAudLane,
        };
        setAudioTracks((prev) => [...prev, newLinked]);
      }
      selectOnly(newClipId, 'clip');
      showToast(`📥 Video "${cloned.name}" pegado en V1`, 'info');
      setCtxMenu(null);
      return;
    }

    if (clipboardItem.kind === 'image') {
      const srcImg = clipboardItem.data;
      const dur = Math.max(MIN_OVERLAY_LEN, srcImg.end - srcImg.start);
      const destLane =
        opts?.targetLaneKind === 'image' && opts.targetLaneId
          ? opts.targetLaneId
          : activeLaneIds.image || srcImg.laneId || 'image-1';
      const sibs = getSiblingsIntervals('image', destLane, new Set());
      const { start: s0 } = resolveMagneticSlot(desiredTime, dur, sibs, [desiredTime, playheadRef.current], 0.05);
      const laneIdx = Math.max(0, laneList('image').findIndex((l) => l.id === destLane));
      const newImg: ImageOverlay = { ...srcImg, id: uid(), start: s0, end: s0 + dur, laneId: destLane, lane: laneIdx };
      setImageOverlays((prev) => [...prev, newImg]);
      selectOnly(newImg.id, 'image');
      const laneName = timelineLanes.find((l) => l.id === destLane)?.name || 'I1';
      showToast(`📥 Imagen pegada en ${laneName} (${formatTime(s0)})`, 'info');
    } else if (clipboardItem.kind === 'text') {
      const srcTxt = clipboardItem.data;
      const dur = Math.max(MIN_OVERLAY_LEN, srcTxt.end - srcTxt.start);
      const isSub = opts?.targetLaneKind === 'subtitle' ? true : opts?.targetLaneKind === 'text' ? false : srcTxt.kind === 'subtitulo';
      const fam: TimelineLaneKind = isSub ? 'subtitle' : 'text';
      const destLane =
        (opts?.targetLaneKind === 'text' || opts?.targetLaneKind === 'subtitle') && opts.targetLaneId
          ? opts.targetLaneId
          : activeLaneIds[fam] || srcTxt.laneId || (isSub ? 'subtitle-1' : 'text-1');
      const sibs = getSiblingsIntervals('text', destLane, new Set());
      const { start: s0 } = resolveMagneticSlot(desiredTime, dur, sibs, [desiredTime, playheadRef.current], 0.05);
      const shift = s0 - srcTxt.start;
      const newTxt: TextOverlay = {
        ...srcTxt,
        id: uid(),
        kind: isSub ? 'subtitulo' : 'texto',
        laneId: destLane,
        start: s0,
        end: s0 + dur,
        words: srcTxt.words ? srcTxt.words.map((w) => ({ ...w, start: w.start + shift, end: w.end + shift })) : undefined,
      };
      setTextOverlays((prev) => [...prev, newTxt]);
      selectOnly(newTxt.id, 'text');
      const laneName = timelineLanes.find((l) => l.id === destLane)?.name || (isSub ? 'SUB1' : 'T1');
      showToast(`📥 ${isSub ? 'Subtítulo' : t('studio.pasteText')} pegado en ${laneName} (${formatTime(s0)})`, 'info');
    } else if (clipboardItem.kind === 'video') {
      const srcVo = clipboardItem.data;
      const dur = Math.max(MIN_OVERLAY_LEN, srcVo.end - srcVo.start);
      const destLane =
        opts?.targetLaneKind === 'video' && opts.targetLaneId
          ? opts.targetLaneId
          : activeLaneIds.video || srcVo.laneId || 'video-1';
      const sibs = getSiblingsIntervals('video', destLane, new Set());
      const { start: s0 } = resolveMagneticSlot(desiredTime, dur, sibs, [desiredTime, playheadRef.current], 0.05);
      const laneIdx = Math.max(0, laneList('video').findIndex((l) => l.id === destLane));
      const newVo: VideoOverlay = { ...srcVo, id: uid(), start: s0, end: s0 + dur, laneId: destLane, lane: laneIdx };
      setVideoOverlays((prev) => [...prev, newVo]);
      selectOnly(newVo.id, 'video');
      const laneName = timelineLanes.find((l) => l.id === destLane)?.name || 'V2';
      showToast(`📥 Superposición pegada en ${laneName} (${formatTime(s0)})`, 'info');
    } else if (clipboardItem.kind === 'audio') {
      const srcAud = clipboardItem.data;
      const dur = Math.max(MIN_OVERLAY_LEN, srcAud.duration);
      const destLane =
        opts?.targetLaneKind === 'audio' && opts.targetLaneId
          ? opts.targetLaneId
          : activeLaneIds.audio || srcAud.laneId || 'audio-1';
      const sibs = getSiblingsIntervals('audio', destLane, new Set());
      const { start: s0 } = resolveMagneticSlot(desiredTime, dur, sibs, [desiredTime, playheadRef.current], 0.05);
      const newAudId = uid();
      const rawData = audioDataMap.get(srcAud.id) || (srcAud.sourceVideoId ? audioDataMap.get(srcAud.sourceVideoId) : undefined);
      if (rawData) audioDataMap.set(newAudId, rawData);
      // Al pegar una copia de audio, nace como pista independiente (liberada) para poder ubicarla en cualquier segundo
      const newAud: AudioTrack = {
        ...srcAud,
        id: newAudId,
        start: s0,
        duration: dur,
        sourceVideoId: undefined,
        released: true,
        laneId: destLane,
      };
      setAudioTracks((prev) => [...prev, newAud]);
      selectOnly(newAudId, 'audio');
      const laneName = timelineLanes.find((l) => l.id === destLane)?.name || 'A1';
      showToast(`📥 Audio pegado en ${laneName} (${formatTime(s0)})`, 'info');
    }
    setCtxMenu(null);
  }

  function duplicateItem(explicitType?: 'clip' | 'image' | 'text' | 'video' | 'audio', explicitId?: string) {
    const tType = explicitType || (selectedId ? 'clip' : selectedImageId ? 'image' : selectedTextId ? 'text' : selectedVoId ? 'video' : selectedAudioId ? 'audio' : null);
    const tId = explicitId || selectedId || selectedImageId || selectedTextId || selectedVoId || selectedAudioId;
    if (!tType || !tId) return;

    if (tType === 'clip') {
      const idx = clipsRef.current.findIndex((x) => x.id === tId);
      if (idx < 0) return;
      const srcClip = clipsRef.current[idx];
      const newClipId = uid();
      const cloned: Clip = { ...srcClip, id: newClipId };
      const origBlob = clipBlobMap.get(srcClip.id);
      if (origBlob) clipBlobMap.set(newClipId, origBlob);
      const rawAud = audioDataMap.get(srcClip.id);
      if (rawAud) audioDataMap.set(newClipId, rawAud);
      setClips((prev) => {
        const next = [...prev];
        next.splice(idx + 1, 0, cloned);
        return next;
      });
      const linkedOrig = audioTracksRef.current.find((t) => t.sourceVideoId === srcClip.id);
      if (linkedOrig) {
        const newTrackId = uid();
        const audData = audioDataMap.get(linkedOrig.id) || rawAud;
        if (audData) audioDataMap.set(newTrackId, audData);
        setAudioTracks((prev) => [...prev, { ...linkedOrig, id: newTrackId, sourceVideoId: newClipId, released: false }]);
      }
      selectOnly(newClipId, 'clip');
      showToast(`📑 Video "${srcClip.name}" duplicado al lado`, 'info');
    } else if (tType === 'image') {
      const img = imageOverlaysRef.current.find((x) => x.id === tId);
      if (!img) return;
      const dur = img.end - img.start;
      const laneId = img.laneId || 'image-1';
      const sibs = getSiblingsIntervals('image', laneId, new Set());
      const { start: s0 } = resolveMagneticSlot(img.end, dur, sibs, [img.end], 0.05);
      const clone: ImageOverlay = { ...img, id: uid(), start: s0, end: s0 + dur };
      setImageOverlays((prev) => [...prev, clone]);
      selectOnly(clone.id, 'image');
      showToast(`📑 Imagen duplicada en ${formatTime(s0)}`, 'info');
    } else if (tType === 'text') {
      const txt = textOverlaysRef.current.find((x) => x.id === tId);
      if (!txt) return;
      const dur = txt.end - txt.start;
      const laneId = txt.laneId || (txt.kind === 'subtitulo' ? 'subtitle-1' : 'text-1');
      const sibs = getSiblingsIntervals('text', laneId, new Set());
      const { start: s0 } = resolveMagneticSlot(txt.end, dur, sibs, [txt.end], 0.05);
      const shift = s0 - txt.start;
      const clone: TextOverlay = {
        ...txt,
        id: uid(),
        start: s0,
        end: s0 + dur,
        words: txt.words ? txt.words.map((w) => ({ ...w, start: w.start + shift, end: w.end + shift })) : undefined,
      };
      setTextOverlays((prev) => [...prev, clone]);
      selectOnly(clone.id, 'text');
      showToast(`📑 ${txt.kind === 'subtitulo' ? 'Subtítulo' : t('studio.pasteText')} duplicado en ${formatTime(s0)}`, 'info');
    } else if (tType === 'video') {
      const vo = videoOverlaysRef.current.find((x) => x.id === tId);
      if (!vo) return;
      const dur = vo.end - vo.start;
      const laneId = vo.laneId || 'video-1';
      const sibs = getSiblingsIntervals('video', laneId, new Set());
      const { start: s0 } = resolveMagneticSlot(vo.end, dur, sibs, [vo.end], 0.05);
      const clone: VideoOverlay = { ...vo, id: uid(), start: s0, end: s0 + dur };
      setVideoOverlays((prev) => [...prev, clone]);
      selectOnly(clone.id, 'video');
      showToast(`📑 Superposición duplicada en ${formatTime(s0)}`, 'info');
    } else if (tType === 'audio') {
      const aud = audioTracksRef.current.find((x) => x.id === tId);
      if (!aud) return;
      const g = trackGeom(aud);
      const laneId = aud.laneId || 'audio-1';
      const sibs = getSiblingsIntervals('audio', laneId, new Set());
      const { start: s0 } = resolveMagneticSlot(g.start + g.duration, g.duration, sibs, [g.start + g.duration], 0.05);
      const newAudId = uid();
      const rawData = audioDataMap.get(aud.id) || (aud.sourceVideoId ? audioDataMap.get(aud.sourceVideoId) : undefined);
      if (rawData) audioDataMap.set(newAudId, rawData);
      const clone: AudioTrack = { ...aud, id: newAudId, start: s0, duration: g.duration, offset: g.offset, sourceVideoId: undefined, released: true };
      setAudioTracks((prev) => [...prev, clone]);
      selectOnly(newAudId, 'audio');
      showToast(`📑 Audio duplicado en ${formatTime(s0)}`, 'info');
    }
    setCtxMenu(null);
  }

  function openTimelineContextMenu(clientX: number, clientY: number, targetEl: HTMLElement) {
    const rect = rulerRef.current?.getBoundingClientRect();
    const timeAtCursor = rect ? Math.max(0, (clientX - rect.left) / ppsRef.current) : playheadRef.current;

    const laneRow = targetEl.closest('[data-lanerow]') as HTMLElement | null;
    let laneKind: TimelineLaneKind | 'main' | undefined;
    let laneId: string | undefined;
    if (laneRow && laneRow.dataset.lanerow) {
      const raw = laneRow.dataset.lanerow;
      const sep = raw.indexOf(':');
      const fam = raw.slice(0, sep);
      const lid = raw.slice(sep + 1);
      if (lid === 'main') {
        laneKind = 'main';
        laneId = 'main';
      } else if (fam === 'subtitle' || fam === 'text' || fam === 'image' || fam === 'video' || fam === 'audio') {
        laneKind = fam;
        laneId = lid;
        setActiveLaneIds((prev) => ({ ...prev, [fam]: lid }));
      }
    }

    const eventEl = targetEl.closest('[data-clip-item]') as HTMLElement | null;
    if (eventEl && eventEl.dataset.clipItem) {
      const [itemType, itemId] = eventEl.dataset.clipItem.split(':') as ['clip' | 'image' | 'text' | 'video' | 'audio', string];
      selectOnly(itemId, itemType);
      setCtxMenu({ x: clientX, y: clientY, target: 'item', itemType, itemId, laneKind, laneId, timeAtCursor });
      return;
    }

    if (laneKind) {
      setCtxMenu({ x: clientX, y: clientY, target: 'lane', laneKind, laneId, timeAtCursor });
    }
  }

  function deleteSelected() {
    const ids = new Set(selectedEventIds);
    if (ids.size > 1) {
      const removedClipIds = new Set(clips.filter((c) => ids.has(c.id)).map((c) => c.id));
      setClips((prev) => prev.filter((c) => !ids.has(c.id)));
      setImageOverlays((prev) => prev.filter((x) => !ids.has(x.id)));
      setTextOverlays((prev) => prev.filter((x) => !ids.has(x.id)));
      setVideoOverlays((prev) => prev.filter((x) => !ids.has(x.id)));
      setAudioTracks((prev) => prev.filter((x) => !ids.has(x.id) && !(x.sourceVideoId && removedClipIds.has(x.sourceVideoId) && !x.released)).map((x) => x.sourceVideoId && removedClipIds.has(x.sourceVideoId) ? { ...x, sourceVideoId: undefined } : x));
      setSelectedEventIds([]); setSelectedId(null); setSelectedImageId(null); setSelectedTextId(null); setSelectedAudioId(null); setSelectedVoId(null);
      showToast(`🗑️ ${ids.size} elementos eliminados`, 'info');
      return;
    }
    if (selectedAudioId) { setAudioTracks((prev) => prev.filter((a) => a.id !== selectedAudioId)); setSelectedAudioId(null); }
    else if (selectedImageId) { setImageOverlays((prev) => prev.filter((a) => a.id !== selectedImageId)); setSelectedImageId(null); }
    else if (selectedTextId) { setTextOverlays((prev) => prev.filter((a) => a.id !== selectedTextId)); setSelectedTextId(null); }
    else if (selectedVoId) { setVideoOverlays((prev) => prev.filter((a) => a.id !== selectedVoId)); setSelectedVoId(null); }
    else if (selectedId) {
      const cid = selectedId;
      const hadRel = audioTracksRef.current.some((t) => t.sourceVideoId === cid && t.released);
      setClips((prev) => prev.filter((c) => c.id !== cid));
      setAudioTracks((prev) => prev.filter((t) => !(t.sourceVideoId === cid && !t.released)).map((t) => (t.sourceVideoId === cid ? { ...t, sourceVideoId: undefined } : t)));
      if (hadRel) showToast('🔓 El video se borró: su audio liberado quedó como pista independiente', 'info');
      setSelectedId(null);
    }
    setSelectedEventIds([]);
  }

  function startTimelinePan(e: React.PointerEvent<HTMLDivElement>) {
    // El gesto de un dedo queda reservado al desplazamiento táctil nativo.
    if (e.pointerType === 'touch' || e.button !== 0) return;
    const target = e.target as HTMLElement;
    // Solo se inicia desde el fondo de una pista, nunca desde un clip, botón o regla.
    if (!target.closest('[data-lanerow]')) return;
    if (target.closest('[data-lane-controls], [data-timeline-ui], button, input, select, textarea, [data-timeline-event]')) return;
    const container = timelineScrollRef.current;
    if (!container) return;
    e.preventDefault();
    timelinePanRef.current = { pointerId: e.pointerId, startX: e.clientX, startY: e.clientY, scrollLeft: container.scrollLeft, scrollTop: container.scrollTop, moved: false };
    try { container.setPointerCapture(e.pointerId); } catch {}
    setTimelinePanning(true);
  }
  function moveTimelinePan(e: React.PointerEvent<HTMLDivElement>) {
    const drag = timelinePanRef.current; const container = timelineScrollRef.current;
    if (!drag || !container || drag.pointerId !== e.pointerId) return;
    const dx = e.clientX - drag.startX; const dy = e.clientY - drag.startY;
    if (!drag.moved && Math.hypot(dx, dy) < 3) return;
    drag.moved = true;
    e.preventDefault();
    container.scrollLeft = drag.scrollLeft - dx;
    container.scrollTop = drag.scrollTop - dy;
  }
  function endTimelinePan(e?: React.PointerEvent<HTMLDivElement>) {
    const drag = timelinePanRef.current;
    if (!drag || (e && drag.pointerId !== e.pointerId)) return;
    const container = timelineScrollRef.current;
    try { if (container?.hasPointerCapture(drag.pointerId)) container.releasePointerCapture(drag.pointerId); } catch {}
    timelinePanRef.current = null;
    setTimelinePanning(false);
  }

  function timeFromPointer(e: React.PointerEvent) { const rect = rulerRef.current?.getBoundingClientRect(); if (!rect) return 0; return (e.clientX - rect.left) / pps; }
  function reorderToPointer(e: React.PointerEvent, dragId: string, selectedGroupIds: string[]) {
    const t = timeFromPointer(e); const list = clipsRef.current;
    // El grupo se captura al iniciar el arrastre: no depende de que Shift siga presionado
    // ni de que React haya actualizado todavía el estado de selección.
    const groupIds = selectedGroupIds.includes(dragId) ? selectedGroupIds : [dragId];
    const draggedGroup = list.filter((c) => groupIds.includes(c.id)); if (!draggedGroup.length) return;
    const others = list.filter((c) => !groupIds.includes(c.id)); let acc = 0; let idx = others.length;
    for (let i = 0; i < others.length; i++) { const len = effLen(others[i]); if (t < acc + len / 2) { idx = i; break; } acc += len; }
    const next = [...others]; next.splice(idx, 0, ...draggedGroup);
    const same = next.length === list.length && next.every((c, i) => c.id === list[i].id);
    if (!same) {
      setClips(next);
// El audio vinculado sigue al clip automáticamente (geometría derivada);
// el liberado conserva su posición manual.
    }
  }
  // ===== V1 ⇄ V2: el mismo material cambia de naturaleza al soltarlo =====
  // ===== V1 ⇄ V2: el material cambia de naturaleza y su audio imantado viaja con él =====
  async function convertMainClipToOverlay(clipId: string, laneId: string, desiredTime: number) {
    const c = clipsRef.current.find((x) => x.id === clipId);
    if (!c) return;
    const pesoClip = c.bytes ?? clipBlobMap.get(c.id)?.size ?? 0;
    if (pesoClip > EXTRACT_THRESHOLD) {
      showToast(`⚠️ "${c.name}" pesa ${(pesoClip / 1073741824).toFixed(2)} GB: las capas se cargan enteras en memoria al exportar. Los archivos grandes viven en V1, que los lee por fragmentos.`, 'warn', 10000);
      return;
    }
    const span = Math.max(MIN_OVERLAY_LEN, c.trimEnd - c.trimStart);
    const sibs = getSiblingsIntervals('video', laneId, new Set());
    const { start } = resolveMagneticSlot(Math.max(0, desiredTime), span, sibs, [0, playheadRef.current, ...videoStartsRef.current], 10 / pps);
    const meta = await probeVideoMeta(c.url);
    const laneIdx = Math.max(0, laneList('video').findIndex((l) => l.id === laneId));
    const linked = audioTracksRef.current.find((t) => t.sourceVideoId === c.id && !t.released);
    const voId = uid();
    // El PCM queda guardado bajo el id de la capa: el viaje de vuelta no re-decodifica.
    if (linked) {
      const raw = audioDataMap.get(linked.id) || audioDataMap.get(c.id);
      if (raw) audioDataMap.set(voId, raw);
    }
    const vo: VideoOverlay = {
      id: voId, assetId: c.assetId, name: c.name, url: c.url,
      start, end: start + span, offset: c.trimStart,
      x: REF_WIDTH * 0.5, y: REF_HEIGHT * 0.5, size: 100,
      rotate: c.rotate, fadeIn: c.fadeIn, fadeOut: c.fadeOut,
      muted: linked ? linked.muted : c.muted,
      volume: linked ? linked.volume : (c.volume ?? 1),
      shape: 'none', hasAudio: linked ? true : c.hasAudio,
      srcW: meta.width || 16, srcH: meta.height || 9, laneId, lane: laneIdx,
    };
    setClips((prev) => prev.filter((x) => x.id !== c.id));
    setVideoOverlays((prev) => [...prev, vo]);
    // La pista imantada desaparece: ahora el audio vive dentro de la capa.
    // Las liberadas siguen siendo independientes por decisión del usuario.
    setAudioTracks((prev) => prev
      .filter((t) => !(t.sourceVideoId === c.id && !t.released))
      .map((t) => (t.sourceVideoId === c.id ? { ...t, sourceVideoId: undefined } : t)));
    selectOnly(vo.id, 'video');
    requestAnimationFrame(() => seek(start + 0.02));
    const laneName = timelineLanes.find((l) => l.id === laneId)?.name || 'V2';
    showToast(linked
      ? `🎞️ "${c.name}" ahora es capa en ${laneName} · su audio viaja integrado en la capa`
      : `🎞️ "${c.name}" ahora es capa en ${laneName}`, 'info', 5200);
  }

  async function convertOverlayToMainClip(voId: string, desiredTime: number) {
    const vo = videoOverlaysRef.current.find((v) => v.id === voId);
    if (!vo) return;
    const span = Math.max(MIN_LEN, vo.end - vo.start);
    const asset = vo.assetId ? await getAsset(vo.assetId).catch(() => null) : null;
    const meta = await probeVideoMeta(vo.url);
    const fileDur = meta.duration > 0 && Number.isFinite(meta.duration) ? meta.duration : vo.offset + span;
    const trimStart = clamp(vo.offset, 0, Math.max(0, fileDur - MIN_LEN));
    const trimEnd = clamp(vo.offset + span, trimStart + MIN_LEN, fileDur);
    const stashed = audioDataMap.get(vo.id);
    const heavy = (asset?.size ?? 0) > SKIP_HEAVY_BYTES;
    const dec = stashed || heavy ? null : await extractAudioFromVideo(vo.url);
    const raw = stashed || (dec ? { channelData: dec.channelData, sampleRate: dec.sampleRate } : null);
    const willLink = vo.hasAudio !== false && (!!raw || heavy || vo.hasAudio === true);
    const newId = uid();
    if (asset) clipBlobMap.set(newId, asset);
    const clip: Clip = {
      id: newId, assetId: vo.assetId, name: vo.name, url: vo.url,
      duration: fileDur, trimStart, trimEnd, rotate: vo.rotate, speed: 1,
      fadeIn: vo.fadeIn, fadeOut: vo.fadeOut,
      muted: willLink ? true : false,
      volume: vo.volume ?? 1, cropX: 0.5, cropY: 0.5,
      hasAudio: vo.hasAudio === false ? false : true,
      bytes: asset?.size, transition: { type: 'none', duration: 0 },
    };
    const loc = locateVideo(Math.max(0, desiredTime), clipsRef.current, videoStartsRef.current);
    const insertIdx = clipsRef.current.length === 0 ? 0 : loc.index + 1;
    const nextClips = [...clipsRef.current];
    nextClips.splice(insertIdx, 0, clip);
    let acc = 0;
    for (let i = 0; i < insertIdx; i++) {
      const tr = nextClips[i].transition;
      const d = tr && tr.type !== 'none'
        ? clamp(tr.duration, 0, Math.min(effLen(nextClips[i]), effLen(nextClips[i + 1])))
        : 0;
      acc += effLen(nextClips[i]) - d;
    }
    setVideoOverlays((prev) => prev.filter((v) => v.id !== voId));
    setClips(nextClips);
    // El audio reaparece imantado al clip, con el volumen y el mute que traía la capa.
    if (willLink) {
      const tid = uid();
      if (raw) audioDataMap.set(tid, raw);
      setAudioTracks((prev) => [...prev, {
        id: tid, assetId: vo.assetId, name: `Audio de ${vo.name}`, url: vo.url,
        duration: fileDur, offset: 0, start: 0,
        volume: vo.volume ?? 1, fadeIn: 0, fadeOut: 0, muted: vo.muted,
        peaks: raw ? getPeaksForSegment(tid, 0, fileDur) : Array(WAVEFORM_SAMPLES).fill(0),
        sourceVideoId: newId, released: false, laneId: activeLaneIds.audio,
      }]);
    }
    selectOnly(newId, 'clip');
    requestAnimationFrame(() => seek(acc + 0.02));
    showToast(`🎬 "${vo.name}" volvió a V1${willLink ? ' · su audio reaparece imantado en la pista' : ''}`, 'info', 5200);
  }

  function laneRectFromKey(laneKey: string) {
    const row = document.querySelector('[data-lanerow="' + laneKey + '"]') as HTMLElement | null;
    if (!row) return null;
    const r = row.getBoundingClientRect();
    return { laneKey, l: r.left, t: r.top, w: r.width, h: r.height };
  }

  // El navegador oculta los File durante dragover, pero Chromium expone la entrada
  // del sistema de archivos: alcanza para leer el peso antes de soltar. Si no se
  // puede, la pista avisa el límite en ámbar y el desvío a V1 ocurre igual al soltar.
  function probeDragSizes(e: React.DragEvent) {
    const items = Array.from(e.dataTransfer.items || []).filter((i) => i.kind === 'file');
    const sig = items.length + '|' + items.map((i) => i.type).join(',');
    if (dragSizeProbeRef.current.sig === sig) return;
    dragSizeProbeRef.current = { sig, maxBytes: null };
    const entries: any[] = [];
    for (const it of items) {
      try { const en = (it as any).webkitGetAsEntry?.(); if (en && en.isFile) entries.push(en); } catch {}
    }
    if (!entries.length) return;
    let remaining = entries.length;
    let max = 0;
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      if (dragSizeProbeRef.current.sig !== sig) return;
      dragSizeProbeRef.current = { sig, maxBytes: max > 0 ? max : null };
      setDragProbeTick((v) => v + 1);
    };
    const timer = window.setTimeout(finish, 700);
    const one = () => { remaining -= 1; if (remaining <= 0) finish(); };
    for (const en of entries) {
      try { en.file((f: File) => { max = Math.max(max, f.size || 0); one(); }, one); }
      catch { one(); }
    }
  }

  function hasFiles(e: React.DragEvent) { return Array.from(e.dataTransfer.types).includes('Files'); }

  // Qué clase de archivo viene en el arrastre (los MIME se leen en dragover; los File sólo en drop).
  function dragKinds(e: React.DragEvent) {
    const types = Array.from(e.dataTransfer.items || []).filter((i) => i.kind === 'file').map((i) => i.type || '');
    if (!types.length || types.every((t) => !t)) return { video: true, image: true, audio: true, any: true };
    return {
      video: types.some((t) => t.startsWith('video/')),
      image: types.some((t) => t.startsWith('image/')),
      audio: types.some((t) => t.startsWith('audio/')),
      any: false,
    };
  }

  function fileLaneAccepts(laneKey: string, k: { video: boolean; image: boolean; audio: boolean; any: boolean }) {
    const fam = laneKey.slice(0, laneKey.indexOf(':'));
    if (k.any) return fam === 'video' || fam === 'image' || fam === 'audio';
    if (fam === 'video') return k.video;
    if (fam === 'image') return k.image;
    if (fam === 'audio') return k.audio;
    return false;
  }

  // Familias válidas para un clip que YA vive en la timeline (texto ↔ subtítulo sigue permitido).
  function dragAcceptsLane(type: 'text' | 'image' | 'audio' | 'video', fam: string, laneId: string) {
    if (!fam || !laneId) return true;
    if (type === 'audio') return fam === 'audio' && laneList('audio').some((l) => l.id === laneId);
    if (type === 'image') return fam === 'image' && laneList('image').some((l) => l.id === laneId);
    if (type === 'video') return fam === 'video' && laneId !== 'main' && laneList('video').some((l) => l.id === laneId);
    return (fam === 'text' || fam === 'subtitle') && laneList(fam === 'subtitle' ? 'subtitle' : 'text').some((l) => l.id === laneId);
  }

  function laneRectUnder(clientX: number, clientY: number) {
    const el = document.elementFromPoint(clientX, clientY) as HTMLElement | null;
    const row = el?.closest('[data-lanerow]') as HTMLElement | null;
    if (!row || !row.dataset.lanerow) return null;
    const r = row.getBoundingClientRect();
    return { laneKey: row.dataset.lanerow, l: r.left, t: r.top, w: r.width, h: r.height };
  }

  function laneTail(type: 'image' | 'audio' | 'video', laneId: string) {
    return getSiblingsIntervals(type, laneId, new Set()).reduce((m, iv) => Math.max(m, iv.e), 0);
  }

  async function addImagesToLane(files: File[], laneId: string) {
    setActiveLaneIds((prev) => ({ ...prev, image: laneId }));
    setFocusedLaneId(laneId);
    const occupied = getSiblingsIntervals('image', laneId, new Set());
    let cursor = laneTail('image', laneId);
    for (const f of files) {
      const url = URL.createObjectURL(f);
      const assetId = uid();
      try { await putAsset(assetId, f); } catch (err) { console.error('[Drop] asset imagen:', err); }
      const duration = 5;
      const { start } = resolveMagneticSlot(cursor, duration, occupied, [cursor], 0.05);
      const ov: ImageOverlay = { id: uid(), assetId, name: f.name, url, start, end: start + duration, x: REF_WIDTH * 0.5, y: REF_HEIGHT * 0.5, size: 20, rotate: 0, fadeIn: 0, fadeOut: 0, laneId };
      occupied.push({ s: start, e: start + duration });
      occupied.sort((a, b) => a.s - b.s);
      cursor = start + duration;
      setImageOverlays((prev) => [...prev, ov]);
      setSelectedImageId(ov.id);
    }
    const name = timelineLanes.find((l) => l.id === laneId)?.name || 'I1';
    showToast(`🖼️ ${files.length} imagen(es) → ${name}`, 'info');
  }

  async function addAudiosToLane(files: File[], laneId: string) {
    setActiveLaneIds((prev) => ({ ...prev, audio: laneId }));
    setFocusedLaneId(laneId);
    const occupied = getSiblingsIntervals('audio', laneId, new Set());
    let cursor = laneTail('audio', laneId);
    let ok = 0;
    for (const f of files) {
      const url = URL.createObjectURL(f);
      const assetId = uid();
      try { await putAsset(assetId, f); } catch (err) { console.error('[Drop] asset audio:', err); }
      const dec = await decodeAudioBlob(f);
      if (!dec) { showToast(`⚠️ No se pudo decodificar "${f.name}"`, 'warn'); continue; }
      const { start } = resolveMagneticSlot(cursor, dec.duration, occupied, [cursor], 0.05);
      const id = uid();
      audioDataMap.set(id, { channelData: dec.channelData, sampleRate: dec.sampleRate });
      const track: AudioTrack = { id, assetId, name: f.name, url, duration: dec.duration, offset: 0, start, volume: 1, fadeIn: 0, fadeOut: 0, muted: false, peaks: getPeaksForSegment(id, 0, dec.duration), released: true, laneId };
      occupied.push({ s: start, e: start + dec.duration });
      occupied.sort((a, b) => a.s - b.s);
      cursor = start + dec.duration;
      setAudioTracks((prev) => [...prev, track]);
      setSelectedAudioId(id);
      ok++;
    }
    const name = timelineLanes.find((l) => l.id === laneId)?.name || 'A1';
    if (ok) showToast(`🎵 ${ok} audio(s) → ${name}`, 'info');
  }

  async function addVideoOverlaysToLane(files: File[], laneId: string) {
    const pesadosDrop = files.filter((f) => f.size > EXTRACT_THRESHOLD);
    const livianosDrop = files.filter((f) => f.size <= EXTRACT_THRESHOLD);
    if (pesadosDrop.length) {
      showToast(`⚠️ ${pesadosDrop.length} video(s) grande(s) van a V1: las capas se cargan enteras en memoria al exportar.`, 'warn', 9000);
      await addFiles(pesadosDrop);
    }
    if (!livianosDrop.length) return;
    files = livianosDrop;
    setActiveLaneIds((prev) => ({ ...prev, video: laneId }));
    setFocusedLaneId(laneId);
    const occupied = getSiblingsIntervals('video', laneId, new Set());
    let cursor = laneTail('video', laneId);
    let ok = 0;
    for (const f of files) {
      const url = URL.createObjectURL(f);
      const meta = await probeVideoMeta(url);
      if (meta.duration <= 0) { showToast(`⚠️ "${f.name}" no expuso duración`, 'warn'); continue; }
      const assetId = uid();
      try { await putAsset(assetId, f); } catch (err) { console.error('[Drop] asset capa:', err); }
      const dur = meta.duration;
      const { start } = resolveMagneticSlot(cursor, dur, occupied, [cursor], 0.05);
      const voAudio = f.size <= 300 * 1024 * 1024 ? await decodeAudioBlob(f) : null;
      const vo: VideoOverlay = { id: uid(), assetId, name: f.name, url, start, end: start + dur, offset: 0, x: REF_WIDTH * 0.5, y: REF_HEIGHT * 0.5, size: 35, rotate: 0, fadeIn: 0, fadeOut: 0, muted: true, shape: 'none', hasAudio: !!voAudio, srcW: meta.width || 16, srcH: meta.height || 9, laneId };
      occupied.push({ s: start, e: start + dur });
      occupied.sort((a, b) => a.s - b.s);
      cursor = start + dur;
      setVideoOverlays((prev) => [...prev, vo]);
      setSelectedVoId(vo.id);
      ok++;
    }
    const name = timelineLanes.find((l) => l.id === laneId)?.name || 'V2';
    if (ok) showToast(`🎞️ ${ok} capa(s) → ${name}`, 'info');
  }

  // El archivo va a la pista bajo el puntero. Lo que no es de esa familia sigue el ruteo normal.
  async function addFilesToLane(files: File[], laneKey: string) {
    const sep = laneKey.indexOf(':');
    const fam = laneKey.slice(0, sep);
    const laneId = laneKey.slice(sep + 1);
    const vids = files.filter((f) => f.type.startsWith('video/'));
    const imgs = files.filter((f) => f.type.startsWith('image/'));
    const auds = files.filter((f) => f.type.startsWith('audio/'));
    const otros = files.filter((f) => !f.type.startsWith('video/') && !f.type.startsWith('image/') && !f.type.startsWith('audio/'));
    if (fam === 'video' && laneId === 'main') { await addFiles(files); return; }
    if (fam === 'video') {
      if (vids.length) await addVideoOverlaysToLane(vids, laneId);
      const rest = [...imgs, ...auds, ...otros];
      if (rest.length) await addFiles(rest);
      return;
    }
    if (fam === 'image') {
      if (imgs.length) await addImagesToLane(imgs, laneId);
      const rest = [...vids, ...auds, ...otros];
      if (rest.length) await addFiles(rest);
      return;
    }
    if (fam === 'audio') {
      if (auds.length) await addAudiosToLane(auds, laneId);
      const rest = [...vids, ...imgs, ...otros];
      if (rest.length) await addFiles(rest);
      return;
    }
    await addFiles(files);
  }

  function onDragEnter(e: React.DragEvent) {
    if (!hasFiles(e)) return;
    e.preventDefault();
    dragDepthRef.current += 1;
    setDragOver(true);
  }

  function onDragOver(e: React.DragEvent) {
    if (!hasFiles(e)) return;
    e.preventDefault();
    const hit = laneRectUnder(e.clientX, e.clientY);
    if (!hit) { e.dataTransfer.dropEffect = 'copy'; setFileDropLane(null); return; }
    const kinds = dragKinds(e);
    const typeOk = fileLaneAccepts(hit.laneKey, kinds);
    probeDragSizes(e);
    const probe = dragSizeProbeRef.current;
    const esCapa = hit.laneKey.startsWith('video:') && hit.laneKey !== 'video:main';
    let ok = typeOk;
    let warn = false;
    let msg: string | undefined;
    if (!typeOk) {
      msg = 'Esta pista no acepta ese archivo';
    } else if (esCapa && kinds.video) {
      if (probe.maxBytes !== null && probe.maxBytes > EXTRACT_THRESHOLD) {
        ok = false;
        msg = 'Video muy pesado para capa de superposición (' + (probe.maxBytes / 1073741824).toFixed(2) + ' GB) · colocalo en V1';
      } else if (probe.maxBytes === null) {
        warn = true;
        msg = 'Capa de superposición · máximo 300 MB. Si pesa más, lo mando a V1.';
      }
    }
    e.dataTransfer.dropEffect = ok ? 'copy' : 'none';
    setFileDropLane((prev) =>
      prev && prev.laneKey === hit.laneKey && prev.ok === ok && prev.warn === warn && prev.msg === msg && Math.abs(prev.t - hit.t) < 1 && Math.abs(prev.l - hit.l) < 1
        ? prev
        : { ...hit, ok, warn, msg }
    );
  }

  function onDragLeave(e: React.DragEvent) {
    if (!hasFiles(e)) return;
    dragDepthRef.current -= 1;
    if (dragDepthRef.current <= 0) { dragDepthRef.current = 0; setDragOver(false); setFileDropLane(null); setBlockLane(null); dragSizeProbeRef.current = { sig: '', maxBytes: null }; }
  }

  function onDrop(e: React.DragEvent) {
    if (!hasFiles(e)) return;
    e.preventDefault();
    dragDepthRef.current = 0;
    setDragOver(false);
    const hit = laneRectUnder(e.clientX, e.clientY);
    const kinds = dragKinds(e);
    const target = hit && fileLaneAccepts(hit.laneKey, kinds) ? hit.laneKey : (fileDropLane?.ok ? fileDropLane.laneKey : null);
    setFileDropLane(null);
    setBlockLane(null);
    dragSizeProbeRef.current = { sig: '', maxBytes: null };
    const files = Array.from(e.dataTransfer.files);
    if (!files.length) return;
    if (target) void addFilesToLane(files, target);
    else void addFiles(files);
  }
  function startTrimDrag(e: React.PointerEvent, clip: Clip, edge: 'start' | 'end') { e.preventDefault(); e.stopPropagation(); e.currentTarget.setPointerCapture(e.pointerId); trimDragRef.current = { id: clip.id, edge, startX: e.clientX, origStart: clip.trimStart, origEnd: clip.trimEnd }; }
  function moveTrimDrag(e: React.PointerEvent) {
    const d = trimDragRef.current; if (!d) return; const delta = (e.clientX - d.startX) / pps;
    setClips((prev) => prev.map((cl) => { if (cl.id !== d.id) return cl; if (d.edge === 'start') { const ns = Math.min(Math.max(d.origStart + delta, 0), d.origEnd - MIN_LEN); return { ...cl, trimStart: ns }; } const ne = Math.min(Math.max(d.origEnd + delta, d.origStart + MIN_LEN), cl.duration); return { ...cl, trimEnd: ne }; }));
  }
  function endTrimDrag() { trimDragRef.current = null; }
  function startMoveDrag(e: React.PointerEvent, clip: Clip) {
    if (e.button !== 0) return;
    e.preventDefault(); e.stopPropagation(); e.currentTarget.setPointerCapture(e.pointerId);
    // V1 conserva su comportamiento secuencial: la selección múltiple en esta
    // pista agrupa clips principales entre sí, sin mezclar eventos superpuestos.
    const selectedMainIds = selectedEventIds.filter((id) => clipsRef.current.some((c) => c.id === id));
    const next = e.shiftKey
      ? (selectedMainIds.includes(clip.id) ? selectedMainIds.filter((id) => id !== clip.id) : [...selectedMainIds, clip.id])
      // Si el clip ya forma parte del grupo, arrastrarlo sin Shift conserva
      // toda la selección. Solo un clip que no estaba seleccionado inicia otra.
      : (selectedMainIds.includes(clip.id) ? selectedMainIds : [clip.id]);
    setSelectedEventIds(next);
    setSelectedId(clip.id); setSelectedImageId(null); setSelectedTextId(null); setSelectedAudioId(null); setSelectedVoId(null);
    setFocusedLaneId('main');
    const dragGroupIds = next.includes(clip.id) ? next : [clip.id];
    moveDragRef.current = { id: clip.id, startX: e.clientX, startY: e.clientY, active: false, groupIds: dragGroupIds };
  }
  function moveMoveDrag(e: React.PointerEvent) {
    const d = moveDragRef.current; if (!d) return;
    if (!d.active) { if (Math.hypot(e.clientX - d.startX, e.clientY - d.startY) < DRAG_THRESHOLD) return; d.active = true; setDraggingId(d.id); liftedRef.current = true; clearLongPress(); }
    const rowKey = laneRowUnderPointer(e);
    const fam = rowKey ? rowKey.slice(0, rowKey.indexOf(':')) : '';
    const lid = rowKey ? rowKey.slice(rowKey.indexOf(':') + 1) : '';
    const esCapaVideo = !!rowKey && fam === 'video' && lid !== 'main' && laneList('video').some((l) => l.id === lid);
    if (d.groupIds.length <= 1 && esCapaVideo) {
      const cArr = clipsRef.current.find((x) => x.id === d.id);
      const peso = cArr?.bytes ?? 0;
      if (peso > EXTRACT_THRESHOLD) {
        setDragBlocked(true);
        setCrossConvert(null);
        const r = laneRectFromKey(rowKey!);
        if (r) setBlockLane({ ...r, msg: 'Video muy pesado para capa de superposición (' + (peso / 1073741824).toFixed(2) + ' GB) · colocalo en V1' });
        return;
      }
      setDragBlocked(false);
      setBlockLane(null);
      setCrossConvert({ kind: 'toOverlay', itemId: d.id, laneKey: rowKey!, time: timeFromPointer(e) });
      return;
    }
    if (dragBlocked) setDragBlocked(false);
    if (blockLane) setBlockLane(null);
    if (crossConvertRef.current) setCrossConvert(null);
    reorderToPointer(e, d.id, d.groupIds);
  }
  function endMoveDrag() {
    const d = moveDragRef.current;
    const cc = crossConvertRef.current;
    moveDragRef.current = null; setDraggingId(null); liftedRef.current = false;
    setBlockLane(null);
    if (dragBlocked) setDragBlocked(false);
    if (cc) setCrossConvert(null);
    if (d && d.active && cc && cc.kind === 'toOverlay' && cc.itemId === d.id) {
      void convertMainClipToOverlay(cc.itemId, cc.laneKey.slice(6), cc.time);
    }
  }
  function startPanDrag(e: React.PointerEvent, clip: Clip) {
    if (!isCover) return;
    if (e.button !== 0) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    selectOnly(clip.id, 'clip');
    panDragRef.current = { id: clip.id, startX: e.clientX, startY: e.clientY, origX: clip.cropX, origY: clip.cropY };
  }
  function movePanDrag(e: React.PointerEvent) {
    const d = panDragRef.current; if (!d) return;
    const clip = clipsRef.current.find((c) => c.id === d.id); if (!clip) return;
    const stageEl = stageRef.current; const v = videoRef.current;
    if (!stageEl || !v || !v.videoWidth) return;
    const rot = clip.rotate;
    const ew = (rot === 90 || rot === 270) ? stageEl.offsetHeight : stageEl.offsetWidth;
    const eh = (rot === 90 || rot === 270) ? stageEl.offsetWidth : stageEl.offsetHeight;
    const dxs = e.clientX - d.startX; const dys = e.clientY - d.startY;
    let dxe: number; let dye: number;
    if (rot === 90) { dxe = dys; dye = -dxs; }
    else if (rot === 180) { dxe = -dxs; dye = -dys; }
    else if (rot === 270) { dxe = -dys; dye = dxs; }
    else { dxe = dxs; dye = dys; }
    const s = Math.max(ew / v.videoWidth, eh / v.videoHeight);
    const ovX = v.videoWidth * s - ew;
    const ovY = v.videoHeight * s - eh;
    const dpx = ovX > 1 ? dxe / ovX : 0;
    const dpy = ovY > 1 ? dye / ovY : 0;
    let dcx: number; let dcy: number;
    if (rot === 90) { dcy = dpx; dcx = -dpy; }
    else if (rot === 180) { dcx = -dpx; dcy = -dpy; }
    else if (rot === 270) { dcx = dpy; dcy = -dpx; }
    else { dcx = dpx; dcy = dpy; }
    updateClip(d.id, { cropX: clamp(d.origX + dcx, 0, 1), cropY: clamp(d.origY + dcy, 0, 1) });
  }
  function endPanDrag() { panDragRef.current = null; }
  function startOverlayTimeDrag(e: React.PointerEvent, id: string, type: 'text' | 'image' | 'audio' | 'video', mode: OverlayTimeDrag['mode']) {
    e.preventDefault(); e.stopPropagation(); e.currentTarget.setPointerCapture(e.pointerId);
    // En las pistas superpuestas se permite seleccionar eventos de distintas
    // familias (texto, imagen, video y audio) y moverlos juntos. V1 queda aparte.
    const overlaySelection = selectedEventIds.filter((selectedId) => !clipsRef.current.some((c) => c.id === selectedId));
    const nextSelection = e.shiftKey
      ? (overlaySelection.includes(id) ? overlaySelection.filter((x) => x !== id) : [...overlaySelection, id])
      // Si el elemento ya pertenece a la selección, arrastrarlo sin Shift
      // conserva el grupo completo. Solo iniciar un grupo nuevo al tomar
      // un elemento que todavía no estaba seleccionado.
      : (overlaySelection.includes(id) ? overlaySelection : [id]);
    setSelectedEventIds(nextSelection);
    setSelectedId(null); setSelectedImageId(type === 'image' ? id : null);
    setSelectedTextId(type === 'text' ? id : null); setSelectedAudioId(type === 'audio' ? id : null);
    setSelectedVoId(type === 'video' ? id : null);
    const idsForDrag = nextSelection.includes(id) ? nextSelection : [id];
    const snapshot = (itemId: string): OverlayDragItem | null => {
      const t = textOverlaysRef.current.find((x) => x.id === itemId); if (t) return { id: itemId, type: 'text', origStart: t.start, origEnd: t.end, origKind: t.kind || 'texto', origLaneId: t.laneId || (t.kind === 'subtitulo' ? 'subtitle-1' : 'text-1') };
      const i = imageOverlaysRef.current.find((x) => x.id === itemId); if (i) return { id: itemId, type: 'image', origStart: i.start, origEnd: i.end };
      const a = audioTracksRef.current.find((x) => x.id === itemId); if (a) return { id: itemId, type: 'audio', origStart: a.start, origEnd: a.start + a.duration, origDuration: a.duration, origOffset: a.offset };
      const v = videoOverlaysRef.current.find((x) => x.id === itemId); if (v) return { id: itemId, type: 'video', origStart: v.start, origEnd: v.end, origDuration: v.end - v.start, origOffset: v.offset };
      return null;
    };
    const group = mode === 'move' ? idsForDrag.map(snapshot).filter((x): x is OverlayDragItem => !!x) : [];
    const primary = group.find((x) => x.id === id) || snapshot(id);
    overlayTimeDragRef.current = primary ? { ...primary, id, type, mode, startX: e.clientX, group } : null;
lastPointerRef.current = { x: e.clientX, y: e.clientY };
if (liftTimerRef.current) { window.clearTimeout(liftTimerRef.current); liftTimerRef.current = null; }
liftedRef.current = true; // En estilo Premiere/DaVinci el clip queda tomado de inmediato sin fantasma flotante
setGhost(null);
  }
  function laneRowUnderPointer(e: React.PointerEvent): string | null {
const el = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null;
const row = el?.closest('[data-lanerow]') as HTMLElement | null;
return row ? (row.dataset.lanerow || null) : null;
}

// Devuelve los intervalos ocupados por OTROS bloques en la misma pista (laneId)
function getSiblingsIntervals(type: 'text' | 'image' | 'audio' | 'video', laneId: string, excludeIds: Set<string>): { s: number; e: number }[] {
  const out: { s: number; e: number }[] = [];
  if (type === 'text') {
    for (const t of textOverlaysRef.current) {
      if (excludeIds.has(t.id)) continue;
      const effLane = t.laneId || (t.kind === 'subtitulo' ? 'subtitle-1' : 'text-1');
      if (effLane === laneId) out.push({ s: t.start, e: t.end });
    }
  } else if (type === 'image') {
    for (const img of imageOverlaysRef.current) {
      if (excludeIds.has(img.id)) continue;
      if ((img.laneId || 'image-1') === laneId) out.push({ s: img.start, e: img.end });
    }
  } else if (type === 'video') {
    for (const vo of videoOverlaysRef.current) {
      if (excludeIds.has(vo.id)) continue;
      if ((vo.laneId || 'video-1') === laneId) out.push({ s: vo.start, e: vo.end });
    }
  } else if (type === 'audio') {
    for (const a of audioTracksRef.current) {
      if (excludeIds.has(a.id)) continue;
      if ((a.laneId || 'audio-1') === laneId) {
        const g = trackGeom(a);
        out.push({ s: g.start, e: g.start + g.duration });
      }
    }
  }
  return out.sort((a, b) => a.s - b.s);
}

// Calcula el inicio imantado y sin solaparse con ningún otro bloque de la misma pista
function resolveMagneticSlot(
  desiredStart: number,
  duration: number,
  siblings: { s: number; e: number }[],
  snapPoints: number[],
  snapTolSec: number
): { start: number; snapped: boolean } {
  let candidate = Math.max(0, desiredStart);
  let snapped = false;

  // 1. Imán (Snapping) del borde izquierdo o derecho contra bordes vecinos y cabezal
  let bestDiff = snapTolSec;
  for (const pt of snapPoints) {
    const dStart = Math.abs(candidate - pt);
    if (dStart <= bestDiff) {
      bestDiff = dStart;
      candidate = Math.max(0, pt);
      snapped = true;
    }
    const dEnd = Math.abs(candidate + duration - pt);
    if (dEnd <= bestDiff) {
      bestDiff = dEnd;
      candidate = Math.max(0, pt - duration);
      snapped = true;
    }
  }

  // 2. Anti-colisión: verificar si [candidate, candidate + duration] pisa algún hermano en esta pista
  const overlaps = (s: number) => siblings.some((iv) => s < iv.e - 0.002 && s + duration > iv.s + 0.002);
  if (!overlaps(candidate)) {
    return { start: candidate, snapped };
  }

  // Si hay colisión, buscamos todos los huecos válidos (pegado antes o después de cada hermano, o en 0)
  const validStarts: number[] = [];
  if (!overlaps(0)) validStarts.push(0);
  for (const iv of siblings) {
    const before = iv.s - duration;
    if (before >= -0.001 && !overlaps(Math.max(0, before))) validStarts.push(Math.max(0, before));
    const after = iv.e;
    if (!overlaps(after)) validStarts.push(after);
  }

  if (validStarts.length === 0) return { start: candidate, snapped: true };
  // Elegimos el hueco válido más cercano a donde el usuario tiene el puntero
  let bestPos = validStarts[0];
  let minDistance = Math.abs(desiredStart - bestPos);
  for (const pos of validStarts) {
    const dist = Math.abs(desiredStart - pos);
    if (dist < minDistance) {
      minDistance = dist;
      bestPos = pos;
    }
  }
  return { start: bestPos, snapped: true };
}

function moveOverlayTimeDrag(e: React.PointerEvent) {
const d = overlayTimeDragRef.current; if (!d) return;
const dxPx = e.clientX - d.startX;
const dyPx = e.clientY - lastPointerRef.current.y;
const delta = dxPx / pps;

lastPointerRef.current = { x: e.clientX, y: e.clientY };
void dyPx;

// ===== CARRILES: detectar fila bajo el dedo / mouse =====
let targetLaneId: string | undefined;
let targetFam: string | undefined;
if (d.mode === 'move' || d.mode === 'lane') {
const rowKey = laneRowUnderPointer(e);
      if (d.type === 'video' && d.mode === 'move' && rowKey === 'video:main' && (!d.group || d.group.length <= 1)) {
        const t0 = Math.max(0, timeFromPointer(e));
        setCrossConvert({ kind: 'toMain', itemId: d.id, laneKey: 'video:main', time: t0 });
        setDropPreview({ laneKey: 'video:main', start: t0, end: t0 + (d.origEnd - d.origStart), snapped: true });
        return;
      }
      if (crossConvertRef.current?.kind === 'toMain') setCrossConvert(null);
      const dropFam = rowKey ? rowKey.slice(0, rowKey.indexOf(':')) : '';
      const dropLaneId = rowKey ? rowKey.slice(rowKey.indexOf(':') + 1) : '';
      setDragBlocked(!dragAcceptsLane(d.type, dropFam, dropLaneId));
if (rowKey) {
const sep = rowKey.indexOf(':');
const fam = rowKey.slice(0, sep); const laneId = rowKey.slice(sep + 1);
if (d.type === 'audio' && fam === 'audio' && laneList('audio').some((l) => l.id === laneId)) {
  targetLaneId = laneId; targetFam = 'audio';
  setAudioTracks((prev) => prev.map((t) => t.id === d.id ? { ...t, laneId } : t));
} else if (d.type === 'text' && (fam === 'text' || fam === 'subtitle') && laneList(fam === 'subtitle' ? 'subtitle' : 'text').some((l) => l.id === laneId)) {
  targetLaneId = laneId; targetFam = fam;
  updateTextOverlay(d.id, { laneId, kind: fam === 'subtitle' ? 'subtitulo' : 'texto' });
} else if (d.type === 'video' && fam === 'video' && laneList('video').some((l) => l.id === laneId)) {
  targetLaneId = laneId; targetFam = 'video';
  const laneIndex = laneList('video').findIndex((l) => l.id === laneId); updateVideoOverlay(d.id, { laneId, lane: laneIndex });
} else if (d.type === 'image' && fam === 'image' && laneList('image').some((l) => l.id === laneId)) {
  targetLaneId = laneId; targetFam = 'image';
  const laneIndex = laneList('image').findIndex((l) => l.id === laneId); updateImageOverlay(d.id, { laneId, lane: laneIndex });
}
}
if (d.mode === 'lane') {
  const track = audioTracksRef.current.find((t) => t.id === d.id);
  if (track) {
    const g = trackGeom(track);
    const lId = targetLaneId || track.laneId || 'audio-1';
    setDropPreview({ laneKey: `audio:${lId}`, start: g.start, end: g.start + g.duration, snapped: true });
  }
  return; // vinculado: solo muda de carril, nunca de tiempo
}
}

    // Obtener el carril actual del elemento arrastrado
    const currentItemLane = (() => {
      if (targetLaneId) return { laneId: targetLaneId, fam: targetFam! };
      if (d.type === 'text') {
        const t = textOverlaysRef.current.find((x) => x.id === d.id);
        const fam = t?.kind === 'subtitulo' ? 'subtitle' : 'text';
        return { laneId: t?.laneId || (fam === 'subtitle' ? 'subtitle-1' : 'text-1'), fam };
      }
      if (d.type === 'image') {
        const i = imageOverlaysRef.current.find((x) => x.id === d.id);
        return { laneId: i?.laneId || 'image-1', fam: 'image' };
      }
      if (d.type === 'audio') {
        const a = audioTracksRef.current.find((x) => x.id === d.id);
        return { laneId: a?.laneId || 'audio-1', fam: 'audio' };
      }
      const v = videoOverlaysRef.current.find((x) => x.id === d.id);
      return { laneId: v?.laneId || 'video-1', fam: 'video' };
    })();

    const excludeSet = new Set<string>(d.group && d.group.length > 1 ? d.group.map((g) => g.id) : [d.id]);
    const siblings = getSiblingsIntervals(d.type, currentItemLane.laneId, excludeSet);
    const snapTolSec = 10 / pps; // 10 píxeles de radio de imán
    // Puntos de imán: bordes de hermanos en la misma pista + cabezal + cortes de V1
    const snapPoints: number[] = [0, playheadRef.current, ...videoStartsRef.current, videoTotal];
    for (const iv of siblings) { snapPoints.push(iv.s, iv.e); }

    if (d.mode === 'move' && d.group && d.group.length > 1) {
      const primaryDur = d.origEnd - d.origStart;
      const { start: resolvedPrimary, snapped } = resolveMagneticSlot(d.origStart + delta, primaryDur, siblings, snapPoints, snapTolSec);
      // El grupo se mueve como una sola pieza: calculamos cuánto puede avanzar
      // cada elemento en su propia pista antes de aplicar el mismo delta a todos.
      // Así, si uno choca contra un vecino, ningún otro puede atravesarlo.
      const excludeGroupIds = new Set(d.group.map((item) => item.id));
      let minDelta = -Infinity;
      let maxDelta = Infinity;
      for (const item of d.group) {
        let laneId = item.origLaneId;
        if (item.type === 'image') {
          laneId = imageOverlaysRef.current.find((x) => x.id === item.id)?.laneId || 'image-1';
        } else if (item.type === 'audio') {
          laneId = audioTracksRef.current.find((x) => x.id === item.id)?.laneId || 'audio-1';
        } else if (item.type === 'video') {
          laneId = videoOverlaysRef.current.find((x) => x.id === item.id)?.laneId || 'video-1';
        } else if (!laneId) {
          const textItem = textOverlaysRef.current.find((x) => x.id === item.id);
          laneId = textItem?.laneId || (textItem?.kind === 'subtitulo' ? 'subtitle-1' : 'text-1');
        }
        // Si el elemento principal cambia de carril durante el arrastre,
        // su restricción se evalúa en el carril de destino.
        if (item.id === d.id && targetLaneId) laneId = targetLaneId;
        const itemSiblings = getSiblingsIntervals(item.type, laneId || 'text-1', excludeGroupIds);
        minDelta = Math.max(minDelta, -item.origStart);
        for (const sibling of itemSiblings) {
          if (sibling.e <= item.origStart + 0.002) {
            minDelta = Math.max(minDelta, sibling.e - item.origStart);
          } else if (sibling.s >= item.origEnd - 0.002) {
            maxDelta = Math.min(maxDelta, sibling.s - item.origEnd);
          }
        }
      }
      const requestedDelta = resolvedPrimary - d.origStart;
      const effectiveDelta = clamp(requestedDelta, minDelta, maxDelta);
      const finalPrimaryStart = d.origStart + effectiveDelta;
      for (const item of d.group) {
        const duration = item.origEnd - item.origStart;
        const nextStart = Math.max(0, item.origStart + effectiveDelta);
        if (item.type === 'text') updateTextOverlay(item.id, { start: nextStart, end: nextStart + duration });
        else if (item.type === 'image') updateImageOverlay(item.id, { start: nextStart, end: nextStart + duration });
        else if (item.type === 'audio') updateAudioTrack(item.id, { start: nextStart });
        else updateVideoOverlay(item.id, { start: nextStart, end: nextStart + duration });
      }
      setDropPreview({ laneKey: `${currentItemLane.fam}:${currentItemLane.laneId}`, start: finalPrimaryStart, end: finalPrimaryStart + primaryDur, snapped: snapped || Math.abs(effectiveDelta - requestedDelta) > 0.0001 });
      return;
    }

    // Límites izquierdo y derecho para recortes (start / end) sin pisar al vecino de la misma pista
    const prevBound = siblings.filter((iv) => iv.e <= d.origStart + 0.01).reduce((m, iv) => Math.max(m, iv.e), 0);
    const nextBound = siblings.filter((iv) => iv.s >= d.origEnd - 0.01).reduce((m, iv) => Math.min(m, iv.s), Infinity);

    if (d.type === 'text') {
      const track = textOverlaysRef.current.find((t) => t.id === d.id); if (!track) return; const patch: Partial<TextOverlay> = {};
      if (d.mode === 'move') {
        const dur = d.origEnd - d.origStart;
        const { start: ns, snapped } = resolveMagneticSlot(d.origStart + delta, dur, siblings, snapPoints, snapTolSec);
        patch.start = ns; patch.end = ns + dur;
        setDropPreview({ laneKey: `${currentItemLane.fam}:${currentItemLane.laneId}`, start: ns, end: ns + dur, snapped });
      } else if (d.mode === 'start') {
        patch.start = clamp(d.origStart + delta, prevBound, d.origEnd - MIN_OVERLAY_LEN);
      } else {
        patch.end = clamp(d.origEnd + delta, d.origStart + MIN_OVERLAY_LEN, nextBound);
      }
      updateTextOverlay(d.id, patch);
    } else if (d.type === 'image') {
      const track = imageOverlaysRef.current.find((t) => t.id === d.id); if (!track) return; const patch: Partial<ImageOverlay> = {};
      if (d.mode === 'move') {
        const dur = d.origEnd - d.origStart;
        const { start: ns, snapped } = resolveMagneticSlot(d.origStart + delta, dur, siblings, snapPoints, snapTolSec);
        patch.start = ns; patch.end = ns + dur;
        setDropPreview({ laneKey: `image:${currentItemLane.laneId}`, start: ns, end: ns + dur, snapped });
      } else if (d.mode === 'start') {
        patch.start = clamp(d.origStart + delta, prevBound, d.origEnd - MIN_OVERLAY_LEN);
      } else {
        patch.end = clamp(d.origEnd + delta, d.origStart + MIN_OVERLAY_LEN, nextBound);
      }
      updateImageOverlay(d.id, patch);
    } else if (d.type === 'audio') {
      const track = audioTracksRef.current.find((t) => t.id === d.id); if (!track) return; const patch: Partial<AudioTrack> = {};
      const origDur = d.origDuration || track.duration; const origOff = d.origOffset ?? track.offset;
      if (d.mode === 'move') {
        const { start: ns, snapped } = resolveMagneticSlot(d.origStart + delta, origDur, siblings, snapPoints, snapTolSec);
        patch.start = ns;
        setDropPreview({ laneKey: `audio:${currentItemLane.laneId}`, start: ns, end: ns + origDur, snapped });
      } else if (d.mode === 'start') {
        const newTimelineStart = clamp(d.origStart + delta, prevBound, d.origEnd - MIN_OVERLAY_LEN);
        const trimmedAmount = newTimelineStart - d.origStart;
        if (origDur - trimmedAmount >= MIN_OVERLAY_LEN && origOff + trimmedAmount >= 0) {
          patch.start = newTimelineStart; patch.duration = origDur - trimmedAmount; patch.offset = origOff + trimmedAmount;
        }
      } else {
        const newEnd = clamp(d.origEnd + delta, d.origStart + MIN_OVERLAY_LEN, nextBound);
        patch.duration = Math.max(newEnd - d.origStart, MIN_OVERLAY_LEN);
      }
      updateAudioTrack(d.id, patch);
    } else {
      const track = videoOverlaysRef.current.find((t) => t.id === d.id); if (!track) return; const patch: Partial<VideoOverlay> = {};
      const origDur = d.origDuration || (track.end - track.start); const origOff = d.origOffset ?? track.offset;
      if (d.mode === 'move') {
        const dur = d.origEnd - d.origStart;
        const { start: ns, snapped } = resolveMagneticSlot(d.origStart + delta, dur, siblings, snapPoints, snapTolSec);
        patch.start = ns; patch.end = ns + dur;
        setDropPreview({ laneKey: `video:${currentItemLane.laneId}`, start: ns, end: ns + dur, snapped });
      } else if (d.mode === 'start') {
        const newTimelineStart = clamp(d.origStart + delta, prevBound, d.origEnd - MIN_OVERLAY_LEN);
        const trimmedAmount = newTimelineStart - d.origStart;
        if (origDur - trimmedAmount >= MIN_OVERLAY_LEN && origOff + trimmedAmount >= 0) {
          patch.start = newTimelineStart; patch.end = newTimelineStart + (origDur - trimmedAmount); patch.offset = origOff + trimmedAmount;
        }
      } else {
        patch.end = clamp(d.origEnd + delta, d.origStart + MIN_OVERLAY_LEN, nextBound);
      }
      updateVideoOverlay(d.id, patch);
    }
  }
  function applySubtitleAppearanceToText(txtId: string, destSubLaneId: string) {
    const sampleSub = textOverlaysRef.current.find((t) => t.id !== txtId && t.kind === 'subtitulo');
    setTextOverlays((prev) =>
      prev.map((t) => {
        if (t.id !== txtId) return t;
        const updated: TextOverlay = sampleSub
          ? {
              ...t,
              kind: 'subtitulo',
              laneId: destSubLaneId,
              font: sampleSub.font,
              size: sampleSub.size,
              bold: sampleSub.bold,
              color: sampleSub.color,
              outline: sampleSub.outline ?? true,
              x: sampleSub.x,
              y: sampleSub.y,
              subStyle: sampleSub.subStyle || 'karaoke-color',
              highlightColor: sampleSub.highlightColor || '#facc15',
              fadeIn: sampleSub.fadeIn,
              fadeOut: sampleSub.fadeOut,
              animIn: sampleSub.animIn,
              animInDur: sampleSub.animInDur,
              animOut: sampleSub.animOut,
              animOutDur: sampleSub.animOutDur,
              shadow: sampleSub.shadow,
              shadowColor: sampleSub.shadowColor,
              shadowOpacity: sampleSub.shadowOpacity,
              shadowX: sampleSub.shadowX,
              shadowY: sampleSub.shadowY,
subtitleEffect: sampleSub.subtitleEffect,
subtitleEffectDur: sampleSub.subtitleEffectDur,
            }
          : {
              ...t,
              kind: 'subtitulo',
              laneId: destSubLaneId,
              font: 'sans',
              size: Math.round(REF_HEIGHT * 0.05),
              bold: true,
              color: '#ffffff',
              outline: true,
              x: REF_WIDTH * 0.5,
              y: REF_HEIGHT * 0.9,
              subStyle: 'karaoke-color',
              highlightColor: '#facc15',
            };
        updated.words = getEffectiveWords(updated);
        return updated;
      })
    );
    setFocusedLaneId(destSubLaneId);
    setActiveLaneIds((prev) => ({ ...prev, subtitle: destSubLaneId }));
    showToast('💬 Texto convertido en subtítulo con formato de pista SUB', 'info');
  }

  function endOverlayTimeDrag() {
    setDragBlocked(false);
    const d = overlayTimeDragRef.current;
    overlayTimeDragRef.current = null;
    if (liftTimerRef.current) { window.clearTimeout(liftTimerRef.current); liftTimerRef.current = null; }
    liftedRef.current = false;
    setGhost(null);
    setDropPreview(null);
    const ccMain = crossConvertRef.current;
    if (ccMain) setCrossConvert(null);
    if (d && d.mode === 'move' && ccMain && ccMain.kind === 'toMain' && ccMain.itemId === d.id) {
      void convertOverlayToMainClip(ccMain.itemId, ccMain.time);
      return;
    }

    if (d && d.type === 'text' && d.mode === 'move' && (d.origKind || 'texto') === 'texto') {
      const currentTxt = textOverlaysRef.current.find((x) => x.id === d.id);
      if (currentTxt && currentTxt.kind === 'subtitulo') {
        const destSubLaneId = currentTxt.laneId || activeLaneIds.subtitle || 'subtitle-1';
        const prevTextLaneId = d.origLaneId || activeLaneIds.text || 'text-1';
        updateTextOverlay(d.id, { kind: 'texto', laneId: prevTextLaneId });
        const targetStart = currentTxt.start;
        const targetEnd = currentTxt.end;

        setConfirmDialog({
          icon: '💬',
          title: 'Convertir a Subtítulo',
          message: '¿Deseás convertir este texto en subtítulo?',
          detail: 'Se moverá a la pista de subtítulos y adoptará automáticamente la apariencia, posición inferior y estilo Karaoke de tus subtítulos.',
          confirmLabel: 'Sí, convertir a subtítulo',
          danger: false,
          onConfirm: () => {
            setConfirmDialog(null);
            updateTextOverlay(d.id, { start: targetStart, end: targetEnd, laneId: destSubLaneId, kind: 'subtitulo' });
            applySubtitleAppearanceToText(d.id, destSubLaneId);
          },
        });
      }
    }
  }
  function startOverlayPosDrag(e: React.PointerEvent, type: 'text' | 'image' | 'video', id: string) {
    e.stopPropagation(); e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId);
    selectOnly(id, type);
    overlayPosDragRef.current = { type, id };
  }
  function clientToStage(clientX: number, clientY: number) {
    const stageEl = stageRef.current;
    if (!stageEl) return null;
    const rect = stageEl.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;
    const u = ((clientX - rect.left) / rect.width) * REF_WIDTH;
    const v = ((clientY - rect.top) / rect.height) * REF_HEIGHT;
    return { u, v };
  }
  function moveOverlayPosDrag(e: React.PointerEvent) {
    if (!overlayPosDragRef.current) return;
    const pt = clientToStage(e.clientX, e.clientY);
    if (!pt) return;
    const absX = clamp(pt.u, 0, REF_WIDTH);
    const absY = clamp(pt.v, 0, REF_HEIGHT);
    if (overlayPosDragRef.current.type === 'text') updateTextOverlay(overlayPosDragRef.current.id, { x: absX, y: absY });
    else if (overlayPosDragRef.current.type === 'image') updateImageOverlay(overlayPosDragRef.current.id, { x: absX, y: absY });
else updateVideoOverlay(overlayPosDragRef.current.id, { x: absX, y: absY });
  }
  function endOverlayPosDrag() { overlayPosDragRef.current = null; }
  function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) { const files = e.target.files; if (!files || files.length === 0) return; addFiles(files); e.target.value = ''; }
  function handleAudioUpload(e: React.ChangeEvent<HTMLInputElement>) { const files = e.target.files; if (!files || files.length === 0) return; addFiles(files); e.target.value = ''; }

async function handleVoUpload(e: React.ChangeEvent<HTMLInputElement>) {
const files = e.target.files; if (!files || files.length === 0) return;
    const todosVo = Array.from(files);
    const pesadosVo = todosVo.filter((f) => f.size > EXTRACT_THRESHOLD);
    const livianosVo = todosVo.filter((f) => f.size <= EXTRACT_THRESHOLD);
    if (pesadosVo.length) {
      showToast(`⚠️ ${pesadosVo.length} video(s) grande(s) van a V1: las capas se cargan enteras en memoria al exportar.`, 'warn', 9000);
      await addFiles(pesadosVo);
    }
    if (!livianosVo.length) { e.target.value = ''; return; }
const laneId = activeLaneIds.video;
const occupied = getSiblingsIntervals('video', laneId, new Set());
let desiredStart = playheadRef.current;
for (const f of livianosVo) {
const url = URL.createObjectURL(f);
const meta = await probeVideoMeta(url);
if (meta.duration <= 0) continue;
const assetId = uid();
try { await putAsset(assetId, f); } catch (err) { console.error('[Autosave] No se pudo guardar el asset:', err); }
const dur = Math.min(5, meta.duration);
const { start } = resolveMagneticSlot(desiredStart, dur, occupied, [desiredStart, playheadRef.current], 0.05);
const voAudio = await decodeAudioBlob(f);
const vo: VideoOverlay = { id: uid(), assetId, name: f.name, url, start, end: start + dur, offset: 0, x: REF_WIDTH * 0.5, y: REF_HEIGHT * 0.5, size: 35, rotate: 0, fadeIn: 0, fadeOut: 0, muted: true, shape: 'none', hasAudio: !!voAudio, srcW: meta.width || 16, srcH: meta.height || 9, laneId };
occupied.push({ s: start, e: start + dur });
occupied.sort((a, b) => a.s - b.s);
desiredStart = start + dur;
setVideoOverlays((prev) => [...prev, vo]);
setSelectedVoId(vo.id);
if (/\.mov$/i.test(f.name)) showToast('🎞️ Capa agregada: los .mov con canal alpha NO se ven transparentes en este navegador. Para transparencia real, usá WebM VP9 con alpha.', 'warn', 7000);
else showToast('🎞️ Capa de superposición agregada (WebM VP9 con alpha = transparencia real)', 'info');
}
e.target.value = '';
}

  function addTextOverlay() {
    const sibs = getSiblingsIntervals('text', activeLaneIds.text, new Set());
    const { start: s0 } = resolveMagneticSlot(playheadRef.current, 5, sibs, [playheadRef.current], 0);
    const newOverlay: TextOverlay = { id: uid(), text: 'Tu texto aquí', start: s0, end: s0 + 5, x: REF_WIDTH * 0.5, y: REF_HEIGHT * 0.5, size: 72, bold: true, font: 'sans', color: '#ffffff', fadeIn: 0, fadeOut: 0, kind: 'texto', laneId: activeLaneIds.text };
    setTextOverlays((prev) => [...prev, newOverlay]); setSelectedTextId(newOverlay.id);
    showToast('✏️ Texto agregado — editálo en el panel de propiedades', 'info');
  }

async function addSfxResult(r: SfxResult) {
const assetId = uid();
try { await putAsset(assetId, r.blob); } catch (e) { console.error('[MediaLib] asset sfx:', e); }
const url = URL.createObjectURL(r.blob);
const id = uid();
const dec = await decodeAudioBlob(r.blob);
if (dec) audioDataMap.set(id, { channelData: dec.channelData, sampleRate: dec.sampleRate });
const dur = dec?.duration || r.duration;
const sibs = getSiblingsIntervals('audio', activeLaneIds.audio, new Set());
const { start: s0 } = resolveMagneticSlot(playheadRef.current, dur, sibs, [playheadRef.current], 0.05);
const t: AudioTrack = { id, assetId, name: r.name, gen: 'sfx', url, duration: dur, offset: 0, start: s0, volume: clamp(r.volume, 0, 1), fadeIn: r.fadeIn, fadeOut: r.fadeOut, muted: false, peaks: dec ? getPeaksForSegment(id, 0, dur) : [], released: true, laneId: activeLaneIds.audio };
setAudioTracks((prev) => [...prev, t]);
selectOnly(id, 'audio');
setMediaLibOpen(false);
showToast('🔊 "' + r.name + '" agregado a la pista de audio', 'info');
}
async function addStickerResult(r: StickerResult) {
const assetId = uid();
try { await putAsset(assetId, r.blob); } catch (e) { console.error('[MediaLib] asset sticker:', e); }
const url = URL.createObjectURL(r.blob);
const sibs = getSiblingsIntervals('image', activeLaneIds.image, new Set());
const { start: s0 } = resolveMagneticSlot(playheadRef.current, r.duration, sibs, [playheadRef.current], 0.05);
const ov: ImageOverlay = { id: uid(), assetId, name: r.name, gen: 'sticker', url, start: s0, end: s0 + r.duration, x: REF_WIDTH * r.x, y: REF_HEIGHT * r.y, size: r.size, rotate: 0, fadeIn: r.fadeIn, fadeOut: r.fadeOut, laneId: activeLaneIds.image, sticker: { frames: r.frames, fps: r.fps, fw: r.fw, fh: r.fh, loop: r.loop } };
setImageOverlays((prev) => [...prev, ov]);
selectOnly(ov.id, 'image');
setMediaLibOpen(false);
showToast('✨ Sticker "' + r.name + '" agregado (' + r.frames + ' frames con alpha)', 'info');
}
async function addCommentResult(blob: Blob) {
const assetId = uid();
try { await putAsset(assetId, blob); } catch (e) { console.error('[CommentStudio] No se pudo guardar el asset:', e); }
const url = URL.createObjectURL(blob);
const sibs = getSiblingsIntervals('image', activeLaneIds.image, new Set());
const { start: s0 } = resolveMagneticSlot(playheadRef.current, 5, sibs, [playheadRef.current], 0);
const ov: ImageOverlay = { id: uid(), assetId, name: 'Comentario', gen: 'comment', url, start: s0, end: s0 + 5, x: REF_WIDTH * 0.5, y: REF_HEIGHT * 0.5, size: 46, rotate: 0, fadeIn: 0, fadeOut: 0, laneId: activeLaneIds.image };
setImageOverlays((prev) => [...prev, ov]);
setSelectedImageId(ov.id);
setCommentStudioOpen(false);
showToast('💬 Comentario agregado a la pista de imágenes (5s)', 'info');
}
async function addOpeningResult(blob: Blob, fallbackDuration: number, width: number, height: number) {
  const assetId = uid();
  try { await putAsset(assetId, blob); } catch (err) { console.error('[OpeningStudio] No se pudo guardar el asset:', err); }
  const url = URL.createObjectURL(blob);
  const meta = await probeVideoMeta(url);
  const dur = Math.max(0.5, meta.duration || fallbackDuration);
  const sibs = getSiblingsIntervals('video', activeLaneIds.video, new Set());
  const { start } = resolveMagneticSlot(playheadRef.current, dur, sibs, [playheadRef.current], 0.05);
  const vo: VideoOverlay = {
    id: uid(), assetId, name: 'Opening Studio.webm', gen: 'opening', url, start, end: start + dur, offset: 0,
    x: REF_WIDTH * 0.5, y: REF_HEIGHT * 0.5, size: 100, rotate: 0,
    fadeIn: 0, fadeOut: 0, muted: true, shape: 'none', hasAudio: false,
    srcW: meta.width || width, srcH: meta.height || height, laneId: activeLaneIds.video,
  };
  setVideoOverlays((prev) => [...prev, vo]);
  setSelectedVoId(vo.id);
  setOpeningStudioOpen(false);
  showToast('Opening agregado como capa de video en la timeline', 'info', 5000);
}
async function addTitleStudioResult(blob: Blob, fallbackDuration: number, width: number, height: number) {
  const assetId = uid();
  try { await putAsset(assetId, blob); } catch (err) { console.error('[TitleStudio] No se pudo guardar el asset:', err); }
  const url = URL.createObjectURL(blob);
  const meta = await probeVideoMeta(url);
  const dur = Math.max(0.5, meta.duration || fallbackDuration);
  const sibs = getSiblingsIntervals('video', activeLaneIds.video, new Set());
  const { start } = resolveMagneticSlot(playheadRef.current, dur, sibs, [playheadRef.current], 0.05);
  const vo: VideoOverlay = {
    id: uid(), assetId, name: 'Title Studio.webm', gen: 'title', url, start, end: start + dur, offset: 0,
    x: REF_WIDTH * 0.5, y: REF_HEIGHT * 0.5, size: 100, rotate: 0,
    fadeIn: 0, fadeOut: 0, muted: true, shape: 'none', hasAudio: false,
    srcW: meta.width || width, srcH: meta.height || height, laneId: activeLaneIds.video,
  };
  setVideoOverlays((prev) => [...prev, vo]);
  setSelectedVoId(vo.id);
  setTitleStudioOpen(false);
  showToast('Título cinematográfico agregado a la timeline', 'info', 5000);
}
// Un modelo "no entra" cuando el heap WASM se agota o el export no coincide
// con la versión de transformers.js. Lo detectamos por el texto del error.
function asrIsMemoryError(e: any): boolean {
  const m = String((e && e.message) || e || "");
  return /bad_alloc|OrtRun|error code = 6|Unsupported model type|out of memory|memory access|Cannot grow/i.test(m);
}
// Baja un solo escalón: si Equilibrado entra en el equipo, no tiene
// sentido caer hasta Veloz desde Pro.
function asrNextLighter(currentId: string): (typeof ASR_MODELS)[number] | null {
  const sorted = ASR_MODELS.slice().sort((a, b) => (a.factorDesktop ?? 1) - (b.factorDesktop ?? 1));
  const i = sorted.findIndex((m) => m.id === currentId);
  if (i <= 0) return null;
  return sorted[i - 1];
}
async function generateSubtitles(clip: Clip, model: (typeof ASR_MODELS)[number], lang: AsrLanguage, remember: boolean) {
setSubtitleFor(null);
if (remember) writeAsrPref(model.id, lang);
setAsrProgress({ phase: 'model', pct: 0 });
await yieldToMain();
try {
const audio = await decodeSegment16k(clip.url, clip.trimStart, clip.trimEnd);
await yieldToMain();
if (!audio) { setAsrProgress(null); showToast('⚠️ No se pudo extraer el audio de este clip', 'warn'); return; }
const words = await transcribeSegmentChunked({
modelId: model.id, hf: model.hf, language: lang, audio,
onModelProgress: (pct) => setAsrProgress(pct >= 100 ? { phase: 'transcribe', pct: 5 } : { phase: 'model', pct }),
onTranscribeProgress: (pct) => setAsrProgress({ phase: 'transcribe', pct }),
});
setAsrProgress(null);
if (!words.length) { showToast('⚠️ Whisper no encontró habla en este clip', 'warn'); return; }
const caps = groupWordsIntoCaptions(words, 4, 2.4, 0.4);
if (!caps.length) { showToast('⚠️ La transcripción no produjo subtítulos agrupables', 'warn'); return; }
const idx = clipsRef.current.findIndex((c) => c.id === clip.id);
if (idx < 0) return;
const base = videoStartsRef.current[idx];
const speed = clip.speed || 1;
const subs: TextOverlay[] = caps.map((cp) => {
const subStart = base + cp.start / speed;
const subEnd = base + cp.end / speed;
const subWords: WordTiming[] = (words || [])
  .map((w: any) => {
    const ws = Number(w.start ?? w.t0 ?? w.from ?? 0);
    const we = Number(w.end ?? w.t1 ?? w.to ?? ws + 0.25);
    const textW = String(w.word ?? w.text ?? '').trim();
    return { word: textW, start: base + ws / speed, end: base + Math.max(we, ws + 0.08) / speed };
  })
  .filter((w: WordTiming) => w.word && w.end > subStart + 0.01 && w.start < subEnd - 0.01);
return {
  id: uid(), text: cp.text,
  start: subStart, end: subEnd,
  x: REF_WIDTH * 0.5, y: REF_HEIGHT * 0.9, size: Math.round(REF_HEIGHT * 0.05),
  bold: true, font: 'sans', color: '#ffffff', fadeIn: 0, fadeOut: 0, outline: true, kind: 'subtitulo',
  subStyle: 'karaoke-color', highlightColor: '#facc15', words: subWords.length ? subWords : undefined,
};
});
subs.forEach((sub) => { sub.laneId = activeLaneIds.subtitle; });
const placed = placeSubtitleBlocks(subs, base, base + effLen(clip));
if (!placed.length) { showToast('⚠️ La transcripción no produjo bloques ubicables en este clip', 'warn'); return; }
setTextOverlays((prev) => replaceSubtitleRange(prev, placed, activeLaneIds.subtitle));
showToast(`✅ ${placed.length} subtítulos con ${(AD.models[model.id]?.label ?? model.label)} · editá cualquier bloque en la pista T`, 'info', 5000);
} catch (e: any) {
console.error('[ASR]', e);
if (asrIsMemoryError(e)) {
  const light = asrNextLighter(model.id);
  setAsrProgress(null);
  if (light && light.id !== model.id) {
    showToast(`⚠️ ${(AD.models[model.id]?.label ?? model.label)} no entró en la memoria del navegador. Reintentando con ${(AD.models[light.id]?.label ?? light.label)}…`, "warn", 6000);
    void generateSubtitles(clip, light, lang, remember);
    return;
  }
  showToast("⚠️ El modelo no entró en la memoria del navegador. Cerrá pestañas pesadas o usá el modelo veloz.", "warn", 8000);
  return;
}
setAsrProgress(null);
showToast(`❌ Subtítulos: ${e?.message || 'error'} — revisá la consola`, 'warn', 6000);
}
}

// ===== RECORTE DE SILENCIOS: detectar tramos de habla y aplicar el corte =====
async function generateSubtitlesFromOverlay(vo: VideoOverlay, model: (typeof ASR_MODELS)[number], lang: AsrLanguage, remember: boolean) {
  if (!vo.hasAudio) { showToast('⚠️ Esta superposición no tiene una pista de audio detectable', 'warn'); return; }
  if (remember) writeAsrPref(model.id, lang);
  setAsrProgress({ phase: 'model', pct: 0 });
  await yieldToMain();
  try {
    const sourceDuration = Math.max(0.05, vo.end - vo.start);
    const audio = await decodeSegment16k(vo.url, vo.offset, vo.offset + sourceDuration);
    await yieldToMain();
    if (!audio) { setAsrProgress(null); showToast('⚠️ No se pudo extraer el audio de esta superposición', 'warn'); return; }
    const words = await transcribeSegmentChunked({
      modelId: model.id, hf: model.hf, language: lang, audio,
      onModelProgress: (pct) => setAsrProgress(pct >= 100 ? { phase: 'transcribe', pct: 5 } : { phase: 'model', pct }),
      onTranscribeProgress: (pct) => setAsrProgress({ phase: 'transcribe', pct }),
    });
    setAsrProgress(null);
    if (!words.length) { showToast('⚠️ Whisper no encontró habla en esta superposición', 'warn'); return; }
    const caps = groupWordsIntoCaptions(words, 4, 2.4, 0.4);
    if (!caps.length) { showToast('⚠️ La transcripción no produjo subtítulos agrupables', 'warn'); return; }
    const subs: TextOverlay[] = caps.map((cp) => {
      const subStart = vo.start + cp.start;
      const subEnd = vo.start + cp.end;
      const subWords: WordTiming[] = words.map((w: any) => {
        const ws = Number(w.start ?? w.t0 ?? w.from ?? 0);
        const we = Number(w.end ?? w.t1 ?? w.to ?? ws + 0.25);
        return { word: String(w.word ?? w.text ?? '').trim(), start: vo.start + ws, end: vo.start + Math.max(we, ws + 0.08) };
      }).filter((w: WordTiming) => w.word && w.end > subStart + 0.01 && w.start < subEnd - 0.01);
      return {
        id: uid(), text: cp.text, start: subStart, end: subEnd,
        x: REF_WIDTH * 0.5, y: REF_HEIGHT * 0.9, size: Math.round(REF_HEIGHT * 0.05),
        bold: true, font: 'sans', color: '#ffffff', fadeIn: 0, fadeOut: 0, outline: true, kind: 'subtitulo',
        subStyle: 'karaoke-color', highlightColor: '#facc15', words: subWords.length ? subWords : undefined,
        laneId: activeLaneIds.subtitle,
      };
    });
    const placed = placeSubtitleBlocks(subs, vo.start, vo.end);
if (!placed.length) { showToast('⚠️ La transcripción no produjo bloques ubicables en esta superposición', 'warn'); return; }
setTextOverlays((prev) => replaceSubtitleRange(prev, placed, activeLaneIds.subtitle));
    showToast(`✅ ${placed.length} subtítulos generados desde la superposición «${vo.name}»`, 'info', 5000);
  } catch (e: any) {
    console.error('[ASR overlay]', e);
if (asrIsMemoryError(e)) {
  const light = asrNextLighter(model.id);
  setAsrProgress(null);
  if (light && light.id !== model.id) {
    showToast(`⚠️ ${(AD.models[model.id]?.label ?? model.label)} no entró en la memoria del navegador. Reintentando con ${(AD.models[light.id]?.label ?? light.label)}…`, "warn", 6000);
    void generateSubtitlesFromOverlay(vo, light, lang, remember);
    return;
  }
  showToast("⚠️ El modelo no entró en la memoria del navegador. Cerrá pestañas pesadas o usá el modelo veloz.", "warn", 8000);
  return;
}
    setAsrProgress(null);
    showToast(`❌ Subtítulos de superposición: ${e?.message || 'error'}`, 'warn', 6000);
  }
}

async function detectSilences(clip: Clip) {
setSilenceBusy(true);
setSilencePlan(null);
setSilenceMsg(null);
try {
const audio: any = await decodeSegment16k(clip.url, clip.trimStart, clip.trimEnd);
if (!audio) { setSilenceMsg('⚠️ No se pudo extraer el audio de este clip.'); return; }
// decodeSegment16k puede devolver el PCM en distintas formas según asr.ts:
const pcm: Float32Array | null =
audio instanceof Float32Array ? audio :
typeof audio?.getChannelData === 'function' ? (audio.getChannelData(0) as Float32Array) :
audio?.channelData instanceof Float32Array ? audio.channelData :
audio?.samples instanceof Float32Array ? audio.samples :
audio?.pcm instanceof Float32Array ? audio.pcm :
audio?.data instanceof Float32Array ? audio.data : null;
const srHz = typeof audio?.sampleRate === 'number' && audio.sampleRate > 0 ? audio.sampleRate : 16000;
const span = clip.trimEnd - clip.trimStart;
let local: { s: number; e: number }[] = [];
await yieldToMain();
if (silenceCfg.method === 'whisper') {
const pref = readAsrPref();
const modelId = (pref?.model || 'tiny') as AsrModelId;
const modelRaw = ASR_MODELS.find((m) => m.id === modelId) || ASR_MODELS[0];
const model = (modelRaw.plus && !isPlus) ? ASR_MODELS[0] : modelRaw;
const lang = (pref?.lang || 'es') as AsrLanguage;
const words = await transcribeSegmentChunked({
  modelId: model.id,
  hf: model.hf,
  language: lang,
  audio,
  onModelProgress: (pct) => setSilencePct(Math.round(pct * 0.4)),
  onTranscribeProgress: (pct) => setSilencePct(40 + Math.round(pct * 0.55)),
});
console.log('[Silencios] palabras de Whisper:', words?.length ?? 0);
if (words?.[0]) console.log('[Silencios] muestra de palabra:', JSON.stringify(words[0]));
const wordZones = (words || []).map((w: any) => {
const s = Number(w.start ?? w.t0 ?? w.from);
const e = Number(w.end ?? w.t1 ?? w.to);
return Number.isFinite(s) ? { s, e: Number.isFinite(e) && e > s ? e : s + 0.4 } : null;
}).filter((x): x is { s: number; e: number } => x !== null);
if (pcm && pcm.length) {
const sound = await energySpeechIntervalsAsync(pcm, srHz, 0.25, 0.12, 0.06, 0.06);
const validated = sound.filter((b) => {
const bl = b.e - b.s;
if (bl <= 0) return false;
const ov = wordZones.reduce((a, w) => a + Math.max(0, Math.min(b.e, w.e) - Math.max(b.s, w.s)), 0);
return ov / bl >= 0.25;
});
console.log(`[Silencios] ráfagas de energía validadas por Whisper: ${validated.length} de ${sound.length}`);
local = mergeSpeechIntervals(validated, silenceCfg.minSilence, 0.2, silenceCfg.pad + 0.18, silenceCfg.pad, 0, span);
} else {
local = mergeSpeechIntervals(wordZones, silenceCfg.minSilence, 0.2, silenceCfg.pad + 0.18, silenceCfg.pad, 0, span);
}
} else {
if (!pcm || pcm.length === 0) { setSilenceMsg('⚠️ El audio decodificado no trajo muestras utilizables para el modo Energía.'); return; }
setSilencePct(15);
local = await energySpeechIntervalsAsync(pcm, srHz, silenceCfg.minSilence, 0.2, silenceCfg.pad + 0.18, silenceCfg.pad, (pct) => setSilencePct(pct));
}
console.log('[Silencios] tramos de habla detectados:', local.length);
const segments = local.map((x) => ({ s: clip.trimStart + x.s, e: clip.trimStart + x.e }));
const kept = segments.reduce((a, x) => a + (x.e - x.s), 0);
const removed = Math.max(0, span - kept);
if (!segments.length) { setSilenceMsg('⚠️ No se detectó habla en este clip: nada que recortar. Probá bajando el "silencio mínimo" o cambiá de método.'); return; }
if (removed < 0.25) { setSilenceMsg(`✨ Casi no hay silencios acá: solo se cortarían ${removed.toFixed(2)}s. Si querés recortar igual, bajá el "silencio mínimo" o el colchón.`); return; }
setSilencePlan({ segments, kept, removed });
} catch (e: any) {
console.error('[Silencios]', e);
setSilenceMsg(`❌ ${e?.message || 'error inesperado'} (detalle en consola)`);
} finally {
setSilenceBusy(false);
setSilencePct(0);
}
}
function applySilencePlan(targetId?: string) {
const clip = clips.find((c) => c.id === (targetId || silenceFor));
if (!clip || !silencePlan) return;
const idx = clips.findIndex((c) => c.id === clip.id);
const segs = silencePlan.segments;
const newClips = segs.map((sg, i) => ({ ...clip, id: uid(), trimStart: sg.s, trimEnd: sg.e, transition: i === segs.length - 1 ? clip.transition : { type: 'none' as TransitionType, duration: 0 } }));
setClips((prev) => { const n = [...prev]; n.splice(idx, 1, ...newClips); return n; });
setAudioTracks((prev) => {
const lt = prev.find((t) => t.sourceVideoId === clip.id && !t.released);
if (!lt) return prev;
const i2 = prev.findIndex((t) => t.id === lt.id);
const repl = newClips.map((nc) => ({ ...lt, id: uid(), sourceVideoId: nc.id, fadeIn: 0, fadeOut: 0 }));
const n = [...prev]; n.splice(i2, 1, ...repl); return n;
});
showToast(`✂️ Silencios recortados: ${segs.length} tramos de habla · ${silencePlan.removed.toFixed(1)}s eliminados`, 'info', 6000);
setSilenceFor(null); setSilencePlan(null);
}

  function setExportPausedBoth(v: boolean) { exportPausedRef.current = v; setExportPaused(v); }
async function waitWhileExportPaused() {
while (exportPausedRef.current && !exportCancelledRef.current) { await new Promise((r) => setTimeout(r, 150)); }
if (exportCancelledRef.current) throw new Error("EXPORT_CANCELLED");
}
function cancelExport() {
exportCancelledRef.current = true; exportPausedRef.current = false; setExportPaused(false);
if (exportFFRef.current) { try { exportFFRef.current.terminate(); } catch (e) {} }
}
// ===== CAPTURA DEL PUNTO MEDIO: miniatura estática real del proyecto =====
async function captureProjectFrame(atTime: number, token: { cancelled: boolean }): Promise<string | null> {
const W = 480;
const H = Math.max(2, Math.round((W * REF_HEIGHT) / REF_WIDTH));
const k = W / REF_WIDTH;
const canvas = document.createElement('canvas');
canvas.width = W; canvas.height = H;
const ctx = canvas.getContext('2d');
if (!ctx) return null;
ctx.fillStyle = '#000000';
ctx.fillRect(0, 0, W, H);
const opened: HTMLVideoElement[] = [];
const grabFrame = async (url: string, t: number): Promise<HTMLVideoElement | null> => {
if (!url) return null;
const v = document.createElement('video');
opened.push(v);
v.muted = true; v.playsInline = true; v.preload = 'auto';
v.src = url;
await new Promise<void>((res) => { const done = () => res(); v.onloadedmetadata = done; v.onerror = done; window.setTimeout(done, 5000); });
if (token.cancelled || !v.videoWidth) return null;
await new Promise<void>((res) => { const done = () => res(); v.onseeked = done; v.onerror = done; try { v.currentTime = Math.min(Math.max(t, 0), Math.max(0, (v.duration || t) - 0.05)); } catch (e) { done(); } window.setTimeout(done, 5000); });
if (token.cancelled || !v.videoWidth) return null;
return v;
};
const fadeAlpha = (o: { start: number; end: number; fadeIn: number; fadeOut: number }) => {
const wl = o.end - o.start; const liw = atTime - o.start;
let a = 1;
if (o.fadeIn > 0 && liw < o.fadeIn) a = Math.max(liw / o.fadeIn, 0);
if (o.fadeOut > 0 && liw > wl - o.fadeOut) a = Math.max((wl - liw) / o.fadeOut, 0);
return a;
};
try {
const loc = locateVideo(atTime, clips, videoStarts);
if (loc.index >= 0 && atTime < videoTotal - 0.0005) {
const clip = clips[loc.index];
const len = effLen(clip);
let alpha = 1;
if (clip.fadeIn > 0 && loc.localProj < clip.fadeIn) alpha = Math.max(loc.localProj / clip.fadeIn, 0);
if (clip.fadeOut > 0 && loc.localProj > len - clip.fadeOut) alpha = Math.max((len - loc.localProj) / clip.fadeOut, 0);
const v = await grabFrame(previewSrc(clip), Math.min(loc.localFile, clip.trimEnd));
if (v) {
const rot = clip.rotate;
const swap = rot === 90 || rot === 270;
const ew = swap ? H : W;
const eh = swap ? W : H;
const s = exportSettings.fit === 'recortar' ? Math.max(ew / v.videoWidth, eh / v.videoHeight) : Math.min(ew / v.videoWidth, eh / v.videoHeight);
const dw = v.videoWidth * s;
const dh = v.videoHeight * s;
const posX = rot === 90 ? clip.cropY : rot === 180 ? 1 - clip.cropX : rot === 270 ? 1 - clip.cropY : clip.cropX;
const posY = rot === 90 ? 1 - clip.cropX : rot === 180 ? 1 - clip.cropY : rot === 270 ? clip.cropX : clip.cropY;
const css = specToCss(effSpec(clip), k);
ctx.save();
ctx.globalAlpha = alpha;
ctx.translate(W / 2, H / 2);
ctx.rotate((rot * Math.PI) / 180);
if (css !== 'none') ctx.filter = css;
ctx.drawImage(v, -ew / 2 - (dw - ew) * posX, -eh / 2 - (dh - eh) * posY, dw, dh);
ctx.restore();
}
}
if (token.cancelled) return null;
const shots: { key: number; run: () => Promise<void> }[] = [];
imageOverlays.forEach((img, i) => {
if (atTime < img.start || atTime > img.end || isLaneMuted(img.laneId)) return;
shots.push({ key: paintKeyOf(img.laneId, 'image', i), run: async () => {
const im = new Image();
im.src = img.url;
await new Promise<void>((res) => { im.onload = () => res(); im.onerror = () => res(); window.setTimeout(res, 4000); });
if (token.cancelled || !im.naturalWidth) return;
const an = animOffsets(img, atTime, REF_WIDTH, REF_HEIGHT);
const ist = img.sticker;
const ilw = atTime - img.start;
const ifi = ist ? (ist.loop ? ((Math.floor(ilw * ist.fps) % ist.frames) + ist.frames) % ist.frames : Math.min(ist.frames - 1, Math.max(0, Math.floor(ilw * ist.fps)))) : 0;
const isx = ist ? ifi * ist.fw : 0;
const isw = ist ? ist.fw : im.naturalWidth;
const ish = ist ? ist.fh : im.naturalHeight;
const dw = (img.size / 100) * REF_WIDTH * k;
const dh = dw * (ish / Math.max(1, isw));
let isrc: CanvasImageSource = im;
let irx = isx; let irw = isw; let irh = ish;
if (img.chroma) {
const ioff = document.createElement('canvas');
ioff.width = Math.max(2, Math.round(dw)); ioff.height = Math.max(2, Math.round(dh));
const ioctx = ioff.getContext('2d', { willReadFrequently: true });
if (ioctx) {
ioctx.drawImage(im, isx, 0, isw, ish, 0, 0, ioff.width, ioff.height);
const irgb = hexToRgb255(img.chromaColor || '#00ff00');
const iMax = 441.67295593;
const iSim = clamp(img.chromaSimilarity ?? 0.16, 0.01, 0.6) * iMax;
const iBl = clamp(img.chromaBlend ?? 0.05, 0, 0.4) * iMax;
const iSimSq = iSim * iSim;
const iOutSq = (iSim + iBl) * (iSim + iBl);
const ifr = ioctx.getImageData(0, 0, ioff.width, ioff.height);
const idd = ifr.data;
for (let p = 0; p < idd.length; p += 4) {
const dr = idd[p] - irgb[0], dg = idd[p + 1] - irgb[1], db = idd[p + 2] - irgb[2];
const q = dr * dr + dg * dg + db * db;
if (q <= iSimSq) idd[p + 3] = 0;
else if (iBl > 0.5 && q < iOutSq) idd[p + 3] = Math.round(idd[p + 3] * (Math.sqrt(q) - iSim) / iBl);
}
ioctx.putImageData(ifr, 0, 0);
isrc = ioff; irx = 0; irw = ioff.width; irh = ioff.height;
}
}
ctx.save();
ctx.globalAlpha = fadeAlpha(img) * ((an as any).alphaMul ?? 1);
ctx.translate(img.x * k + an.dx * k, img.y * k + an.dy * k);
ctx.scale(an.f, an.f);
ctx.rotate((img.rotate * Math.PI) / 180);
ctx.drawImage(isrc, irx, 0, irw, irh, -dw / 2, -dh / 2, dw, dh);
ctx.restore();
} });
});
textOverlays.forEach((txt, i) => {
if (atTime < txt.start || atTime > txt.end || isLaneMuted(txt.laneId)) return;
const fam: 'subtitle' | 'text' = txt.kind === 'subtitulo' ? 'subtitle' : 'text';
shots.push({ key: paintKeyOf(txt.laneId, fam, i), run: async () => {
const an = animOffsets(txt, atTime, REF_WIDTH, REF_HEIGHT);
const subFx = txt.kind === 'subtitulo' ? subtitleEffectOffsets(txt, atTime, REF_HEIGHT) : { dy: 0, scale: 1, alpha: 1 };
const mode = txt.subStyle || 'static';
const words = mode === 'static' ? [] : getEffectiveWords(txt);
const activeIdx = words.findIndex((w) => atTime >= w.start && atTime <= w.end);
const hi = txt.highlightColor || '#facc15';
let label = txt.text;
let fs = txt.size;
if (mode === 'single-word' && words.length) { label = words[activeIdx >= 0 ? activeIdx : 0].word; fs = Math.round(txt.size * 1.28); }
if (mode === 'static' && (txt.animIn === 'typewriter' || txt.subtitleEffect === 'typewriter')) {
const liw = atTime - txt.start;
const p = clamp(liw / Math.max(0.1, txt.subtitleEffect === 'typewriter' ? (txt.subtitleEffectDur ?? 0.8) : (txt.animInDur ?? 0.6)), 0, 1);
label = txt.text.slice(0, Math.max(1, Math.ceil(p * txt.text.length)));
}
const fontPx = Math.max(4, fs * k);
await ensureStudioFontLoaded(txt.font, txt.bold, label);
ctx.save();
ctx.globalAlpha = fadeAlpha(txt) * ((an as any).alphaMul ?? 1) * subFx.alpha;
ctx.translate(txt.x * k + an.dx * k, txt.y * k + (an.dy + subFx.dy) * k);
ctx.scale(an.f * subFx.scale, an.f * subFx.scale);
ctx.textAlign = 'center';
ctx.textBaseline = 'middle';
ctx.font = (txt.bold ? '700 ' : '400 ') + fontPx + 'px ' + FONT_STACKS[txt.font];
const paint = (s: string, cx: number, color: string, boxed: boolean) => {
if (boxed) {
const bw = ctx.measureText(s).width;
ctx.fillStyle = hi;
ctx.fillRect(cx - bw / 2 - fontPx * 0.22, -fontPx * 0.62, bw + fontPx * 0.44, fontPx * 1.24);
}
if (txt.shadow) {
ctx.shadowColor = txt.shadowColor || '#000000';
ctx.shadowBlur = fontPx * 0.35;
ctx.shadowOffsetX = (txt.shadowX ?? 4) * k;
ctx.shadowOffsetY = (txt.shadowY ?? 4) * k;
} else {
ctx.shadowColor = 'rgba(0,0,0,0.85)';
ctx.shadowBlur = fontPx * 0.2;
ctx.shadowOffsetY = 2 * k;
}
if (txt.outline && !boxed) {
ctx.lineWidth = Math.max(1, fontPx * 0.09);
ctx.strokeStyle = '#000000';
ctx.strokeText(s, cx, 0);
}
ctx.shadowColor = 'transparent';
ctx.fillStyle = color;
ctx.fillText(s, cx, 0);
};
if ((mode === 'karaoke-color' || mode === 'karaoke-box') && words.length) {
const gap = fontPx * 0.28;
const widths = words.map((w) => ctx.measureText(w.word).width);
const total = widths.reduce((x, y) => x + y, 0) + gap * Math.max(0, words.length - 1);
let cursor = -total / 2;
words.forEach((w, wi) => {
const act = wi === activeIdx;
const col = mode === 'karaoke-box' ? (act ? '#0f1419' : txt.color) : (act ? hi : txt.color);
paint(w.word, cursor + widths[wi] / 2, col, mode === 'karaoke-box' && act);
cursor += widths[wi] + gap;
});
} else {
paint(label, 0, mode === 'single-word' ? hi : txt.color, false);
}
ctx.restore();
} });
});
videoOverlays.forEach((vo, i) => {
if (atTime < vo.start || atTime > vo.end || isLaneMuted(vo.laneId)) return;
shots.push({ key: paintKeyOf(vo.laneId, 'video', i), run: async () => {
const v = await grabFrame(vo.url, vo.offset + (atTime - vo.start));
if (!v || token.cancelled) return;
const an = animOffsets(vo, atTime, REF_WIDTH, REF_HEIGHT);
const dw = Math.max(2, (vo.size / 100) * REF_WIDTH * k);
const dh = Math.max(2, dw * (v.videoHeight / v.videoWidth));
const off = document.createElement('canvas');
off.width = Math.round(dw); off.height = Math.round(dh);
const octx = off.getContext('2d', { willReadFrequently: !!vo.chroma });
if (!octx) return;
octx.drawImage(v, 0, 0, off.width, off.height);
if (vo.chroma) {
const rgb = hexToRgb255(vo.chromaColor || '#00ff00');
const maxDist = 441.67295593;
const simDist = clamp(vo.chromaSimilarity ?? 0.16, 0.01, 0.6) * maxDist;
const blendDist = clamp(vo.chromaBlend ?? 0.05, 0, 0.4) * maxDist;
const simSq = simDist * simDist;
const outerSq = (simDist + blendDist) * (simDist + blendDist);
const fr = octx.getImageData(0, 0, off.width, off.height);
const d = fr.data;
for (let p = 0; p < d.length; p += 4) {
const dr = d[p] - rgb[0], dg = d[p + 1] - rgb[1], db = d[p + 2] - rgb[2];
const q = dr * dr + dg * dg + db * db;
if (q <= simSq) d[p + 3] = 0;
else if (blendDist > 0.5 && q < outerSq) d[p + 3] = Math.round(d[p + 3] * (Math.sqrt(q) - simDist) / blendDist);
}
octx.putImageData(fr, 0, 0);
}
ctx.save();
ctx.globalAlpha = fadeAlpha(vo) * ((an as any).alphaMul ?? 1);
ctx.translate(vo.x * k + an.dx * k, vo.y * k + an.dy * k);
ctx.scale(an.f, an.f);
ctx.rotate((vo.rotate * Math.PI) / 180);
if (vo.shape === 'circle') {
ctx.beginPath(); ctx.ellipse(0, 0, dw / 2, dh / 2, 0, 0, Math.PI * 2); ctx.clip();
} else if (vo.shape === 'round') {
const r = Math.min(dw, dh) * 0.1;
ctx.beginPath();
ctx.moveTo(-dw / 2 + r, -dh / 2);
ctx.arcTo(dw / 2, -dh / 2, dw / 2, dh / 2, r);
ctx.arcTo(dw / 2, dh / 2, -dw / 2, dh / 2, r);
ctx.arcTo(-dw / 2, dh / 2, -dw / 2, -dh / 2, r);
ctx.arcTo(-dw / 2, -dh / 2, dw / 2, -dh / 2, r);
ctx.closePath(); ctx.clip();
}
ctx.drawImage(off, -dw / 2, -dh / 2, dw, dh);
ctx.restore();
} });
});
shots.sort((a, b) => a.key - b.key);
for (const s of shots) { if (token.cancelled) return null; await s.run(); }
if (token.cancelled) return null;
return canvas.toDataURL('image/jpeg', 0.85);
} finally {
for (const v of opened) { try { v.pause(); v.removeAttribute('src'); v.load(); } catch (e) {} }
}
}
useEffect(() => {
if (!showExportModal || exporting) return;
const token = { cancelled: false };
setExportThumbBusy(true);
const timer = window.setTimeout(() => {
captureProjectFrame(projectDuration / 2, token)
.then((url) => { if (!token.cancelled && url) setExportThumb(url); })
.catch((e) => { console.warn('[ExportShot] No se pudo generar la captura:', e); })
.finally(() => { if (!token.cancelled) setExportThumbBusy(false); });
}, 240);
return () => { token.cancelled = true; window.clearTimeout(timer); };
// eslint-disable-next-line react-hooks/exhaustive-deps
}, [showExportModal, exporting, projectDuration, clips, imageOverlays, textOverlays, videoOverlays, exportSettings.ratio, exportSettings.fit, proxyVersion]);
  async function openExportModal() {
    if (projectDuration === 0) { showToast('⚠️ No hay nada en la timeline para exportar', 'warn'); return; }
    for (const vo of videoOverlaysRef.current) {
      const b = vo.assetId ? await getAsset(vo.assetId).catch(() => null) : null;
      if (b && b.size > EXTRACT_THRESHOLD) {
        showToast(`⚠️ La capa "${vo.name}" pesa ${(b.size / 1073741824).toFixed(2)} GB y el export la cargaría entera en memoria. Arrastrala a V1: ahí se lee por fragmentos.`, 'warn', 11000);
        selectOnly(vo.id, 'video');
        return;
      }
    }
    setShowExportModal(true);
  }

// ===== FASE 6 · PASO 3b: EXPORT ESCALABLE (CHUNKED) =====
// Video por chunks alimentados por byte-ranges, audio continuo en un solo
// encode, overlays por chunk restando chunkStart. Validado en /lab-pipeline
// (tests 8-13) sobre Blade Runner 3.48GB: deriva ≤1 frame, 5.1 intacto.
async function runExportChunked() {
exportCancelledRef.current = false; exportPausedRef.current = false; setExportPaused(false);
// FASE 6.11: las capas de superposición (VO) ya son bienvenidas en el export chunked.
const heavyIdx = clips.map((c, i) => ({ c, i })).filter(({ c }) => (c.bytes ?? 0) > EXTRACT_THRESHOLD);
const tooLong = heavyIdx.find(({ c }) => effLen(c) > CHUNKED_AUDIO_MAX_SECS);
if (tooLong) {
showToast(`⚠️ "${tooLong.c.name}" supera los 10 min: recortalo para el export escalable v1 (techo de RAM del audio por byte-ranges).`, 'warn', 9000);
return;
}
setExporting(true);
previewQueueRef.current = [];
if (previewFFRef.current) { try { await previewFFRef.current.terminate(); } catch (e) {} previewFFRef.current = null; }
setExportProgress({ phase: 'preparing', percent: 0, speed: 0 });
showToast('🧩 Clip pesado detectado → export escalable por chunks', 'info', 5000);
const ffLogs: string[] = [];
let ff: any = null;
try {
const { FFmpeg } = await loadFFmpegLib();
ff = new FFmpeg();
ff.on('log', ({ message }: any) => { console.log('[FFmpeg Chunked]', message); ffLogs.push(String(message)); if (ffLogs.length > 300) ffLogs.shift(); });
exportFFRef.current = ff;
const coreURL = await toBlobURL('/ffmpeg-core.js', 'text/javascript');
const wasmURL = await toBlobURL('/ffmpeg-core.wasm', 'application/wasm');
await ff.load({ coreURL, wasmURL });
const vp9Alpha = await hasLibvpxVp9Decoder(ff, ffLogs);
const vp9Hint: string[] = vp9Alpha ? ['-c:v', 'libvpx-vp9'] : [];
const FPS = 30; const CHUNK_TARGET = 60; const LOOKAHEAD = 0.25;
const targetW = Math.max(2, Math.round((REF_WIDTH * resInfo.factor) / 2) * 2);
const targetH = Math.max(2, Math.round((REF_HEIGHT * resInfo.factor) / 2) * 2);
const videoCodecArgs: string[] = ['-c:v', 'libx264', '-preset', qualInfo.preset, '-crf', String(qualInfo.crf264), '-pix_fmt', 'yuv420p'];
const starts = videoStarts;
const total = projectDuration;
// PRE-CHECK: cada clip pesado se prueba con una extracción de 1s ANTES de
// arrancar (nada de morir a los 20 minutos de render por un códec raro).
const willExtract = new Set<number>();
for (const { c, i } of heavyIdx) {
const blob = await getClipSourceBlob(c);
const probe = await extractSegment(blob, c.trimStart, Math.min(c.trimEnd, c.trimStart + 1), () => {});
if (probe) { willExtract.add(i); continue; }
if ((c.bytes ?? 0) <= SAFE_PROC_BYTES) continue; // entero residente alcanza
showToast(`❌ "${c.name}" no es H.264 y supera 1.5GB: el export escalable v1 no puede procesarlo.`, 'warn', 9000);
throw new Error(`precheck: extractor falló para ${c.name}`);
}
// Ventanas protegidas (transiciones) + chunks
const protectedWins: { s: number; e: number }[] = [];
for (let i = 0; i < clips.length - 1; i++) {
const d = blendLen(i);
if (d > 0) protectedWins.push({ s: starts[i + 1], e: starts[i + 1] + d });
}
const chunks = computeChunkBoundaries(total, protectedWins, CHUNK_TARGET, FPS);
// Recursos residentes: fuentes + imágenes + archivos enteros livianos
const loadedFontFiles = new Set<string>();
const fontPaths = new Set<string>();
textOverlays.forEach((txt) => { fontPaths.add(FONT_VARIANTS[txt.font].regular); fontPaths.add(FONT_VARIANTS[txt.font].bold); });
for (const p of fontPaths) {
const fname = p.split('/').pop() as string;
try {
const fontRes = await fetch(p);
if (!fontRes.ok) throw new Error(`HTTP ${fontRes.status}`);
await ff.writeFile(fname, new Uint8Array(await fontRes.arrayBuffer()));
loadedFontFiles.add(fname);
} catch (e) { throw new Error(`No se pudo preparar la fuente ${p} para la exportación: ${e instanceof Error ? e.message : String(e)}`); }
}
// Fuentes CJK: sin esto, han/kana/hangul se exportan como cuadraditos.
await loadCjkFontsForExport(ff, textOverlays, loadedFontFiles, (k) => {
  showToast('⚠️ No se pudo obtener la fuente de ' + CJK_LABEL[k] + ': los subtítulos en ' + CJK_LABEL[k] + ' saldrán incompletos. Colocá NotoSans' + (k === 'sc' ? 'SC' : k === 'jp' ? 'JP' : 'KR') + '.ttf en public/fonts/cjk/ para resolverlo sin conexión.', 'warn', 12000);
});

for (let i = 0; i < imageOverlays.length; i++) {
const ires = await fetch(imageOverlays[i].url);
await ff.writeFile(`img${i}.png`, new Uint8Array(await ires.arrayBuffer()));
}
// Capas de video residentes + máscaras de forma (una sola escritura por export)
const voMaskFile: (string | null)[] = [];
for (let i = 0; i < videoOverlays.length; i++) {
const vo = videoOverlays[i];
if (isLaneMuted(vo.laneId)) { voMaskFile.push(null); continue; }
const vres = await fetch(vo.url);
await ff.writeFile(`vo${i}.webm`, new Uint8Array(await vres.arrayBuffer()));
if (vo.shape !== 'none') {
const sW = vo.srcW || 16; const sH = vo.srcH || 9;
const mW = Math.max(2, Math.round((vo.size / 100) * REF_WIDTH));
const mH = Math.max(2, 2 * Math.round((mW * sH / sW) / 2));
const maskBlob = await generateShapeMask(vo.shape, mW, mH);
if (maskBlob) {
await ff.writeFile(`vomask${i}.png`, new Uint8Array(await maskBlob.arrayBuffer()));
voMaskFile.push(`vomask${i}.png`);
continue;
}
}
voMaskFile.push(null);
}
const wholeFileFor = new Map<number, string>();
for (let i = 0; i < clips.length; i++) {
if (willExtract.has(i)) continue;
const sourceBlob = await getClipSourceBlob(clips[i]);
await ff.writeFile(`v${i}.mp4`, new Uint8Array(await sourceBlob.arrayBuffer()));
wholeFileFor.set(i, `v${i}.mp4`);
}
const rotOf = (r: number) => r === 90 ? 'transpose=1,' : r === 180 ? 'hflip,vflip,' : r === 270 ? 'transpose=2,' : '';
const fitChainFor = (c: Clip) => exportSettings.fit === 'recortar'
? `scale=${REF_WIDTH}:${REF_HEIGHT}:force_original_aspect_ratio=increase,crop=${REF_WIDTH}:${REF_HEIGHT}:(iw-${REF_WIDTH})*${c.cropX}:(ih-${REF_HEIGHT})*${c.cropY}`
: `scale=${REF_WIDTH}:${REF_HEIGHT}:force_original_aspect_ratio=decrease,pad=${REF_WIDTH}:${REF_HEIGHT}:(ow-iw)/2:(oh-ih)/2`;
const chunkBlobs: Uint8Array[] = [];
let totalFetched = 0;
renderStartRef.current = performance.now();
// ===== FASE 1: VIDEO POR CHUNKS =====
for (const chk of chunks) {
await waitWhileExportPaused();
const cs = chk.start; const ce = chk.end;
setExportProgress({ phase: 'rendering', percent: Math.round((chk.index / chunks.length) * 85), speed: 0 });
showToast(`🧩 Chunk ${chk.index + 1}/${chunks.length} · ${cs.toFixed(0)}s–${ce.toFixed(0)}s`, 'info', 2000);
const inChunk: any[] = [];
for (let i = 0; i < clips.length; i++) {
const clip = clips[i];
const tlS = starts[i]; const tlE = starts[i] + effLen(clip);
const oS = Math.max(cs, tlS); const oE = Math.min(ce, tlE);
if (oE <= oS) continue;
const clipLocalStartTL = oS - tlS;
inChunk.push({ idx: i, clip, localStart: oS - cs, len: oE - oS, clipLocalStartTL, fileStart: clip.trimStart + clipLocalStartTL * clip.speed, fileEnd: clip.trimStart + (oE - tlS) * clip.speed });
}
const inputArgs: string[] = [];
const tempFiles: string[] = [];
let fc = '';
for (let k = 0; k < inChunk.length; k++) {
const it = inChunk[k];
const clip = it.clip;
let trimA: number; let trimB: number;
if (wholeFileFor.has(it.idx)) {
inputArgs.push('-i', wholeFileFor.get(it.idx)!);
trimA = it.fileStart; trimB = it.fileEnd;
} else {
const blob = await getClipSourceBlob(clip);
const segV = await extractSegment(blob, it.fileStart, it.fileEnd + LOOKAHEAD, () => {});
if (!segV) throw new Error(`extractSegment falló en "${clip.name}" (chunk ${chk.index})`);
totalFetched += segV.fetchedBytes;
const fname = `cv${chk.index}_${k}.h264`;
await ff.writeFile(fname, segV.annexB);
tempFiles.push(fname);
inputArgs.push('-framerate', segV.fps.toFixed(3), '-i', fname);
trimA = Math.max(0, it.fileStart - segV.firstTs);
trimB = trimA + (it.fileEnd - it.fileStart);
}
const sp = clip.speed;
const pts = sp === 1 ? 'setpts=PTS-STARTPTS' : `setpts=(PTS-STARTPTS)/${sp}`;
const effL = effLen(clip);
let vfades = '';
const segTLs = it.clipLocalStartTL;
const segTLe = segTLs + it.len;
if (clip.fadeIn > 0 && segTLs < clip.fadeIn) vfades += `,fade=t=in:st=0:d=${Math.min(clip.fadeIn - segTLs, it.len).toFixed(3)}`;
if (clip.fadeOut > 0 && segTLe > effL - clip.fadeOut) {
const st = Math.max(0, (effL - clip.fadeOut) - segTLs);
vfades += `,fade=t=out:st=${st.toFixed(3)}:d=${Math.min(clip.fadeOut, it.len - st).toFixed(3)}`;
}
const fFF = specToFF(effSpec(clip));
fc += `[${k}:v]trim=${trimA.toFixed(6)}:${trimB.toFixed(6)},${pts},${rotOf(clip.rotate)}fps=${FPS},${fitChainFor(clip)}${fFF ? ',' + fFF : ''}${vfades}[cv${k}];`;
}
let currentVideoLabel: string;
if (inChunk.length === 0) {
fc += `color=c=black:s=${REF_WIDTH}x${REF_HEIGHT}:d=${(ce - cs).toFixed(6)}:r=${FPS}[cvblack];`;
currentVideoLabel = 'cvblack';
} else if (inChunk.length === 1) currentVideoLabel = 'cv0';
else {
let prevLabel = 'cv0';
let cumulative = inChunk[0].len;
for (let k = 1; k < inChunk.length; k++) {
const prevIdx = inChunk[k - 1].idx;
if (prevIdx + 1 === inChunk[k].idx && blendLen(prevIdx) > 0) {
const d = blendLen(prevIdx);
const offset = Math.max(cumulative - d, 0);
const xfadeType = XFADE_VALID.has(clips[prevIdx].transition!.type) ? clips[prevIdx].transition!.type : 'fade';
fc += `[${prevLabel}][cv${k}]xfade=transition=${xfadeType}:duration=${d}:offset=${offset.toFixed(6)}[cx${k}];`;
prevLabel = `cx${k}`;
cumulative += inChunk[k].len - d;
} else {
fc += `[${prevLabel}][cv${k}]concat=n=2:v=1:a=0[cc${k}];`;
prevLabel = `cc${k}`;
cumulative += inChunk[k].len;
}
}
currentVideoLabel = prevLabel;
}
// Fondo de duración fija para TODO el chunk. V1 nunca debe decidir
// cuánto dura la composición: si sus clips terminan antes que el chunk,
// el fondo negro sigue avanzando y las capas superiores pueden continuar.
if (inChunk.length > 0) {
fc += `color=c=black:s=${REF_WIDTH}x${REF_HEIGHT}:d=${(ce - cs).toFixed(6)}:r=${FPS}[cvbg];`;
fc += `[cvbg][${currentVideoLabel}]overlay=shortest=0:eof_action=pass:repeatlast=0[cvfull];`;
currentVideoLabel = 'cvfull';
}
// Overlays EN ORDEN DE TIMELINE (fila de arriba = al frente = se encadena último)
let nextInput = inChunk.length;
const overlayOrderC: { family: 'image' | 'text' | 'subtitle' | 'video'; idx: number; key: number }[] = [
...imageOverlays.map((img, i) => ({ family: 'image' as const, idx: i, key: paintKeyOf(img.laneId, 'image', i) })),
...textOverlays.map((t, i) => ({ family: (t.kind === 'subtitulo' ? 'subtitle' : 'text') as 'subtitle' | 'text', idx: i, key: paintKeyOf(t.laneId, t.kind === 'subtitulo' ? 'subtitle' : 'text', i) })),
...videoOverlays.map((v, i) => ({ family: 'video' as const, idx: i, key: paintKeyOf(v.laneId, 'video', i) })),
].sort((a, b) => a.key - b.key);
for (const ov of overlayOrderC) {
if (ov.family === 'image') {
const cimg = imageOverlays[ov.idx];
if (cimg.sticker && !isLaneMuted(cimg.laneId)) {
const st = cimg.sticker;
const cS = Math.max(cimg.start, cs); const cE = Math.min(cimg.end, ce);
if (cE > cS) {
const ci = nextInput++;
inputArgs.push('-loop', '1', '-i', 'img' + ov.idx + '.png');
const shift = cS - cimg.start; const ovDur = cE - cS; const locS = cS - cs;
const cW = Math.round((cimg.size / 100) * REF_WIDTH);
const cD = cimg.end - cimg.start;
const fx = st.loop ? 'mod(floor(t*' + st.fps + '),' + st.frames + ')' : 'min(' + (st.frames - 1) + ',max(0,floor(t*' + st.fps + ')))';
let cf = '';
if (cimg.fadeIn > 0) cf += 'fade=t=in:st=0:d=' + cimg.fadeIn + ':alpha=1,';
if (cimg.fadeOut > 0) cf += 'fade=t=out:st=' + Math.max(cD - cimg.fadeOut, 0) + ':d=' + cimg.fadeOut + ':alpha=1,';
fc += '[' + ci + ':v]format=rgba,crop=w=' + st.fw + ':h=' + st.fh + ":x='" + fx + '*' + st.fw + "':y=0,scale=" + cW + ':-2,' + chromaFilterFF(cimg) + cf + rotOf(cimg.rotate) + 'trim=' + shift.toFixed(6) + ':' + (shift + ovDur).toFixed(6) + ',setpts=PTS-STARTPTS,setpts=PTS+' + locS.toFixed(6) + '/TB[imgc' + ov.idx + '];';
fc += '[' + currentVideoLabel + '][imgc' + ov.idx + ']overlay=x=' + "'" + cimg.x + '-overlay_w/2' + "'" + ':y=' + "'" + cimg.y + '-overlay_h/2' + "'" + ":eof_action=pass:enable='between(t," + locS.toFixed(6) + ',' + (locS + ovDur).toFixed(6) + ")'[imgo" + ov.idx + '];';
currentVideoLabel = 'imgo' + ov.idx;
}
continue;
}
const img = imageOverlays[ov.idx];
if (isLaneMuted(img.laneId)) continue;
const oS = Math.max(img.start, cs); const oE = Math.min(img.end, ce);
if (oE <= oS) continue;
const idx = nextInput++;
inputArgs.push('-loop', '1', '-i', `img${ov.idx}.png`);
const localStart = oS - cs; const overlapDur = oE - oS;
const durImg = img.end - img.start;
const imgStartInWindow = oS - img.start;
const imgWidth = Math.round((img.size / 100) * REF_WIDTH);
let fades = '';
if (img.fadeIn > 0) fades += `fade=t=in:st=0:d=${img.fadeIn}:alpha=1,`;
if (img.fadeOut > 0) fades += `fade=t=out:st=${Math.max(durImg - img.fadeOut, 0)}:d=${img.fadeOut}:alpha=1,`;
const anC = animExprFF(img, img.start - cs, img.end - cs, REF_WIDTH, REF_HEIGHT);
const zoomPartC = anC.f ? `,scale=w='max(2,trunc(iw*(${anC.f})))':h='max(2,trunc(ih*(${anC.f})))':eval=frame` : '';
fc += `[${idx}:v]scale=${imgWidth}:-2,format=rgba,${chromaFilterFF(img)}${fades}${rotOf(img.rotate)}trim=${imgStartInWindow.toFixed(6)}:${(imgStartInWindow + overlapDur).toFixed(6)},setpts=PTS-STARTPTS,setpts=PTS+${localStart.toFixed(6)}/TB${zoomPartC}[imgc${ov.idx}];`;
fc += `[${currentVideoLabel}][imgc${ov.idx}]overlay=x='${img.x}-overlay_w/2+(${anC.dx})':y='${img.y}-overlay_h/2+(${anC.dy})':eof_action=pass:enable='between(t,${localStart.toFixed(6)},${(localStart + overlapDur).toFixed(6)})'[imgo${ov.idx}];`;
currentVideoLabel = `imgo${ov.idx}`;
} else if (ov.family === 'video') {
const vo = videoOverlays[ov.idx];
if (isLaneMuted(vo.laneId)) continue;
const oS = Math.max(vo.start, cs); const oE = Math.min(vo.end, ce);
if (oE <= oS) continue;
const idx = nextInput++;
inputArgs.push(...vp9Hint, '-i', `vo${ov.idx}.webm`);
const localStart = oS - cs; const overlapDur = oE - oS;
const durVO = vo.end - vo.start;
const shift = oS - vo.start;
const fA = vo.offset + shift; const fB = fA + overlapDur;
const sW = vo.srcW || 16; const sH = vo.srcH || 9;
const voWidth = Math.max(2, Math.round((vo.size / 100) * REF_WIDTH));
const voHeight = Math.max(2, 2 * Math.round((voWidth * sH / sW) / 2));
let fades = '';
if (vo.fadeIn > 0 && shift < vo.fadeIn) fades += `fade=t=in:st=0:d=${Math.min(vo.fadeIn - shift, overlapDur).toFixed(6)}:alpha=1,`;
if (vo.fadeOut > 0 && shift + overlapDur > durVO - vo.fadeOut) {
const stF = Math.max(0, (durVO - vo.fadeOut) - shift);
fades += `fade=t=out:st=${stF.toFixed(6)}:d=${Math.min(vo.fadeOut, overlapDur - stF).toFixed(6)}:alpha=1,`;
}
let vrot = '';
if (vo.rotate === 90) vrot = 'transpose=1,';
else if (vo.rotate === 180) vrot = 'hflip,vflip,';
else if (vo.rotate === 270) vrot = 'transpose=2,';
const maskFile = voMaskFile[ov.idx];
const anV = animExprFF(vo, vo.start - cs, vo.end - cs, REF_WIDTH, REF_HEIGHT);
const zoomPartV = anV.f ? `,scale=w='max(2,trunc(iw*(${anV.f})))':h='max(2,trunc(ih*(${anV.f})))':eval=frame` : '';
const cKeyC = chromaFilterFF(vo);
if (maskFile) {
const midx = nextInput++;
inputArgs.push('-loop', '1', '-i', maskFile);
fc += `[${idx}:v]trim=${fA.toFixed(6)}:${fB.toFixed(6)},setpts=PTS-STARTPTS,fps=${FPS},scale=${voWidth}:${voHeight},format=rgba,${cKeyC}null[vo${ov.idx}_rgb];`;
fc += `[${midx}:v]format=gray[vo${ov.idx}_mkg];`;
fc += `[vo${ov.idx}_rgb][vo${ov.idx}_mkg]alphamerge,${vrot}${fades}setpts=PTS+${localStart.toFixed(6)}/TB${zoomPartV}[vo${ov.idx}_f];`;
} else {
fc += `[${idx}:v]trim=${fA.toFixed(6)}:${fB.toFixed(6)},setpts=PTS-STARTPTS,fps=${FPS},scale=${voWidth}:${voHeight},format=rgba,${cKeyC}${vrot}${fades}setpts=PTS+${localStart.toFixed(6)}/TB${zoomPartV}[vo${ov.idx}_f];`;
}
fc += `[${currentVideoLabel}][vo${ov.idx}_f]overlay=x='${vo.x}-overlay_w/2+(${anV.dx})':y='${vo.y}-overlay_h/2+(${anV.dy})':eof_action=pass:format=auto:enable='between(t,${localStart.toFixed(6)},${(localStart + overlapDur).toFixed(6)})'[vo${ov.idx}_out];`;
currentVideoLabel = `vo${ov.idx}_out`;
} else {
const txt = textOverlays[ov.idx];
if (isLaneMuted(txt.laneId)) continue;
const oS = Math.max(txt.start, cs); const oE = Math.min(txt.end, ce);
if (oE <= oS) continue;
const S = txt.start - cs; const E = txt.end - cs;
const variant = FONT_VARIANTS[txt.font];
let fontFile = (txt.bold ? variant.bold : variant.regular).split('/').pop() as string;
if (!loadedFontFiles.has(fontFile)) {
const familyRegular = variant.regular.split('/').pop() as string;
if (loadedFontFiles.has(familyRegular)) fontFile = familyRegular;
else { const anyFont = Array.from(loadedFontFiles)[0]; if (!anyFont) continue; fontFile = anyFont; }
}
fontFile = cjkFontFileFor(txt.text, loadedFontFiles) || fontFile;
const built = buildTextChainFF(txt, currentVideoLabel, `txtc${ov.idx}`, S, E, fontFile, REF_WIDTH, REF_HEIGHT, cs);
fc += built.chain;
currentVideoLabel = built.outLabel;
}
}
const finalVideoLabel = currentVideoLabel;
fc += `[${finalVideoLabel}]scale=${targetW}:${targetH}:force_original_aspect_ratio=decrease,pad=${targetW}:${targetH}:(ow-iw)/2:(oh-ih)/2[chunkv]`;
const code = await ff.exec([...inputArgs, '-filter_complex', fc, '-map', '[chunkv]', '-an', ...videoCodecArgs, '-r', String(FPS), '-f', 'mp4', '-movflags', '+faststart', '-y', `chunk${chk.index}.mp4`]);
if (code !== 0) throw new Error(`Chunk ${chk.index} falló (código ${code}) · ${ffLogs.slice(-3).join(' | ')}`);
const data = await ff.readFile(`chunk${chk.index}.mp4`);
if (!data || data.length === 0) throw new Error(`chunk${chk.index}.mp4 salió vacío`);
chunkBlobs.push(data as Uint8Array);
for (const tf of tempFiles) { try { await ff.deleteFile(tf); } catch (e) {} }
try { await ff.deleteFile(`chunk${chk.index}.mp4`); } catch (e) {}
}
await waitWhileExportPaused();
// ===== FASE 2: CONCAT DE VIDEO =====
setExportProgress({ phase: 'rendering', percent: 88, speed: 0 });
for (let k = 0; k < chunkBlobs.length; k++) await ff.writeFile(`chunk${k}.mp4`, chunkBlobs[k]);
await ff.writeFile('list.txt', new TextEncoder().encode(chunkBlobs.map((_, k) => `file 'chunk${k}.mp4'`).join('\n')));
const concatCode = await ff.exec(['-f', 'concat', '-safe', '0', '-i', 'list.txt', '-c', 'copy', '-y', 'video_full.mp4']);
if (concatCode !== 0) throw new Error(`Concat falló (código ${concatCode}) · ${ffLogs.slice(-3).join(' | ')}`);
for (let k = 0; k < chunkBlobs.length; k++) { try { await ff.deleteFile(`chunk${k}.mp4`); } catch (e) {} }
try { await ff.deleteFile('list.txt'); } catch (e) {}
await waitWhileExportPaused();
// ===== FASE 3: AUDIO CONTINUO (un solo encode = cero saltos) =====
setExportProgress({ phase: 'rendering', percent: 91, speed: 0 });
const audioFiles: string[] = [];
const clipInputIdx: number[] = new Array(clips.length).fill(-1);
const clipAudioRoll: number[] = new Array(clips.length).fill(0);
for (let i = 0; i < clips.length; i++) {
const clip = clips[i];
if (clip.muted || clip.hasAudio === false) continue;
if (wholeFileFor.has(i)) { clipInputIdx[i] = audioFiles.length; audioFiles.push(wholeFileFor.get(i)!); continue; }
const blob = await getClipSourceBlob(clip);
const segA = await extractAudioSegment(blob, clip.trimStart, clip.trimEnd, () => {});
if (!segA) continue;
totalFetched += segA.fetchedBytes;
await ff.writeFile(`cax${i}.m4a`, segA.mp4);
audioFiles.push(`cax${i}.m4a`);
clipInputIdx[i] = audioFiles.length - 1;
clipAudioRoll[i] = Math.max(0, clip.trimStart - segA.firstTs);
}
const trackInputIdx: number[] = new Array(audioTracks.length).fill(-1);
const trackRoll: number[] = new Array(audioTracks.length).fill(0);
const trackWasExtracted: boolean[] = new Array(audioTracks.length).fill(false);
for (let j = 0; j < audioTracks.length; j++) {
const aud = audioTracks[j];
if (aud.muted || isLaneMuted(aud.laneId)) continue;
const srcIdx = aud.sourceVideoId ? clips.findIndex((c) => c.id === aud.sourceVideoId) : -1;
if (srcIdx >= 0 && wholeFileFor.has(srcIdx)) {
trackInputIdx[j] = audioFiles.length; audioFiles.push(wholeFileFor.get(srcIdx)!);
} else if (srcIdx >= 0 && willExtract.has(srcIdx)) {
const g = trackGeom(aud);
const blob = await getClipSourceBlob(clips[srcIdx]);
const audioExtractMessages: string[] = [];
const segA = await extractAudioSegment(blob, g.offset, g.offset + g.duration * g.speed, (message) => {
  console.log('[Audio byte-ranges]', message);
  audioExtractMessages.push(message);
});
if (!segA) {
  const detail = audioExtractMessages.slice(-2).join(' · ') || 'el extractor no encontró una pista de audio compatible';
  showToast(`⚠️ No se pudo extraer el audio de "${aud.name}": ${detail}`, 'warn', 10000);
  throw new Error(`Audio del clip pesado no compatible: ${detail}`);
}
totalFetched += segA.fetchedBytes;
await ff.writeFile(`sax${j}.m4a`, segA.mp4);
audioFiles.push(`sax${j}.m4a`);
trackInputIdx[j] = audioFiles.length - 1;
trackRoll[j] = Math.max(0, g.offset - segA.firstTs);
trackWasExtracted[j] = true;
} else {
// Fuente independiente o liberada: recuperar el Blob desde IndexedDB (inmune a
// blob: URLs revocados) y, si es pesado, alimentarlo por byte-ranges en vez de
// leer los GB enteros a RAM (el viejo "Failed to fetch" / OOM de Fase 6).
let srcBlob: Blob | null = aud.assetId ? await getAsset(aud.assetId).catch(() => null) : null;
if (!srcBlob) { try { srcBlob = await (await fetch(aud.url)).blob(); } catch { srcBlob = null; } }
if (!srcBlob) throw new Error(`No se pudo recuperar el audio "${aud.name}": el asset local no está disponible.`);
if (srcBlob.size > EXTRACT_THRESHOLD) {
const g2 = trackGeom(aud);
const segI = await extractAudioSegment(srcBlob, g2.offset, g2.offset + g2.duration * g2.speed, () => {});
if (!segI) throw new Error(`El audio pesado "${aud.name}" no es compatible con byte-ranges (AAC).`);
totalFetched += segI.fetchedBytes;
await ff.writeFile(`sax${j}.m4a`, segI.mp4);
audioFiles.push(`sax${j}.m4a`);
trackInputIdx[j] = audioFiles.length - 1;
trackRoll[j] = Math.max(0, g2.offset - segI.firstTs);
trackWasExtracted[j] = true;
} else {
const fname = `a${j}.mp4`;
await ff.writeFile(fname, new Uint8Array(await srcBlob.arrayBuffer()));
audioFiles.push(fname);
trackInputIdx[j] = audioFiles.length - 1;
}
}
}
// Audio de capas de video (ya residentes en MEMFS) entra a la mezcla continua
const voAudioIdx: number[] = [];
for (let i = 0; i < videoOverlays.length; i++) {
const vo = videoOverlays[i];
if (vo.muted || vo.hasAudio === false || isLaneMuted(vo.laneId)) { voAudioIdx.push(-1); continue; }
audioFiles.push(`vo${i}.webm`);
voAudioIdx.push(audioFiles.length - 1);
}
const audioInputArgs: string[] = [];
audioFiles.forEach((f) => audioInputArgs.push('-i', f));
let afc = '';
const clipAudioLabels: string[] = [];
for (let i = 0; i < clips.length; i++) {
const clip = clips[i];
if (!clip.muted && clip.hasAudio !== false && clipInputIdx[i] >= 0) {
const sp = clip.speed;
const pts = sp === 1 ? 'asetpts=PTS-STARTPTS' : `asetpts=(PTS-STARTPTS)/${sp}`;
const tempo = sp === 1 ? '' : `,atempo=${sp}`;
const roll = clipAudioRoll[i];
const clipVol = clamp((clip.volume ?? 1) * mainLaneVolume, 0, 1);
afc += `[${clipInputIdx[i]}:a]atrim=${roll.toFixed(6)}:${(roll + (clip.trimEnd - clip.trimStart)).toFixed(6)},${pts}${tempo},volume=${clipVol.toFixed(3)}[ca${i}];`;
} else {
afc += `anullsrc=r=44100:cl=stereo:d=${effLen(clip)}[ca${i}];`;
}
clipAudioLabels.push(`ca${i}`);
}
let prevAudioLabel = clipAudioLabels[0] ?? '';
for (let i = 1; i < clipAudioLabels.length; i++) {
const tr = clips[i - 1].transition;
const d = tr && tr.type !== 'none' ? Math.min(tr.duration, effLen(clips[i - 1]), effLen(clips[i])) : 0;
if (d > 0) afc += `[${prevAudioLabel}][${clipAudioLabels[i]}]acrossfade=d=${d}:c1=tri:c2=tri[ax${i}];`;
else afc += `[${prevAudioLabel}][${clipAudioLabels[i]}]concat=n=2:v=0:a=1[ax${i}];`;
prevAudioLabel = `ax${i}`;
}
const audioLabels: string[] = [];
if (clips.length > 0) audioLabels.push(prevAudioLabel);
audioTracks.forEach((aud, j) => {
if (aud.muted || trackInputIdx[j] < 0) return;
const g = trackGeom(aud);
const cf = crossFades(aud);
const delay = g.start * 1000;
const pts = g.speed === 1 ? 'asetpts=PTS-STARTPTS' : `asetpts=(PTS-STARTPTS)/${g.speed}`;
const tempo = g.speed === 1 ? '' : `,atempo=${g.speed}`;
let afades = '';
if (aud.fadeIn > 0) afades += `,afade=t=in:st=0:d=${aud.fadeIn}`;
if (aud.fadeOut > 0) afades += `,afade=t=out:st=${Math.max(g.duration - aud.fadeOut, 0)}:d=${aud.fadeOut}`;
if (cf.dIn > 0) afades += `,afade=t=in:st=0:d=${cf.dIn}`;
if (cf.dOut > 0) afades += `,afade=t=out:st=${Math.max(g.duration - cf.dOut, 0)}:d=${cf.dOut}`;
const roll = trackRoll[j];
// Los segmentos AAC extraídos por byte-ranges se remuxean con timestamps
// reiniciados en cero. En ese caso NO hay que volver a sumar g.offset:
// el recorte ya empieza en el offset original solicitado. Para fuentes
// completas (wholeFileFor), trackRoll=0 y sí corresponde usar g.offset.
const audioTrimStart = trackWasExtracted[j] ? roll : g.offset;
const audioTrimEnd = trackWasExtracted[j]
  ? roll + g.duration * g.speed
  : g.offset + g.duration * g.speed;
const linkedMulC = aud.sourceVideoId && !aud.released
  ? (clips.find((c) => c.id === aud.sourceVideoId)?.volume ?? 1) * mainLaneVolume
  : 1;
const effAudVolC = clamp(aud.volume * getLaneVolume(aud.laneId) * linkedMulC, 0, 1);
afc += `[${trackInputIdx[j]}:a]atrim=${audioTrimStart.toFixed(6)}:${audioTrimEnd.toFixed(6)},${pts}${tempo},adelay=${delay}|${delay},volume=${effAudVolC.toFixed(3)}${afades}[sa${j}];`;
audioLabels.push(`sa${j}`);
});
videoOverlays.forEach((vo, i) => {
if (voAudioIdx[i] < 0) return;
const effVoVolC = clamp((vo.volume ?? 1) * getLaneVolume(vo.laneId), 0, 1);
afc += `[${voAudioIdx[i]}:a]atrim=${vo.offset.toFixed(6)}:${(vo.offset + (vo.end - vo.start)).toFixed(6)},asetpts=PTS-STARTPTS,adelay=${Math.round(vo.start * 1000)}|${Math.round(vo.start * 1000)},volume=${effVoVolC.toFixed(3)}[va${i}];`;
audioLabels.push(`va${i}`);
});
let finalAudioLabel = 'outa';
if (audioLabels.length > 0) {
afc += `${audioLabels.map((l) => `[${l}]`).join('')}amix=inputs=${audioLabels.length}:duration=longest:dropout_transition=0[${finalAudioLabel}]`;
} else {
afc += `anullsrc=r=44100:cl=stereo[${finalAudioLabel}]`;
}
const audioCode = await ff.exec([...audioInputArgs, '-filter_complex', afc, '-map', `[${finalAudioLabel}]`, '-c:a', 'aac', '-b:a', qualInfo.bitrate, '-y', 'audio_full.m4a']);
if (audioCode !== 0) throw new Error(`Audio falló (código ${audioCode}) · ${ffLogs.slice(-3).join(' | ')}`);
for (const f of Array.from(new Set(audioFiles))) { try { await ff.deleteFile(f); } catch (e) {} }
for (let i = 0; i < imageOverlays.length; i++) { try { await ff.deleteFile(`img${i}.png`); } catch (e) {} }
for (let i = 0; i < videoOverlays.length; i++) { try { await ff.deleteFile(`vomask${i}.png`); } catch (e) {} }
await waitWhileExportPaused();
// ===== FASE 4: MERGE FINAL =====
setExportProgress({ phase: 'packaging', percent: 97, speed: 0 });
const outputFileName = `${exportSettings.filename || 'clipedia_export'}.${fmtInfo.ext}`;
const formatArgs: string[] = ['-f', exportSettings.format === 'mkv' ? 'matroska' : exportSettings.format];
if (exportSettings.format !== 'mkv') formatArgs.push('-movflags', '+faststart');
const mergeCode = await ff.exec(['-i', 'video_full.mp4', '-i', 'audio_full.m4a', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'copy', '-t', total.toString(), ...formatArgs, '-y', outputFileName]);
if (mergeCode !== 0) throw new Error(`Merge final falló (código ${mergeCode}) · ${ffLogs.slice(-3).join(' | ')}`);
try { await ff.deleteFile('video_full.mp4'); } catch (e) {}
try { await ff.deleteFile('audio_full.m4a'); } catch (e) {}
setExportProgress({ phase: 'packaging', percent: 100, speed: 0 });
const data = await ff.readFile(outputFileName);
if (!data || data.length === 0) throw new Error('El archivo final salió vacío');
setExportProgress({ phase: 'done', percent: 100, speed: 0 });
   if (exportSettings.resolution === '1080p' && plan.plan !== 'plus') { void plan.consume('export'); }
const mime = fmtInfo.ext === 'mkv' ? 'video/x-matroska' : (fmtInfo.ext === 'mov' ? 'video/quicktime' : 'video/mp4');
const url = URL.createObjectURL(new Blob([data], { type: mime }));
const a = document.createElement('a');
a.href = url; a.download = outputFileName;
document.body.appendChild(a); a.click(); document.body.removeChild(a);
URL.revokeObjectURL(url);
const elapsed = Math.round((performance.now() - renderStartRef.current) / 1000);
showToast(`✅ ¡Exportado: ${outputFileName}! (${(totalFetched / 1048576).toFixed(0)}MB leídos del disco · ${elapsed}s)`, 'info', 8000);
setTimeout(() => { setShowExportModal(false); setExportProgress(null); }, 1500);
} catch (error: any) {
if (exportCancelledRef.current || String(error?.message || "").includes("EXPORT_CANCELLED")) { showToast("⊘ Exportación cancelada", "info"); setExportProgress(null); return; }
console.error('[ExportChunked] ERROR FATAL:', error);
console.error('[ExportChunked] Últimas líneas FFmpeg:\n' + ffLogs.slice(-10).join('\n'));
showToast(`❌ Error: ${error.message || 'Revisá la consola'}`, 'warn');
setExportProgress(null);
} finally {
setExporting(false);
if (ff) { try { await ff.terminate(); } catch (e) {} }
exportFFRef.current = null;
}
}

  async function runExport() {
if (projectDuration === 0) return;
const gate = plan.gateExport(exportSettings.resolution);
if (!gate.ok) {
if (gate.reason === 'auth_required') {
setConfirmDialog({
icon: '🔓',
title: 'Exportar en 1080p',
message: gate.message,
detail: '720p sigue siendo ilimitado y sin marca de agua, incluso sin cuenta.',
confirmLabel: 'Crear cuenta gratis',
onConfirm: () => { setConfirmDialog(null); window.location.href = '/signup'; },
});
return;
}
if (gate.reason === 'quota_exhausted') {
setConfirmDialog({
icon: '🎬',
title: 'Tu export 1080p de hoy ya se usó',
message: 'Podés exportar ahora mismo en 720p, volver mañana, o pasar a Plus para ilimitado.',
detail: 'Iterá en 720p todas las veces que quieras: tu entrega final en 1080p es una por día.',
confirmLabel: 'Exportar en 720p ahora',
onConfirm: () => {
setConfirmDialog(null);
setExportSettings((s) => ({ ...s, resolution: '720p' }));
showToast('📐 Resolución cambiada a 720p — volvé a apretar Exportar', 'info', 5000);
},
});
return;
}
setConfirmDialog({
icon: '✦',
title: resolutionPlusTitle(exportSettings.resolution),
message: gate.message,
detail: 'Plus también desbloquea archivos de varios GB, Whisper grande y cola ilimitada en el conversor.',
confirmLabel: 'Ver Clipedia Plus',
onConfirm: () => { setConfirmDialog(null); window.location.href = '/plus'; },
});
return;
}
// FASE 6 · PASO 3b: los clips pesados ya no se niegan: cambian de arquitectura.
// El fusible de 1.5GB se jubiló con honores. 🫡
const needsChunked = clips.some((c) => (c.bytes ?? 0) > SAFE_PROC_BYTES);
if (needsChunked) { await runExportChunked(); return; }
exportCancelledRef.current = false; exportPausedRef.current = false; setExportPaused(false);
    setExporting(true);
    previewQueueRef.current = [];
    if (previewFFRef.current) { try { await previewFFRef.current.terminate(); } catch (e) {} previewFFRef.current = null; }
    setExportProgress({ phase: 'preparing', percent: 0, speed: 0 });
    showToast('⏳ Preparando motor de exportación...', 'info');
    const ffLogs: string[] = [];
    let ff: any = null;
    // Se declara fuera del try porque el catch también lo registra en consola.
    let filterComplex = '';
    try {
      const { FFmpeg } = await loadFFmpegLib();
      ff = new FFmpeg();
      ff.on('log', ({ message }: any) => { console.log('[FFmpeg Log]', message); ffLogs.push(message); });
exportFFRef.current = ff;
      ff.on('progress', ({ progress, time }: any) => {
        const pct = clamp(Math.round((progress || 0) * 100), 0, 100);
        const processedSec = (time || 0) / 1_000_000;
        const elapsedSec = (performance.now() - renderStartRef.current) / 1000;
        const speed = elapsedSec > 0.5 ? processedSec / elapsedSec : 0;
        setExportProgress({ phase: 'rendering', percent: pct, speed: Math.round(speed * 10) / 10 });
      });
      const coreURL = await toBlobURL('/ffmpeg-core.js', 'text/javascript');
      const wasmURL = await toBlobURL('/ffmpeg-core.wasm', 'application/wasm');
      await ff.load({ coreURL, wasmURL });
      const vp9Alpha = await hasLibvpxVp9Decoder(ff, ffLogs);
      const vp9Hint: string[] = vp9Alpha ? ['-c:v', 'libvpx-vp9'] : [];
      if (!vp9Alpha && videoOverlays.length > 0) {
        showToast('⚠️ Este motor de FFmpeg no expone libvpx-vp9: el alpha de los WebM puede perderse al exportar.', 'warn', 9000);
      }

      const loadedFontFiles = new Set<string>();
      const fontPaths = new Set<string>();
      textOverlays.forEach((txt) => { fontPaths.add(FONT_VARIANTS[txt.font].regular); fontPaths.add(FONT_VARIANTS[txt.font].bold); });
      for (const p of fontPaths) {
        const fname = p.split('/').pop() as string;
        try {
          const fontRes = await fetch(p);
          if (!fontRes.ok) throw new Error(`HTTP ${fontRes.status}`);
          await ff.writeFile(fname, new Uint8Array(await fontRes.arrayBuffer()));
          loadedFontFiles.add(fname);
        } catch (e) { throw new Error(`No se pudo preparar la fuente local ${p} para la exportación: ${e instanceof Error ? e.message : String(e)}`); }
      }
// Fuentes CJK: sin esto, han/kana/hangul se exportan como cuadraditos.
await loadCjkFontsForExport(ff, textOverlays, loadedFontFiles, (k) => {
  showToast('⚠️ No se pudo obtener la fuente de ' + CJK_LABEL[k] + ': los subtítulos en ' + CJK_LABEL[k] + ' saldrán incompletos. Colocá NotoSans' + (k === 'sc' ? 'SC' : k === 'jp' ? 'JP' : 'KR') + '.ttf en public/fonts/cjk/ para resolverlo sin conexión.', 'warn', 12000);
});

      const inputFiles: string[] = [];
      const writeFsFile = async (fname: string, url: string) => {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status} al leer archivo`);
        const buf = await res.arrayBuffer();
        if (buf.byteLength === 0) throw new Error(`El archivo ${fname} está vacío (0 bytes).`);
        await ff.writeFile(fname, new Uint8Array(buf));
        const verifyData = await ff.readFile(fname);
        if (verifyData.length === 0) throw new Error(`Fallo crítico: ${fname} se escribió como 0 bytes en FFmpeg`);
        return fname;
      };
      for (let i = 0; i < clips.length; i++) inputFiles.push(await writeFsFile(`v${i}.mp4`, clips[i].url));
      for (let i = 0; i < imageOverlays.length; i++) inputFiles.push(`LOOP:${await writeFsFile(`img${i}.png`, imageOverlays[i].url)}`);
for (let i = 0; i < videoOverlays.length; i++) inputFiles.push(`VP9:${await writeFsFile(`vo${i}.webm`, videoOverlays[i].url)}`);

const voMaskIdx: (number | null)[] = [];
for (let i = 0; i < videoOverlays.length; i++) {
const vo = videoOverlays[i];
if (vo.shape !== 'none') {
const sW = vo.srcW || 16; const sH = vo.srcH || 9;
const mW = Math.max(2, Math.round((vo.size / 100) * REF_WIDTH));
const mH = Math.max(2, 2 * Math.round((mW * sH / sW) / 2));
const maskBlob = await generateShapeMask(vo.shape, mW, mH);
if (maskBlob) {
const mname = `vomask${i}.png`;
await ff.writeFile(mname, new Uint8Array(await maskBlob.arrayBuffer()));
inputFiles.push(mname);
voMaskIdx.push(inputFiles.length - 1);
continue;
}
}
voMaskIdx.push(null);
}
const maskCount = voMaskIdx.filter((x) => x !== null).length;



      for (let i = 0; i < audioTracks.length; i++) {
        const ext = audioTracks[i].url.includes('blob') ? 'mp4' : 'mp3';
        inputFiles.push(await writeFsFile(`a${i}.${ext}`, audioTracks[i].url));
      }

      const targetW = Math.max(2, Math.round((REF_WIDTH * resInfo.factor) / 2) * 2);
      const targetH = Math.max(2, Math.round((REF_HEIGHT * resInfo.factor) / 2) * 2);
      filterComplex = '';
      const inputs: string[] = [];
      inputFiles.forEach((f) => {
     if (f.startsWith('LOOP:')) inputs.push('-loop', '1', '-i', f.slice(5));
     else if (f.startsWith('VP9:')) inputs.push(...vp9Hint, '-i', f.slice(4));
     else inputs.push('-i', f);
   });

      // ===== VIDEO: cadena de xfade con transiciones =====
      const videoLabels: string[] = [];
      clips.forEach((c, i) => {
        const t0 = c.trimStart; const t1 = c.trimEnd; const sp = c.speed;
        let rot = '';
        if (c.rotate === 90) rot = 'transpose=1,';
        else if (c.rotate === 180) rot = 'hflip,vflip,';
        else if (c.rotate === 270) rot = 'transpose=2,';
        const pts = sp === 1 ? 'setpts=PTS-STARTPTS' : `setpts=(PTS-STARTPTS)/${sp}`;
        const len = effLen(c);
        let vfades = '';
        if (c.fadeIn > 0) vfades += `,fade=t=in:st=0:d=${c.fadeIn}`;
        if (c.fadeOut > 0) vfades += `,fade=t=out:st=${Math.max(len - c.fadeOut, 0)}:d=${c.fadeOut}`;
        const fitChain = exportSettings.fit === 'recortar'
          ? `scale=${REF_WIDTH}:${REF_HEIGHT}:force_original_aspect_ratio=increase,crop=${REF_WIDTH}:${REF_HEIGHT}:(iw-${REF_WIDTH})*${c.cropX}:(ih-${REF_HEIGHT})*${c.cropY}`
          : `scale=${REF_WIDTH}:${REF_HEIGHT}:force_original_aspect_ratio=decrease,pad=${REF_WIDTH}:${REF_HEIGHT}:(ow-iw)/2:(oh-ih)/2`;
        const fFF = specToFF(effSpec(c));
filterComplex += `[${i}:v]trim=${t0}:${t1},${pts},${rot}fps=30,${fitChain}${fFF ? ',' + fFF : ''}${vfades}[v${i}_trim];`;
        videoLabels.push(`v${i}_trim`);
      });

      if (videoLabels.length === 0) {
        filterComplex += `color=c=black:s=${REF_WIDTH}x${REF_HEIGHT}:d=${projectDuration}:r=30[basev];`;
      } else if (videoLabels.length === 1) {
        filterComplex += `[${videoLabels[0]}]null[basev];`;
      } else {
        let prevLabel = videoLabels[0];
        let cumulativeTime = effLen(clips[0]);
        for (let i = 1; i < videoLabels.length; i++) {
          const prevClip = clips[i - 1];
          const trans = prevClip.transition || { type: 'none' as TransitionType, duration: 0 };
          if (trans.type === 'none' || trans.duration <= 0) {
            filterComplex += `[${prevLabel}][${videoLabels[i]}]concat=n=2:v=1:a=0[concat${i}];`;
            prevLabel = `concat${i}`;
            cumulativeTime += effLen(clips[i]);
          } else {
            const d = Math.min(trans.duration, effLen(clips[i - 1]), effLen(clips[i]));
            const offset = Math.max(cumulativeTime - d, 0);
            const xfadeType = XFADE_VALID.has(trans.type) ? trans.type : 'fade';
            filterComplex += `[${prevLabel}][${videoLabels[i]}]xfade=transition=${xfadeType}:duration=${d}:offset=${offset}[xfade${i}];`;
            prevLabel = `xfade${i}`;
            cumulativeTime += effLen(clips[i]) - d;
          }
        }
        filterComplex += `[${prevLabel}]null[basev];`;
      }

      const appendImage = (i: number, cur: string): string => {
const simg = imageOverlays[i];
if (simg.sticker) {
const st = simg.sticker;
const sIdx = clips.length + i;
const sW = Math.round((simg.size / 100) * REF_WIDTH);
const sD = simg.end - simg.start;
const fx = st.loop ? 'mod(floor(t*' + st.fps + '),' + st.frames + ')' : 'min(' + (st.frames - 1) + ',max(0,floor(t*' + st.fps + ')))';
let sf = '';
if (simg.fadeIn > 0) sf += 'fade=t=in:st=0:d=' + simg.fadeIn + ':alpha=1,';
if (simg.fadeOut > 0) sf += 'fade=t=out:st=' + Math.max(sD - simg.fadeOut, 0) + ':d=' + simg.fadeOut + ':alpha=1,';
filterComplex += '[' + sIdx + ':v]format=rgba,crop=w=' + st.fw + ':h=' + st.fh + ":x='" + fx + '*' + st.fw + "':y=0,scale=" + sW + ':-2,' + chromaFilterFF(simg) + sf + 'trim=0:' + sD + ',setpts=PTS+' + simg.start + '/TB[img' + i + '_f];';
filterComplex += '[' + cur + '][img' + i + '_f]overlay=x=' + "'" + simg.x + '-overlay_w/2' + "'" + ':y=' + "'" + simg.y + '-overlay_h/2' + "'" + ":eof_action=pass:enable='between(t," + simg.start + ',' + simg.end + ")'[img" + i + '_out];';
return 'img' + i + '_out';
}

const img = imageOverlays[i];
const imgInputIdx = clips.length + i;
const imgWidth = Math.round((img.size / 100) * REF_WIDTH);
const dur = img.end - img.start;
let fades = '';
if (img.fadeIn > 0) fades += `fade=t=in:st=0:d=${img.fadeIn}:alpha=1,`;
if (img.fadeOut > 0) fades += `fade=t=out:st=${Math.max(dur - img.fadeOut, 0)}:d=${img.fadeOut}:alpha=1,`;
let irot = '';
if (img.rotate === 90) irot = 'transpose=1,';
else if (img.rotate === 180) irot = 'hflip,vflip,';
else if (img.rotate === 270) irot = 'transpose=2,';
const an = animExprFF(img, img.start, img.end, REF_WIDTH, REF_HEIGHT);
const zoomPart = an.f ? `,scale=w='max(2,trunc(iw*(${an.f})))':h='max(2,trunc(ih*(${an.f})))':eval=frame` : '';
filterComplex += `[${imgInputIdx}:v]scale=${imgWidth}:-2,format=rgba,${chromaFilterFF(img)}${fades}${irot}trim=0:${dur},setpts=PTS+${img.start}/TB${zoomPart}[img${i}_f];`;
filterComplex += `[${cur}][img${i}_f]overlay=x='${img.x}-overlay_w/2+(${an.dx})':y='${img.y}-overlay_h/2+(${an.dy})':eof_action=pass:enable='between(t,${img.start},${img.end})'[img${i}_out];`;
return `img${i}_out`;
};
const appendVo = (i: number, cur: string): string => {
const vo = videoOverlays[i];
const voInputIdx = clips.length + imageOverlays.length + i;
const sW = vo.srcW || 16; const sH = vo.srcH || 9;
const voWidth = Math.max(2, Math.round((vo.size / 100) * REF_WIDTH));
const voHeight = Math.max(2, 2 * Math.round((voWidth * sH / sW) / 2));
const dur = vo.end - vo.start;
let fades = '';
if (vo.fadeIn > 0) fades += `fade=t=in:st=0:d=${vo.fadeIn}:alpha=1,`;
if (vo.fadeOut > 0) fades += `fade=t=out:st=${Math.max(dur - vo.fadeOut, 0)}:d=${vo.fadeOut}:alpha=1,`;
let vrot = '';
if (vo.rotate === 90) vrot = 'transpose=1,';
else if (vo.rotate === 180) vrot = 'hflip,vflip,';
else if (vo.rotate === 270) vrot = 'transpose=2,';
const mi = voMaskIdx[i];
const anV = animExprFF(vo, vo.start, vo.end, REF_WIDTH, REF_HEIGHT);
const zoomPartV = anV.f ? `,scale=w='max(2,trunc(iw*(${anV.f})))':h='max(2,trunc(ih*(${anV.f})))':eval=frame` : '';
const cKey = chromaFilterFF(vo);
if (mi !== null && mi !== undefined) {
filterComplex += `[${voInputIdx}:v]trim=${vo.offset}:${vo.offset + dur},setpts=PTS-STARTPTS,fps=30,scale=${voWidth}:${voHeight},format=rgba,${cKey}null[vo${i}_rgb];`;
filterComplex += `[${mi}:v]format=gray[mask${i}g];`;
filterComplex += `[vo${i}_rgb][mask${i}g]alphamerge,${vrot}${fades}setpts=PTS+${vo.start}/TB${zoomPartV}[vo${i}_f];`;
} else {
filterComplex += `[${voInputIdx}:v]trim=${vo.offset}:${vo.offset + dur},setpts=PTS-STARTPTS,fps=30,scale=${voWidth}:${voHeight},format=rgba,${cKey}${vrot}${fades}setpts=PTS+${vo.start}/TB${zoomPartV}[vo${i}_f];`;
}
filterComplex += `[${cur}][vo${i}_f]overlay=x='${vo.x}-overlay_w/2+(${anV.dx})':y='${vo.y}-overlay_h/2+(${anV.dy})':eof_action=pass:format=auto:enable='between(t,${vo.start},${vo.end})'[vo${i}_out];`;
return `vo${i}_out`;
};
const appendText = (i: number, cur: string): string => {
const txt = textOverlays[i];
const variant = FONT_VARIANTS[txt.font];
let fontFile = (txt.bold ? variant.bold : variant.regular).split('/').pop() as string;
if (!loadedFontFiles.has(fontFile)) {
const familyRegular = variant.regular.split('/').pop() as string;
if (loadedFontFiles.has(familyRegular)) fontFile = familyRegular;
else {
const anyFont = Array.from(loadedFontFiles)[0];
if (!anyFont) { filterComplex += `[${cur}]null[txt${i}_out];`; return `txt${i}_out`; }
fontFile = anyFont;
}
}
fontFile = cjkFontFileFor(txt.text, loadedFontFiles) || fontFile;
const built = buildTextChainFF(txt, cur, `txt${i}`, txt.start, txt.end, fontFile, REF_WIDTH, REF_HEIGHT, 0);
filterComplex += built.chain;
return built.outLabel;
};
const overlayOrder: { family: 'image' | 'text' | 'subtitle' | 'video'; idx: number; key: number }[] = [
...imageOverlays.map((img, i) => ({ family: 'image' as const, idx: i, key: paintKeyOf(img.laneId, 'image', i) })),
...textOverlays.map((t, i) => ({ family: (t.kind === 'subtitulo' ? 'subtitle' : 'text') as 'subtitle' | 'text', idx: i, key: paintKeyOf(t.laneId, t.kind === 'subtitulo' ? 'subtitle' : 'text', i) })),
...videoOverlays.map((v, i) => ({ family: 'video' as const, idx: i, key: paintKeyOf(v.laneId, 'video', i) })),
].sort((a, b) => a.key - b.key);
// La composición usa un lienzo de duración total del proyecto, no la
// duración de V1. El video principal se superpone sobre ese lienzo; cuando
// V1 termina, eof_action=pass deja continuar el fondo negro para que imágenes,
// textos y videos de otras pistas sigan exportándose hasta su propio final.
let currentVideoLabel = 'basev';
if (videoLabels.length > 0) {
filterComplex += `color=c=black:s=${REF_WIDTH}x${REF_HEIGHT}:d=${projectDuration.toFixed(6)}:r=30[projectbg];`;
filterComplex += `[projectbg][basev]overlay=shortest=0:eof_action=pass:repeatlast=0[projectbase];`;
currentVideoLabel = 'projectbase';
}
for (const ov of overlayOrder) {
if (ov.family === 'image') { if (isLaneMuted(imageOverlays[ov.idx].laneId)) continue; currentVideoLabel = appendImage(ov.idx, currentVideoLabel); }
else if (ov.family === 'video') { if (isLaneMuted(videoOverlays[ov.idx].laneId)) continue; currentVideoLabel = appendVo(ov.idx, currentVideoLabel); }
else { if (isLaneMuted(textOverlays[ov.idx].laneId)) continue; currentVideoLabel = appendText(ov.idx, currentVideoLabel); }
}
const finalVideoLabel = currentVideoLabel;
filterComplex += `[${finalVideoLabel}]scale=${targetW}:${targetH}:force_original_aspect_ratio=decrease,pad=${targetW}:${targetH}:(ow-iw)/2:(oh-ih)/2[finalv];`;

      // ===== AUDIO: integrado con acrossfade que espeja el xfade de video =====
      const clipAudioLabels: string[] = [];
      clips.forEach((c, i) => {
        if (!c.muted && c.hasAudio !== false) {
          const sp = c.speed;
          const pts = sp === 1 ? 'asetpts=PTS-STARTPTS' : `asetpts=(PTS-STARTPTS)/${sp}`;
          const tempo = sp === 1 ? '' : `,atempo=${sp}`;
          const clipVolN = clamp((c.volume ?? 1) * mainLaneVolume, 0, 1);
          filterComplex += `[${i}:a]atrim=${c.trimStart}:${c.trimEnd},${pts}${tempo},volume=${clipVolN.toFixed(3)}[ca${i}];`;
        } else {
          filterComplex += `anullsrc=r=44100:cl=stereo:d=${effLen(c)}[ca${i}];`;
        }
        clipAudioLabels.push(`ca${i}`);
      });
      let prevAudioLabel = clipAudioLabels[0] ?? '';
      for (let i = 1; i < clipAudioLabels.length; i++) {
        const tr = clips[i - 1].transition;
        const d = tr && tr.type !== 'none' ? Math.min(tr.duration, effLen(clips[i - 1]), effLen(clips[i])) : 0;
        if (d > 0) {
          filterComplex += `[${prevAudioLabel}][${clipAudioLabels[i]}]acrossfade=d=${d}:c1=tri:c2=tri[ax${i}];`;
        } else {
          filterComplex += `[${prevAudioLabel}][${clipAudioLabels[i]}]concat=n=2:v=0:a=1[ax${i}];`;
        }
        prevAudioLabel = `ax${i}`;
      }
      const audioLabels: string[] = [];
      if (clips.length > 0) audioLabels.push(prevAudioLabel);
      audioTracks.forEach((aud, i) => {
if (!aud.muted && !isLaneMuted(aud.laneId)) {
const maskCount = voMaskIdx.filter((x) => x !== null).length;
const audInputIdx = clips.length + imageOverlays.length + videoOverlays.length + maskCount + i;
const g = trackGeom(aud);
const cf = crossFades(aud);
const delay = g.start * 1000;
const pts = g.speed === 1 ? 'asetpts=PTS-STARTPTS' : `asetpts=(PTS-STARTPTS)/${g.speed}`;
const tempo = g.speed === 1 ? '' : `,atempo=${g.speed}`;
let afades = '';
if (aud.fadeIn > 0) afades += `,afade=t=in:st=0:d=${aud.fadeIn}`;
if (aud.fadeOut > 0) afades += `,afade=t=out:st=${Math.max(g.duration - aud.fadeOut, 0)}:d=${aud.fadeOut}`;
if (cf.dIn > 0) afades += `,afade=t=in:st=0:d=${cf.dIn}`;
if (cf.dOut > 0) afades += `,afade=t=out:st=${Math.max(g.duration - cf.dOut, 0)}:d=${cf.dOut}`;
const linkedMulN = aud.sourceVideoId && !aud.released
  ? (clips.find((c) => c.id === aud.sourceVideoId)?.volume ?? 1) * mainLaneVolume
  : 1;
const effAudVolN = clamp(aud.volume * getLaneVolume(aud.laneId) * linkedMulN, 0, 1);
filterComplex += `[${audInputIdx}:a]atrim=${g.offset}:${g.offset + g.duration},${pts}${tempo},adelay=${delay}|${delay},volume=${effAudVolN.toFixed(3)}${afades}[sa${i}];`;
audioLabels.push(`sa${i}`);
}
});

videoOverlays.forEach((vo, i) => {
if (!vo.muted && vo.hasAudio !== false && !isLaneMuted(vo.laneId)) {
const voIdx = clips.length + imageOverlays.length + i;
const delay = vo.start * 1000;
const effVoVolN = clamp((vo.volume ?? 1) * getLaneVolume(vo.laneId), 0, 1);
filterComplex += `[${voIdx}:a]atrim=${vo.offset}:${vo.offset + (vo.end - vo.start)},asetpts=PTS-STARTPTS,adelay=${delay}|${delay},volume=${effVoVolN.toFixed(3)}[va${i}];`;
audioLabels.push(`va${i}`);
}
});

      let finalAudioLabel = 'outa';
      if (audioLabels.length > 0) {
        const amixInputs = audioLabels.map(l => `[${l}]`).join('');
        filterComplex += `${amixInputs}amix=inputs=${audioLabels.length}:duration=longest:dropout_transition=0[${finalAudioLabel}];`;
      } else {
        filterComplex += `anullsrc=r=44100:cl=stereo[${finalAudioLabel}];`;
      }
      filterComplex = filterComplex.replace(/;$/, '');

      const outputFileName = `${exportSettings.filename || 'clipedia_export'}.${fmtInfo.ext}`;
      const videoCodecArgs: string[] = ['-c:v', 'libx264', '-preset', qualInfo.preset, '-crf', String(qualInfo.crf264), '-pix_fmt', 'yuv420p'];
      const audioCodecArgs: string[] = ['-c:a', 'aac', '-b:a', qualInfo.bitrate];
      const formatArgs: string[] = ['-f', exportSettings.format === 'mkv' ? 'matroska' : exportSettings.format];
      if (exportSettings.format !== 'mkv') formatArgs.push('-movflags', '+faststart');
      const args = [
        ...inputs, '-filter_complex', filterComplex,
        '-map', '[finalv]', '-map', `[${finalAudioLabel}]`,
        ...videoCodecArgs, ...audioCodecArgs,
        '-t', projectDuration.toString(),
        ...formatArgs,
        '-y', outputFileName
      ];
      setExportProgress({ phase: 'rendering', percent: 0, speed: 0 });
      renderStartRef.current = performance.now();
      await waitWhileExportPaused();
      let exitCode = 0;
      try {
        exitCode = await ff.exec(args);
      } catch (execError: any) {
        const detail = String(execError?.message || execError || 'Error desconocido durante ff.exec');
        const tail = ffLogs.slice(-10).join(' | ');
        console.error('[Export] FFmpeg no pudo completar el render:', detail);
        console.error('[Export] Últimos logs FFmpeg:', tail);
        throw new Error(`FFmpeg no pudo completar el render: ${detail}. Últimos logs: ${tail}`);
      }
      if (exitCode !== 0) {
        const tail = ffLogs.slice(-10).join(' | ');
        throw new Error(`FFmpeg terminó con código ${exitCode}. Últimos logs: ${tail}`);
      }
      setExportProgress({ phase: 'packaging', percent: 100, speed: 0 });
      let data;
      try {
        data = await ff.readFile(outputFileName);
      } catch (readError: any) {
        const detail = String(readError?.message || readError || 'No se pudo leer el archivo de salida');
        const tail = ffLogs.slice(-10).join(' | ');
        console.error('[Export] Fallo al leer el archivo final:', detail);
        console.error('[Export] Últimos logs FFmpeg:', tail);
        throw new Error(`FFmpeg terminó, pero no se pudo leer ${outputFileName}: ${detail}. Últimos logs: ${tail}`);
      }
      if (!data || data.length === 0) {
        const tail = ffLogs.slice(-10).join(' | ');
        console.error(`[Export] FFmpeg devolvió código 0, pero ${outputFileName} está vacío.`, tail);
        throw new Error(`FFmpeg no generó datos en ${outputFileName}. Últimos logs: ${tail}`);
      }
      setExportProgress({ phase: 'done', percent: 100, speed: 0 });
   if (exportSettings.resolution === '1080p' && plan.plan !== 'plus') { void plan.consume('export'); }
      const mime = fmtInfo.ext === 'mkv' ? 'video/x-matroska' : (fmtInfo.ext === 'mov' ? 'video/quicktime' : 'video/mp4');
      const blob = new Blob([data], { type: mime });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = outputFileName;
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      URL.revokeObjectURL(url);
      if (exportSettings.resolution === '1080p') { void plan.consume('export'); }
   showToast(`✅ ¡Exportado: ${outputFileName}!`, 'info');
      setTimeout(() => { setShowExportModal(false); setExportProgress(null); }, 1500);
    } catch (error: any) {
      if (exportCancelledRef.current || String(error?.message || "").includes("EXPORT_CANCELLED")) { showToast("⊘ Exportación cancelada", "info"); setExportProgress(null); return; }
console.error('[Export] ERROR FATAL:', error);
console.error('[Export] filterComplex completo:\n' + filterComplex);
      console.error('[Export] Últimas líneas FFmpeg:\n' + ffLogs.slice(-10).join('\n'));
      showToast(`❌ Error: ${error.message || 'Revisá la consola'}`, 'warn');
      setExportProgress(null);
    } finally {
      setExporting(false);
      if (ff) { try { await ff.terminate(); } catch (e) {} }
exportFFRef.current = null;
    }
  }

  const tickStep = pps >= 40 ? 1 : pps >= 20 ? 2 : pps >= 8 ? 5 : 10;
  const ticks: number[] = [];
  for (let s = 0; s <= Math.ceil(projectDuration); s += tickStep) ticks.push(s);
  const stageScale = stage ? stage.width / REF_WIDTH : 0;

const clipCssFilter = (c: Clip | null): string | undefined => {
if (!c) return undefined;
const sp = effSpec(c);
const css = specToCss(sp, stageScale);
return css === 'none' ? undefined : css;
};

    // clipedia-fit-shield: el tick ya lo mantiene durante la reproducción;
// esto cubre pausa, scrub, cambio de modo, de clip y de tamaño de lienzo.
useEffect(() => {
  const v = videoRef.current;
  if (!v) return;
  const apply = () => {
    v.style.setProperty('object-fit', isCoverRef.current ? 'cover' : 'contain', 'important');
    const c = activeClip;
    if (c) v.style.setProperty('object-position', objectPositionFor(c), 'important');
  };
  apply();
  v.addEventListener('loadedmetadata', apply);
  return () => v.removeEventListener('loadedmetadata', apply);
}, [isCover, activeClip?.id, activeClip?.cropX, activeClip?.cropY, activeClip?.rotate, stage?.width, stage?.height]);
void histVersion;

// Bloque dibujador compartido por la pista SUB y la pista T (con elevación directa estilo Premiere/DaVinci)
const renderTextBlock = (txt: TextOverlay) => {
const isSelected = isEventSelected(txt.id); const width = (txt.end - txt.start) * pps; const left = txt.start * pps;
const isDraggingThis = dropPreview !== null && isSelected;
return (<div key={txt.id} draggable={false} data-timeline-event="true" data-clip-item={`text:${txt.id}`} onPointerDown={(e) => startOverlayTimeDrag(e, txt.id, 'text', 'move')} onPointerMove={moveOverlayTimeDrag} onPointerUp={endOverlayTimeDrag} onPointerCancel={endOverlayTimeDrag} style={{ left, width }} className={`absolute bottom-1 top-1 select-none touch-none overflow-hidden rounded-md border px-2 transition-transform ${isDraggingThis ? 'z-40 scale-[1.02] cursor-grabbing border-fuchsia-300 bg-fuchsia-500/35 ring-2 ring-cyan-300 shadow-[0_8px_24px_rgba(0,0,0,0.75)]' : isSelected ? 'z-20 cursor-grab border-fuchsia-400 bg-fuchsia-500/20 ring-1 ring-fuchsia-400' : 'z-10 cursor-grab border-fuchsia-400/60 bg-fuchsia-500/10'}`} title="Arrastrá para mover o cambiar de pista · bordes para recortar"><OverlayEnvelope item={txt} pps={pps} family="text" />
<div className="relative z-10 flex h-full items-center justify-between gap-1">
  <p className="truncate text-[10px] font-semibold text-fuchsia-100 drop-shadow">{txt.kind === 'subtitulo' ? '💬' : 'T:'} {txt.text}</p>
  {isDraggingThis && (
    <span className="shrink-0 rounded bg-slate-950/90 px-1 py-0.5 font-mono text-[9px] font-black text-cyan-300">
      {dropPreview?.snapped ? '🧲 ' : ''}{formatTime(txt.start)}
    </span>
  )}
</div>
<div onPointerDown={(e) => startOverlayTimeDrag(e, txt.id, 'text', 'start')} onPointerMove={moveOverlayTimeDrag} onPointerUp={endOverlayTimeDrag} onPointerCancel={endOverlayTimeDrag} className="absolute bottom-0 left-0 top-0 w-2 cursor-ew-resize touch-none bg-fuchsia-400/50 hover:bg-fuchsia-400" />
<div onPointerDown={(e) => startOverlayTimeDrag(e, txt.id, 'text', 'end')} onPointerMove={moveOverlayTimeDrag} onPointerUp={endOverlayTimeDrag} onPointerCancel={endOverlayTimeDrag} className="absolute bottom-0 right-0 top-0 w-2 cursor-ew-resize touch-none bg-fuchsia-400/50 hover:bg-fuchsia-400" />
</div>);
};

const relinkUI = cpediaMissing && typeof document !== 'undefined' ? createPortal(
<div className="fixed inset-0 z-[215] flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm">
  <div className="flex max-h-[86vh] w-[min(94vw,30rem)] flex-col overflow-hidden rounded-2xl border border-violet-400/40 bg-slate-950/95 shadow-2xl shadow-violet-500/20">
    <div className="border-b border-slate-800 px-5 py-4">
      <h2 className="text-sm font-black text-white">{PJ.relinkTitle}</h2>
      <p className="mt-1 text-[11px] leading-relaxed text-slate-400">{PJ.relinkHint}</p>
    </div>
    <div className="min-h-0 flex-1 space-y-1.5 overflow-y-auto px-5 py-3">
      {cpediaMissing.map((a) => { const ok = cpediaResolvedIds.includes(a.id); return (
        <div key={a.id} className={'flex items-center gap-2 rounded-lg border px-2.5 py-2 text-[11px] ' + (ok ? 'border-green-400/40 bg-green-500/10 text-green-200' : 'border-slate-700/70 bg-slate-900/60 text-slate-300')}>
          <span className="shrink-0">{ok ? '✅' : a.generated ? '🧬' : a.kind === 'audio' ? '🎵' : a.kind === 'image' ? '🖼️' : '🎬'}</span>
          <span className="min-w-0 flex-1 truncate font-semibold">{a.name}</span>
          <span className="shrink-0 font-mono text-[10px] text-slate-500">{a.size != null ? (a.size / 1048576).toFixed(1) + ' MB' : '—'}</span>
        </div> ); })}
    </div>
    <div className="flex flex-wrap gap-2 border-t border-slate-800 px-5 py-4">
      <button onClick={() => relinkInputRef.current?.click()} className="flex-1 rounded-xl border border-violet-400/50 bg-violet-500/15 px-4 py-2.5 text-xs font-black text-violet-200 transition hover:bg-violet-500/25">{PJ.relinkPick}</button>
      <button onClick={finishCpediaLoad} className="flex-1 rounded-xl bg-gradient-to-r from-cyan-400 to-violet-500 px-4 py-2.5 text-xs font-black text-black transition hover:scale-[1.02]">{PJ.relinkLoad}</button>
      <button onClick={() => { setCpediaMissing(null); cpediaPendingRef.current = null; showToast(PJ.toastCancel, 'info'); }} className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-xs font-bold text-slate-300 transition hover:border-slate-500">{PJ.relinkCancel}</button>
    </div>
  </div>
</div>,
document.body
) : null;
const importProgressUI = importProgress && typeof document !== 'undefined' ? createPortal(
<div className="fixed inset-0 z-[210] flex items-center justify-center bg-black/60 p-3 backdrop-blur-sm">
<div className="w-[min(92vw,26rem)] rounded-2xl border border-cyan-400/40 bg-slate-950/95 px-5 py-4 shadow-2xl shadow-cyan-500/20">
<p className="truncate text-sm font-bold text-cyan-200">📥 Importando {importProgress.idx + 1}/{importProgress.total}: {importProgress.file}</p>
<p className="mt-1 text-xs text-slate-400">{importProgress.step}</p>
<div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-800">
<div className="h-full w-1/3 animate-pulse rounded-full bg-gradient-to-r from-cyan-400 to-violet-400" />
</div>
<p className="mt-2 text-[11px] text-slate-500">Los archivos pesados tardan en guardarse: es tu navegador trabajando, no la nube. 🔒</p>
</div>
</div>,
document.body
) : null;

  const expDurLabel = (() => { const t = projectDuration; const h = Math.floor(t / 3600); const m = Math.floor((t % 3600) / 60); const s = Math.floor(t % 60); const cs = Math.floor((t % 1) * 100); const p = (n: number) => String(n).padStart(2, '0'); return p(h) + ':' + p(m) + ':' + p(s) + '.' + p(cs); })();
const expBitrate = (() => { const base: Record<string, number> = { '480p': 2.5, '720p': 5, '1080p': 12, '4K': 40 }; const q: Record<string, number> = { fast: 0.7, balanced: 1, high: 1.4 }; return ((base[exportSettings.resolution] || 12) * (q[exportSettings.quality] || 1)).toFixed(1); })();
const expClock = (sec: number) => { const m = Math.floor(sec / 60); const s = Math.floor(sec % 60); const p = (n: number) => String(n).padStart(2, '0'); return p(m) + ':' + p(s); };
const exportModal = showExportModal && typeof document !== 'undefined' ? createPortal(
<div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-4">
<style>{'.export-scroll::-webkit-scrollbar{width:8px}.export-scroll::-webkit-scrollbar-track{background:#0a0e27;border-radius:8px}.export-scroll::-webkit-scrollbar-thumb{background:linear-gradient(#22d3ee,#8b5cf6);border-radius:8px}.export-scroll::-webkit-scrollbar-thumb:hover{background:linear-gradient(#67e8f9,#a78bfa)}'}</style>
<div className="relative flex max-h-[94vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border-2 border-transparent shadow-2xl shadow-cyan-500/20" style={{ background: 'linear-gradient(#0a0e27,#0a0e27) padding-box, linear-gradient(135deg,#22d3ee,#8b5cf6,#d946ef) border-box' }}>
<div className="flex shrink-0 items-center justify-between border-b border-cyan-500/20 px-5 py-4">
<div className="flex items-center gap-3">
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="h-7 w-7 text-cyan-400" aria-hidden="true"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" /><path d="M16 6l-4-4-4 4" /><path d="M12 2v14" /></svg>
<h2 className="text-2xl font-black tracking-tight"><span className="bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">{t('studio.actions.export')}</span> <span className="bg-gradient-to-r from-violet-400 to-fuchsia-500 bg-clip-text text-transparent">{t('studio.rail.video')}</span></h2>
</div>
<button onClick={() => { if (exporting) cancelExport(); setShowExportModal(false); }} className="rounded-lg p-1.5 text-slate-300 transition hover:bg-white/10 hover:text-white" title="Cerrar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" className="h-6 w-6"><path d="M18 6 6 18M6 6l12 12" /></svg></button>
</div>
<div className="export-scroll flex-1 overflow-y-auto px-5 py-4">
<div className="flex items-center gap-4">
<div className="w-36 shrink-0 sm:w-56">
<img src="/claqueta-export.svg" alt="" aria-hidden="true" draggable={false} className="h-auto w-full select-none drop-shadow-[0_0_30px_rgba(99,102,241,0.55)]" />
</div>
<p className="text-sm leading-relaxed text-slate-300 sm:text-base">{t('studio.exp.intro')}</p>
</div>
<div className="my-4 h-px bg-gradient-to-r from-transparent via-cyan-500/40 to-transparent" />
<div className="space-y-3">
<div className="flex flex-col gap-2 sm:flex-row sm:items-center">
<div className="flex items-center gap-2 sm:w-36"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5 text-cyan-400"><rect x="2" y="4" width="20" height="13" rx="2" /><path d="M8 21h8M12 17v4" /></svg><span className="text-sm font-bold text-slate-100">{t('studio.exp.resolution')}</span></div>
<div className="flex flex-1 gap-2">
{(Object.keys(RESOLUTION_PRESETS) as Resolution[]).map((r) => (
<button key={r} disabled={exporting} onClick={() => setExportSettings((s) => ({ ...s, resolution: r }))} className={cx('flex-1 rounded-lg border px-2 py-2 text-sm font-bold transition disabled:opacity-50', exportSettings.resolution === r ? 'border-cyan-400 bg-gradient-to-b from-blue-600/60 to-blue-900/40 text-white shadow-[0_0_12px_rgba(34,211,238,0.5)]' : 'border-slate-700 bg-slate-900/60 text-slate-300 hover:border-slate-500')}>{r}</button>
))}
</div>
</div>
<div className="flex flex-col gap-2 sm:flex-row sm:items-center">
<div className="flex items-center gap-2 sm:w-36"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5 text-cyan-400"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6" /></svg><span className="text-sm font-bold text-slate-100">{t('studio.exp.format')}</span></div>
<div className="flex flex-1 gap-2">
{(Object.keys(FORMAT_PRESETS) as ExportFormat[]).map((f) => (
<button key={f} disabled={exporting} onClick={() => setExportSettings((s) => ({ ...s, format: f }))} className={cx('flex-1 rounded-lg border px-2 py-2 text-sm font-bold uppercase transition disabled:opacity-50', exportSettings.format === f ? 'border-cyan-400 bg-gradient-to-b from-blue-600/70 to-blue-900/40 text-white shadow-[0_0_12px_rgba(34,211,238,0.5)]' : 'border-slate-700 bg-slate-900/60 text-slate-300 hover:border-slate-500')}>{f}</button>
))}
</div>
</div>
<div className="flex flex-col gap-2 sm:flex-row sm:items-center">
<div className="flex items-center gap-2 sm:w-36"><svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5 text-cyan-400"><path d="M13 2 3 14h7l-1 8 10-12h-7z" /></svg><span className="text-sm font-bold text-slate-100">{t('studio.exp.quality')}</span></div>
<div className="flex flex-1 gap-2">
{(Object.keys(QUALITY_PRESETS) as Quality[]).map((q) => (
<button key={q} disabled={exporting} onClick={() => setExportSettings((s) => ({ ...s, quality: q }))} className={cx('flex flex-1 items-center justify-center gap-1 rounded-lg border px-2 py-2 text-sm font-bold transition disabled:opacity-50', exportSettings.quality === q ? 'border-cyan-400 bg-gradient-to-r from-violet-600/70 to-fuchsia-600/50 text-white shadow-[0_0_12px_rgba(168,85,247,0.5)]' : 'border-slate-700 bg-slate-900/60 text-slate-300 hover:border-slate-500')}>
<span>{q === 'fast' ? '⚡' : q === 'balanced' ? '⚖️' : '💎'}</span><span className="truncate">{t('studio.exp.q' + q.charAt(0).toUpperCase() + q.slice(1))}</span>
</button>
))}
</div>
</div>
</div>
<div className="my-4 h-px bg-gradient-to-r from-transparent via-cyan-500/40 to-transparent" />
<div className="mb-2 flex items-center gap-2"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4 text-cyan-400"><path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z" /></svg><span className="text-sm font-bold text-slate-100">{t('studio.exp.filename')}</span></div>
<div className="flex items-center gap-2">
<input ref={exportNameRef} type="text" value={exportSettings.filename} disabled={exporting} onChange={(e) => setExportSettings((s) => ({ ...s, filename: e.target.value }))} className="flex-1 rounded-lg border border-slate-700 bg-slate-900/70 px-3 py-2.5 text-sm text-white outline-none transition focus:border-cyan-400 disabled:opacity-50" placeholder={t('studio.exp.filenamePh')} />
<button onClick={() => { exportNameRef.current?.focus(); exportNameRef.current?.select(); showToast('📁 El archivo se guarda en tu carpeta de Descargas', 'info'); }} disabled={exporting} className="rounded-lg border border-violet-500/50 bg-violet-500/15 p-2.5 text-violet-300 transition hover:bg-violet-500/25 disabled:opacity-50" title={t('studio.exp.destTip')}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5"><path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7l-2-3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2z" /></svg></button>
</div>
<div className="mt-4 rounded-xl border border-transparent p-3" style={{ background: 'linear-gradient(#141b3d,#141b3d) padding-box, linear-gradient(135deg,#22d3ee,#8b5cf6) border-box' }}>
<div className="flex gap-3">
<div className="relative h-24 w-36 shrink-0 overflow-hidden rounded-lg border border-cyan-500/40 bg-black shadow-[0_0_18px_rgba(34,211,238,0.12)] sm:h-28 sm:w-44">
{exportThumb ? <img src={exportThumb} alt="Captura del punto medio del proyecto" className="h-full w-full object-cover" /> : <div className="h-full w-full bg-gradient-to-br from-slate-800 via-slate-900 to-black" />}
{exportThumbBusy && (
<div className="absolute inset-0 flex items-center justify-center bg-slate-950/65">
<span className="h-4 w-4 animate-spin rounded-full border-2 border-cyan-400 border-t-transparent" />
</div>
)}
<div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-center bg-gradient-to-t from-black/90 via-black/55 to-transparent px-1.5 pb-1 pt-4">
<span className="font-mono text-[8px] font-black tracking-wide text-cyan-200">{'📸 ' + formatTime(projectDuration / 2)}</span>
</div>
</div>
<div className="min-w-0 flex-1 text-xs sm:text-sm">
<div className="mb-1 flex items-center gap-1.5 font-bold text-cyan-400"><svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 15h-2v-6h2zm0-8h-2V7h2z" /></svg>{t('studio.exp.summary')}</div>
<div className="space-y-0.5 text-slate-300">
<p>{t('studio.exp.canvas')} <span className="text-slate-100">{REF_WIDTH + ' × ' + REF_HEIGHT + ' (' + exportSettings.ratio + ')'}</span></p>
<p>{t('studio.exp.framing')} <span className="text-slate-100">{exportSettings.fit === 'recortar' ? t('studio.exp.cropMode') : t('studio.exp.fullMode')}</span></p>
<p>{t('studio.exp.duration')} <span className="text-slate-100">{expDurLabel + ' (' + projectDuration.toFixed(2) + ' s)'}</span></p>
<p>{t('studio.exp.bitrate')} <span className="text-slate-100">{'~' + expBitrate + ' Mbps (estimado)'}</span></p>
</div>
</div>
</div>
</div>
{exportProgress && (
<div className="mt-4">
<div className="mb-2 flex items-center justify-between">
<div className="flex items-center gap-2 text-sm text-slate-200"><span className={cx('inline-block h-4 w-4 rounded-full border-2 border-cyan-400 border-t-transparent', !exportPaused && 'animate-spin')} />{exportPaused ? t('studio.exp.paused') : exportProgress.phase === 'packaging' ? t('studio.exp.packaging') : exportProgress.phase === 'done' ? t('studio.exp.done') : t('studio.exp.renderingVideo')}</div>
<span className="text-lg font-black text-cyan-400">{exportProgress.percent + '%'}</span>
</div>
<div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800"><div className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-violet-500 transition-all duration-300" style={{ width: exportProgress.percent + '%' }} /></div>
<div className="mt-2 flex items-center gap-3 text-xs text-slate-400"><span>{'Tiempo estimado: ' + expClock(Math.max(0, ((performance.now() - renderStartRef.current) / 1000) * (100 - exportProgress.percent) / Math.max(exportProgress.percent, 1)))}</span><span className="text-slate-600">|</span><span>{'Velocidad: ' + (exportProgress.speed > 0 ? exportProgress.speed + 'x' : '—')}</span></div>
</div>
)}
</div>
<div className="flex shrink-0 items-center justify-end gap-3 border-t border-cyan-500/20 px-5 py-4">
{exporting ? (
<>
<button onClick={() => setExportPausedBoth(!exportPaused)} className="flex items-center gap-2 rounded-xl border-2 border-cyan-400 bg-cyan-500/10 px-5 py-2.5 text-sm font-black text-cyan-300 transition hover:bg-cyan-500/20">{exportPaused ? <><svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4"><path d="M8 5v14l11-7z" /></svg>{t('studio.actions.resume')}</> : <><svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4"><path d="M6 4h4v16H6zM14 4h4v16h-4z" /></svg>{t('studio.actions.pause')}</>}</button>
<button onClick={cancelExport} className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-2.5 text-sm font-black text-white shadow-lg shadow-fuchsia-500/25 transition hover:scale-[1.02]"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" className="h-4 w-4"><path d="M18 6 6 18M6 6l12 12" /></svg>{t('studio.actions.cancel')}</button>
</>
) : (
<>
<button onClick={() => setShowExportModal(false)} className="rounded-xl border border-slate-700 bg-slate-900 px-5 py-2.5 text-sm font-bold text-slate-300 transition hover:border-slate-500">{t('studio.actions.cancel')}</button>
<button onClick={runExport} className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-violet-500 px-6 py-2.5 text-sm font-black text-black shadow-lg shadow-cyan-500/25 transition hover:scale-[1.02]"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4"><path d="M12 3v12" /><path d="m7 10 5 5 5-5" /><path d="M5 21h14" /></svg>{t('studio.exp.exportBtn', { res: exportSettings.resolution, fmt: exportSettings.format.toUpperCase() })}</button>
</>
)}
</div>
</div>
</div>,
document.body
) : null;
const mediaLibUI = mediaLibOpen && typeof document !== 'undefined' ? createPortal(
<MediaLibraryModal onClose={() => setMediaLibOpen(false)} onSfx={(r) => addSfxResult(r)} onSticker={(r) => addStickerResult(r)} refW={REF_WIDTH} refH={REF_HEIGHT} />,
document.body
) : null;
const commentStudioUI = commentStudioOpen && typeof document !== 'undefined' ? createPortal(
<CommentStudioModal
onCancel={() => setCommentStudioOpen(false)}
onDownload={(blob, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); document.body.removeChild(a); setTimeout(() => URL.revokeObjectURL(a.href), 4000); showToast('⬇️ Comentario descargado como PNG', 'info'); }}
onInsert={(blob) => addCommentResult(blob)}
/>,
document.body
) : null;
const openingStudioUI = openingStudioOpen && isPlus && typeof document !== 'undefined' ? (
  <OpeningStudio onClose={() => setOpeningStudioOpen(false)} onExport={addOpeningResult} width={REF_WIDTH} height={REF_HEIGHT} />
) : null;
const plusGateUI = plusGate ? <StudioPlusGate tool={plusGate} onClose={() => setPlusGate(null)} /> : null;
const titleStudioUI = titleStudioOpen && isPlus && typeof document !== 'undefined' ? (
  <TitleStudio onClose={() => setTitleStudioOpen(false)} onExport={addTitleStudioResult} width={REF_WIDTH} height={REF_HEIGHT} />
) : null;
const transitionPickerUI = transitionPicker !== null && clips[transitionPicker] ? createPortal(
  <TransitionPickerModal
    clip={clips[transitionPicker]}
    onCancel={() => setTransitionPicker(null)}
    onApply={(type, duration) => applyPickedTransition(transitionPicker, type, duration)}
  />,
  document.body
) : null;
const subtitleClip = clips.find((c) => c.id === subtitleFor) ?? null;
const subtitleUI = subtitleClip ? createPortal(
<SubtitleModal
clipDuration={effLen(subtitleClip)}
isPlus={isPlus}
isMobile={IS_MOBILE}
onCancel={() => setSubtitleFor(null)}
onConfirm={(m, l, r) => generateSubtitles(subtitleClip, m, l, r)}
/>,
document.body
) : null;

const subtitleStudioTarget: SubtitleStudioTarget | null = selectedText?.kind === 'subtitulo' ? selectedText : null;
const subtitleStudioUI = subtitleStudioOpen && typeof document !== 'undefined' ? createPortal(
  <SubtitleStudioModal
    isPlus={isPlus}
    selectedSubtitle={subtitleStudioTarget}
    previewVideoUrl={activeClip ? previewSrc(activeClip) : undefined}
    previewVideoTime={activeClip ? activeLocalProj + activeClip.trimStart : 0}
    onClose={() => setSubtitleStudioOpen(false)}
    onApply={applySubtitleStudioStyle}
  />,
  document.body
) : null;

const silenceClip = clips.find((c) => c.id === silenceFor) ?? null;
const silenceUI = silenceClip ? createPortal(
<div className="fixed inset-0 z-[165] flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm" onClick={() => { if (!silenceBusy) { setSilenceFor(null); setSilencePlan(null); } }}>
<div className="w-[min(94vw,30rem)] rounded-2xl border border-amber-400/40 bg-slate-950/95 p-5 shadow-2xl shadow-amber-500/10" onClick={(e) => e.stopPropagation()}>
<h2 className="text-sm font-black text-white">✂️ Recortar silencios · <span className="text-amber-300">{silenceClip.name}</span></h2>
{!silencePlan ? (
<>
<p className="mt-2 text-[11px] leading-relaxed text-slate-400">Se detectan los tramos donde hay habla y el clip se reemplaza por esos tramos: los silencios desaparecen de la timeline sin recodificar nada.</p>
{(silenceClip.bytes ?? 0) > SKIP_HEAVY_BYTES && (<p className="mt-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-200">⚠️ Clip pesado: el análisis decodifica su audio en memoria; puede tardar en archivos muy largos.</p>)}
<label className="mt-3 block text-xs font-semibold text-slate-300">Método de detección
<select value={silenceCfg.method} disabled={silenceBusy} onChange={(e) => setSilenceCfg((s) => ({ ...s, method: e.target.value as 'whisper' | 'energy' }))} className="mt-1 w-full rounded-lg bg-slate-800 px-2 py-2 text-sm text-slate-200 outline-none focus:ring-2 focus:ring-amber-400">
<option value="whisper">{t('studio.subs.voiceMode')}</option>
<option value="energy">{t('studio.subs.energyMode')}</option>
</select></label>
<label className="mt-3 block text-xs text-slate-400">Silencio mínimo a cortar: <span className="font-mono text-amber-300">{silenceCfg.minSilence.toFixed(1)}s</span>
<input type="range" min={0.02} max={2} step={0.05} disabled={silenceBusy} value={silenceCfg.minSilence} onChange={(e) => setSilenceCfg((s) => ({ ...s, minSilence: Number(e.target.value) }))} className="mt-1 w-full accent-amber-400" /></label>
<label className="mt-2 block text-xs text-slate-400">Colchón alrededor del habla: <span className="font-mono text-amber-300">{silenceCfg.pad.toFixed(2)}s</span>
<input type="range" min={0} max={0.5} step={0.05} disabled={silenceBusy} value={silenceCfg.pad} onChange={(e) => setSilenceCfg((s) => ({ ...s, pad: Number(e.target.value) }))} className="mt-1 w-full accent-amber-400" /></label>
{silenceMsg && (<p className="mt-3 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-[11px] leading-relaxed text-amber-100">{silenceMsg}</p>)}
{silenceBusy && (<div className="mt-3"><p className="text-[11px] font-semibold text-amber-200">{silenceCfg.method === 'whisper' ? `🎙 Whisper escuchando… ${silencePct}%` : '⚡ Midiendo energía del audio…'}</p><div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-800"><div className="h-full rounded-full bg-gradient-to-r from-amber-400 to-fuchsia-400 transition-all duration-200" style={{ width: `${silenceCfg.method === 'whisper' ? silencePct : 70}%` }} /></div></div>)}
<div className="mt-4 flex gap-2">
<button onClick={() => { setSilenceFor(null); setSilencePlan(null); }} disabled={silenceBusy} className="flex-1 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-sm font-semibold text-slate-300 transition-colors hover:border-slate-500 disabled:opacity-40">{t('studio.actions.cancel')}</button>
<button onClick={() => detectSilences(silenceClip)} disabled={silenceBusy} className="flex-1 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-2 text-sm font-black text-black transition-transform hover:scale-[1.02] active:scale-95 disabled:opacity-60">{silenceBusy ? 'Analizando…' : '🔍 Detectar'}</button>
</div>
</>
) : (
<>
<p className="mt-3 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs leading-relaxed text-amber-100">Se encontraron <strong>{silencePlan.segments.length} tramos de habla</strong> ({silencePlan.kept.toFixed(1)}s útiles). Se eliminarán <strong>{silencePlan.removed.toFixed(1)}s</strong> de silencio.</p>
<p className="mt-2 text-[11px] leading-relaxed text-slate-400">El clip se reemplazará por {silencePlan.segments.length} bloques contiguos con cortes duros entre ellos. Si tiene audio vinculado 🔗, se divide junto con el video. Podés deshacer con Ctrl+Z.</p>
<div className="mt-4 flex gap-2">
<button onClick={() => setSilencePlan(null)} className="flex-1 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-sm font-semibold text-slate-300 transition-colors hover:border-slate-500">{t('studio.actions.back')}</button>
<button onClick={applySilencePlan} className="flex-1 rounded-xl bg-gradient-to-r from-green-500 to-emerald-500 px-4 py-2 text-sm font-black text-black transition-transform hover:scale-[1.02] active:scale-95">✂️ Aplicar recorte</button>
</div>
</>
)}
</div>
</div>,
document.body
) : null;
const asrProgressUI = asrProgress ? createPortal(
<div className="fixed inset-0 z-[170] flex items-center justify-center bg-black/60 p-3 backdrop-blur-sm">
<div className="w-[min(92vw,24rem)] rounded-2xl border border-fuchsia-400/40 bg-slate-950/95 px-5 py-4 shadow-2xl shadow-fuchsia-500/20">
<p className="text-sm font-bold text-fuchsia-200">
{asrProgress.phase === 'model'
  ? `⬇️ ${AD.ui.downloading} ${asrProgress.pct}%`
  : `🎙 ${AD.ui.transcribing} ${asrProgress.pct > 0 ? asrProgress.pct + '%' : ''}`}
</p>
<div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-800">
<div
  className="h-full rounded-full bg-gradient-to-r from-fuchsia-400 to-cyan-400 transition-all duration-300"
  style={{ width: `${Math.max(8, asrProgress.pct)}%` }}
/>
</div>
<p className="mt-2 text-[11px] text-slate-400">{isAsrBackground() ? AD.ui.background : AD.ui.foreground}</p>
</div>
</div>,
document.body
) : null;
const propsTabMeta: Record<string, { t: string; d: string }> = {
inspector: { t: t('studio.tabs.inspector'), d: t('studio.tabs.inspectorD') },
estilo: { t: t('studio.tabs.style'), d: t('studio.tabs.styleD') },
animacion: { t: t('studio.tabs.animation'), d: t('studio.tabs.animationD') },
subtitulos: { t: t('studio.tabs.subtitles'), d: t('studio.tabs.subtitlesD') },
herramientas: { t: t('studio.tabs.tools'), d: t('studio.tabs.toolsD') },
};
const propsTabs = (() => {
const tabs: { id: string; label: string; icon: React.ReactNode }[] = [{ id: 'inspector', label: t('studio.tabs.inspector'), icon: <IconPropsInspector className="h-[clamp(14px,2.4vh,24px)] w-[clamp(14px,2.4vh,24px)]" /> }];
if (selectedClip || selectedText || selectedVo || selectedImage) tabs.push({ id: 'estilo', label: t('studio.tabs.style'), icon: <IconPropsPalette className="h-[clamp(14px,2.4vh,24px)] w-[clamp(14px,2.4vh,24px)]" /> });
tabs.push({ id: 'animacion', label: t('studio.tabs.animation'), icon: <IconPropsWand className="h-[clamp(14px,2.4vh,24px)] w-[clamp(14px,2.4vh,24px)]" /> });
if ((selectedClip || selectedVo) && selectedText?.kind !== 'subtitulo') tabs.push({ id: 'subtitulos', label: t('studio.tabs.subtitles'), icon: <IconPropsCaptions className="h-[clamp(14px,2.4vh,24px)] w-[clamp(14px,2.4vh,24px)]" /> });
tabs.push({ id: 'herramientas', label: t('studio.tabs.tools'), icon: <IconPropsWrench className="h-[clamp(14px,2.4vh,24px)] w-[clamp(14px,2.4vh,24px)]" /> });
return tabs;
})();
const propsTabTitle = (propsTabMeta[propsTab] || propsTabMeta.inspector).t;
const propsTabDesc = (propsTabMeta[propsTab] || propsTabMeta.inspector).d;
const timelineGutterWidth = TIMELINE_GUTTER_WIDTH;
  const timelineContentWidth = Math.max(projectDuration * pps + 160, 700);
  const timelineFullWidth = timelineGutterWidth + timelineContentWidth;

  return (
        <div ref={shellRef} style={{ '--shelloff': shellOffset + 'px' } as React.CSSProperties} className="flex h-[calc(100vh-var(--shelloff,0px))] flex-col gap-2 overflow-hidden p-2 pb-[calc(0.5rem+env(safe-area-inset-bottom,0px))] supports-[height:100dvh]:h-[calc(100dvh-var(--shelloff,0px))] lg:h-[calc(100dvh-57px)] lg:min-h-[620px] lg:gap-4 lg:p-4 lg:pb-4" onDragEnter={onDragEnter} onDragOver={onDragOver} onDragLeave={onDragLeave} onDrop={onDrop}>
      <style>{OVERLAY_LANE_CSS}</style>
<style>{FONT_FACE_CSS + `
@keyframes laneMenuPop { 0% { opacity: 0; transform: translateX(-10px) scale(0.95); } 100% { opacity: 1; transform: translateX(0) scale(1); } } @keyframes laneDrawerSlideIn {
  0% { opacity: 0; transform: translateY(-50%) translateX(-14px) scaleX(0.92); }
  100% { opacity: 1; transform: translateY(-50%) translateX(0) scaleX(1); }
}
`}</style>
      {/* ===== BARRA DE ACCIONES MÓVIL (Nuevo + Exportar) ===== */}
            {/* ===== BARRA DE ACCIONES MÓVIL (Importar + Nuevo + Exportar) ===== */}
      <div className="grid grid-cols-5 gap-1 shrink-0 lg:hidden">
  <button onClick={() => setImportOpen((v) => !v)}
    className={`flex flex-col items-center justify-center gap-0.5 rounded-xl border px-1.5 py-1.5 text-[9px] font-bold transition-colors ${importOpen ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200' : 'border-slate-700 bg-slate-900 text-slate-200'}`}>
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5" aria-hidden="true">
      <path d="M12 15V3" /><path d="m7 8 5-5 5 5" /><path d="M5 21h14" />
    </svg>
    <span className="truncate">{t('studio.actions.import')}</span>
  </button>
  <button onClick={newProject} disabled={exporting}
    className="flex flex-col items-center justify-center gap-0.5 rounded-xl border border-slate-700 bg-slate-900 px-1.5 py-1.5 text-[9px] font-bold text-slate-200 disabled:opacity-40">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" className="h-3.5 w-3.5" aria-hidden="true">
      <path d="M12 5v14M5 12h14" />
    </svg>
    <span className="truncate">{t('studio.actions.new')}</span>
  </button>
  <button onClick={openExportModal} disabled={projectDuration === 0 || exporting}
    className="flex flex-col items-center justify-center gap-0.5 rounded-xl bg-gradient-to-r from-green-500 to-emerald-500 px-1.5 py-1.5 text-[9px] font-black text-black disabled:opacity-40">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5" aria-hidden="true">
      <path d="M12 3v12" /><path d="m7 10 5 5 5-5" /><path d="M5 21h14" />
    </svg>
    <span className="truncate">{exporting ? t('studio.actions.exporting', { n: exportProgress?.percent ?? 0 }) : t('studio.actions.export')}</span>
  </button>
  <button onClick={saveCpediaFile} disabled={exporting}
    className="flex flex-col items-center justify-center gap-0.5 rounded-xl border border-slate-700 bg-slate-900 px-1.5 py-1.5 text-[9px] font-bold text-slate-200 disabled:opacity-40"
    title={PJ.saveTip}>
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5" aria-hidden="true">
      <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
      <path d="M17 21v-8H7v8" /><path d="M7 3v5h8" />
    </svg>
    <span className="truncate">{PJ.save}</span>
  </button>
  <button onClick={() => cpediaInputRef.current?.click()} disabled={exporting}
    className="flex flex-col items-center justify-center gap-0.5 rounded-xl border border-slate-700 bg-slate-900 px-1.5 py-1.5 text-[9px] font-bold text-slate-200 disabled:opacity-40"
    title={PJ.openTip}>
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5" aria-hidden="true">
      <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />
    </svg>
    <span className="truncate">{PJ.open}</span>
  </button>
</div>
      {importOpen && (
        <div className="grid shrink-0 grid-cols-5 gap-1.5 lg:hidden">
          <button onClick={() => { setImportOpen(false); fileInputRef.current?.click(); }} className="flex flex-col items-center justify-center gap-1 rounded-xl border border-slate-700 bg-slate-900/60 px-2 py-2.5 text-[10px] font-semibold text-slate-200 hover:border-cyan-400 hover:text-cyan-300"><IconVideo className="h-5 w-6" />{t('studio.rail.video')}</button>
          <button onClick={() => { setImportOpen(false); imageInputRef.current?.click(); }} className="flex flex-col items-center justify-center gap-1 rounded-xl border border-slate-700 bg-slate-900/60 px-2 py-2.5 text-[10px] font-semibold text-slate-200 hover:border-pink-400 hover:text-pink-300"><IconImage className="h-5 w-5" />{t('studio.rail.image')}</button>
          <button onClick={() => { setImportOpen(false); addTextOverlay(); }} className="flex flex-col items-center justify-center gap-1 rounded-xl border border-slate-700 bg-slate-900/60 px-2 py-2.5 text-[10px] font-semibold text-slate-200 hover:border-fuchsia-400 hover:text-fuchsia-300"><IconText className="h-5 w-5" />{t('studio.rail.text')}</button>
          <button onClick={() => { setImportOpen(false); audioInputRef.current?.click(); }} className="flex flex-col items-center justify-center gap-1 rounded-xl border border-slate-700 bg-slate-900/60 px-2 py-2.5 text-[10px] font-semibold text-slate-200 hover:border-green-400 hover:text-green-300"><IconAudio className="h-5 w-5" />{t('studio.rail.audio')}</button>
<button onClick={() => { setImportOpen(false); voInputRef.current?.click(); }} className="flex flex-col items-center justify-center gap-1 rounded-xl border border-slate-700 bg-slate-900/60 px-1 py-2.5 text-[10px] font-semibold text-slate-200 hover:border-amber-400 hover:text-amber-300"><IconSuperponer className="h-5 w-5" />{t('studio.rail.overlay')}</button>
        </div>
      )}
      {exportModal}
{relinkUI}
{importProgressUI}
{subtitleUI}
{subtitleStudioUI}
{silenceUI}
{asrProgressUI}
      {mediaLibUI}
{commentStudioUI}
{openingStudioUI}
{titleStudioUI}
{plusGateUI}
{transitionPickerUI}
{confirmDialog && typeof document !== 'undefined' && createPortal(
  <div
    className="fixed inset-0 z-[280] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
    onClick={() => setConfirmDialog(null)}
  >
    <div
      onClick={(e) => e.stopPropagation()}
      className="w-[min(92vw,26rem)] overflow-hidden rounded-2xl border border-slate-700/90 bg-gradient-to-br from-slate-900 via-slate-950 to-slate-950 p-5 shadow-2xl shadow-cyan-500/15"
    >
      <div className="flex items-start gap-3.5">
        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border text-xl ${
          confirmDialog.danger
            ? 'border-rose-500/40 bg-rose-500/15 text-rose-300 shadow-[0_0_16px_rgba(244,63,94,0.25)]'
            : 'border-cyan-500/40 bg-cyan-500/15 text-cyan-300 shadow-[0_0_16px_rgba(34,211,238,0.25)]'
        }`}>
          {confirmDialog.icon}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-base font-black text-white">{confirmDialog.title}</h3>
          <p className="mt-1 text-xs font-semibold leading-relaxed text-slate-200">{confirmDialog.message}</p>
          {confirmDialog.detail && (
            <p className="mt-1.5 rounded-lg border border-slate-800 bg-slate-900/70 px-2.5 py-2 text-[11px] leading-relaxed text-slate-400">
              {confirmDialog.detail}
            </p>
          )}
        </div>
      </div>

      <div className="mt-5 flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => setConfirmDialog(null)}
          className="flex-1 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-xs font-bold text-slate-200 transition hover:border-slate-500 hover:bg-slate-800"
        >
          {t('studio.actions.cancel')}
        </button>
        <button
          type="button"
          onClick={confirmDialog.onConfirm}
          className={`flex-1 rounded-xl px-4 py-2.5 text-xs font-black transition-transform hover:scale-[1.02] active:scale-95 ${
            confirmDialog.danger
              ? 'bg-gradient-to-r from-rose-500 to-red-500 text-white shadow-lg shadow-rose-500/25'
              : 'bg-gradient-to-r from-cyan-400 to-violet-500 text-black shadow-lg shadow-cyan-500/25'
          }`}
        >
          {confirmDialog.confirmLabel}
        </button>
      </div>
    </div>
  </div>,
  document.body
)}
{openLaneMenuId && typeof document !== 'undefined' && createPortal(
(() => {
const lane = timelineLanes.find((l) => l.id === openLaneMenuId);
if (!lane) return null;
const siblings = laneList(lane.kind);
const index = siblings.findIndex((x) => x.id === lane.id);
const count = lane.kind === 'audio' ? audioTracks.filter((x) => x.laneId === lane.id).length : lane.kind === 'image' ? imageOverlays.filter((x) => x.laneId === lane.id).length : lane.kind === 'video' ? videoOverlays.filter((x) => x.laneId === lane.id).length : textOverlays.filter((x) => x.laneId === lane.id).length;
return (
<div ref={laneMenuRef} data-lane-menu="true" onPointerDown={(e) => e.stopPropagation()} onClick={(e) => e.stopPropagation()}
style={{ left: laneMenuPos.left, top: laneMenuPos.top, visibility: laneMenuPos.ready ? 'visible' : 'hidden', transformOrigin: 'left center', animation: 'laneMenuPop 160ms cubic-bezier(0.16, 1, 0.3, 1)' }}
className="fixed z-[260] flex max-h-[calc(100vh-16px)] w-[206px] flex-col gap-1.5 overflow-y-auto rounded-xl border border-cyan-400/50 bg-slate-950/95 p-2 shadow-[0_10px_32px_rgba(0,0,0,0.9)] backdrop-blur-md">
<div className="flex items-center justify-between border-b border-slate-800/90 pb-1">
<div className="flex items-center gap-1.5">
<span className="rounded bg-cyan-500/15 px-1.5 py-0.5 text-[10px] font-black text-cyan-300">{lane.name}</span>
<span className="text-[10px] font-semibold text-slate-400">{count} {count === 1 ? 'clip' : 'clips'}</span>
</div>
<button type="button" onClick={() => setOpenLaneMenuId(null)} className="flex h-5 w-5 items-center justify-center rounded-md text-[11px] text-slate-400 transition hover:bg-slate-800 hover:text-white" title="Cerrar menú">✕</button>
</div>
<div className="grid grid-cols-2 gap-1.5">
<button type="button" onClick={() => toggleTimelineLaneMute(lane.id)} className={cx('flex h-7 items-center justify-center gap-1 rounded-lg border px-2 text-[11px] font-bold transition', lane.muted ? 'border-rose-400/60 bg-rose-500/20 text-rose-200' : 'border-slate-700 bg-slate-900 text-slate-200 hover:border-cyan-400/50 hover:text-cyan-200')} title={lane.kind === 'audio' ? (lane.muted ? t('studio.laneUnmute') : t('studio.laneMute')) : (lane.muted ? t('studio.laneShow') : t('studio.laneHide'))}>
{lane.kind === 'audio' ? (<><span>{lane.muted ? '🔇' : '🔊'}</span><span>{lane.muted ? t('studio.laneMuted') : t('studio.laneSounding')}</span></>) : (<><span>{lane.muted ? '🙈' : '👁️'}</span><span>{lane.muted ? t('studio.laneHidden') : t('studio.laneVisible')}</span></>)}
</button>
<button type="button" onClick={() => duplicateTimelineLane(lane.id)} className="flex h-7 items-center justify-center gap-1 rounded-lg border border-violet-400/40 bg-violet-500/15 px-2 text-[11px] font-bold text-violet-200 transition hover:border-violet-400 hover:bg-violet-500/25" title={'Duplicar la pista ' + lane.name + ' con todos sus clips'}><span>📑</span><span>{t('studio.laneDup')}</span></button>
</div>
<div className="grid grid-cols-4 gap-1.5">
<button type="button" onClick={() => moveTimelineLane(lane.id, -1)} disabled={index <= 0} className="flex h-7 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-xs font-black text-slate-200 transition hover:border-cyan-400 hover:text-cyan-200 disabled:opacity-30" title="Subir pista">↑</button>
<button type="button" onClick={() => moveTimelineLane(lane.id, 1)} disabled={index >= siblings.length - 1} className="flex h-7 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-xs font-black text-slate-200 transition hover:border-cyan-400 hover:text-cyan-200 disabled:opacity-30" title="Bajar pista">↓</button>
<button type="button" onClick={() => { addTimelineLane(lane.kind); setOpenLaneMenuId(null); }} className="flex h-7 items-center justify-center rounded-lg border border-cyan-500/40 bg-cyan-500/15 text-[11px] font-bold text-cyan-200 transition hover:bg-cyan-500/25" title={'Crear nueva pista vacía de ' + lane.kind}>{t('studio.laneAdd')}</button>
<button type="button" onClick={() => { deleteTimelineLane(lane.id); setOpenLaneMenuId(null); }} className="flex h-7 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-xs text-slate-400 transition hover:border-rose-500/60 hover:bg-rose-500/20 hover:text-rose-200" title="Eliminar esta pista">🗑️</button>
</div>
{(lane.kind === 'audio' || lane.kind === 'video') && (
<div onPointerDown={(e) => e.stopPropagation()} className="mt-0.5 flex items-center gap-1.5 rounded-lg border border-slate-800/90 bg-slate-900/80 px-2 py-1.5" title="Volumen de la pista">
<span className="shrink-0 text-xs">{(lane.volume ?? 1) === 0 ? '🔇' : '🔊'}</span>
<input type="range" min={0} max={1} step={0.01} value={lane.volume ?? 1} onChange={(e) => setTimelineLaneVolume(lane.id, Number(e.target.value))} className="h-1.5 min-w-0 flex-1 cursor-pointer accent-cyan-400" />
<span className="w-8 shrink-0 text-right font-mono text-[10px] font-black text-cyan-300">{Math.round((lane.volume ?? 1) * 100)}%</span>
</div>
)}
</div>
);
})(),
document.body
)}
{ctxMenu && typeof document !== 'undefined' && createPortal(
  <div
    className="fixed inset-0 z-[260]"
    onPointerDown={() => setCtxMenu(null)}
    onContextMenu={(e) => { e.preventDefault(); setCtxMenu(null); }}
  >
    <div
      onPointerDown={(e) => e.stopPropagation()}
      onContextMenu={(e) => e.preventDefault()}
      style={{
        left: Math.max(10, Math.min(ctxMenu.x, (typeof window !== 'undefined' ? window.innerWidth : 400) - 235)),
        top: Math.max(10, Math.min(ctxMenu.y, (typeof window !== 'undefined' ? window.innerHeight : 700) - 240)),
      }}
      className="fixed w-56 overflow-hidden rounded-xl border border-slate-700/90 bg-slate-950/95 p-1.5 shadow-2xl shadow-cyan-500/15 backdrop-blur-md"
    >
      <div className="mb-1 flex items-center justify-between border-b border-slate-800/80 px-2.5 py-1.5">
        <span className="text-[10px] font-black uppercase tracking-wider text-cyan-400">
          {ctxMenu.target === 'item' ? t('studio.ctxTitle') : t('studio.ctxLaneTitle')}
        </span>
        <span className="font-mono text-[10px] text-slate-400">{formatTime(ctxMenu.timeAtCursor)}</span>
      </div>

      {ctxMenu.target === 'item' && ctxMenu.itemType && ctxMenu.itemId && (
        <div className="space-y-0.5">
          <button
            type="button"
            onClick={() => copySelected(ctxMenu.itemType, ctxMenu.itemId)}
            className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs font-semibold text-slate-200 transition hover:bg-cyan-500/15 hover:text-cyan-200"
          >
            <span>{t('studio.actions.copy')}</span>
            <span className="font-mono text-[10px] text-slate-500">Ctrl+C</span>
          </button>

          <button
            type="button"
            onClick={() => duplicateItem(ctxMenu.itemType, ctxMenu.itemId)}
            className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs font-semibold text-slate-200 transition hover:bg-violet-500/15 hover:text-violet-200"
          >
            <span>{t('studio.ctxDupNext')}</span>
            <span className="font-mono text-[10px] text-slate-500">Ctrl+D</span>
          </button>

          {clipboardItem && (
            <button
              type="button"
              onClick={() => pasteClipboard({ targetTime: ctxMenu.timeAtCursor, targetLaneKind: ctxMenu.laneKind, targetLaneId: ctxMenu.laneId })}
              className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/15"
            >
              <span>{t('studio.ctxPasteHere')}</span>
              <span className="font-mono text-[10px] text-emerald-400/80">Ctrl+V</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              seek(ctxMenu.timeAtCursor);
              setTimeout(() => splitAtPlayhead(), 10);
              setCtxMenu(null);
            }}
            className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs font-semibold text-slate-200 transition hover:bg-slate-800"
          >
            <span>{t('studio.ctxSplitHere')}</span>
            <span className="font-mono text-[10px] text-slate-500">Ctrl+B</span>
          </button>

          {(ctxMenu.itemType === 'audio' || ctxMenu.itemType === 'clip' || ctxMenu.itemType === 'video') && (() => {
            const curVol =
              ctxMenu.itemType === 'audio'
                ? (audioTracks.find((a) => a.id === ctxMenu.itemId)?.volume ?? 1)
                : ctxMenu.itemType === 'clip'
                ? (clips.find((c) => c.id === ctxMenu.itemId)?.volume ?? 1)
                : (videoOverlays.find((v) => v.id === ctxMenu.itemId)?.volume ?? 1);
            const isMutedItem =
              ctxMenu.itemType === 'audio'
                ? !!audioTracks.find((a) => a.id === ctxMenu.itemId)?.muted
                : ctxMenu.itemType === 'clip'
                ? !!clips.find((c) => c.id === ctxMenu.itemId)?.muted
                : !!videoOverlays.find((v) => v.id === ctxMenu.itemId)?.muted;

            const handleItemVol = (val: number) => {
              if (!ctxMenu.itemId) return;
              if (ctxMenu.itemType === 'audio') {
                updateAudioTrack(ctxMenu.itemId, { volume: val, muted: val === 0 ? true : false });
              } else if (ctxMenu.itemType === 'clip') {
                updateClip(ctxMenu.itemId, { volume: val });
                const linked = audioTracksRef.current.find((t) => t.sourceVideoId === ctxMenu.itemId && !t.released);
                if (linked) updateAudioTrack(linked.id, { volume: val, muted: val === 0 ? true : false });
              } else if (ctxMenu.itemType === 'video') {
                updateVideoOverlay(ctxMenu.itemId, { volume: val, muted: val === 0 ? true : false });
              }
            };

            return (
              <>
                <div className="my-1 h-px bg-slate-800/80" />
                <div
                  onPointerDown={(e) => e.stopPropagation()}
                  className="flex items-center gap-2 rounded-lg border border-slate-800/80 bg-slate-900/70 px-2.5 py-1.5"
                  title="Volumen del clip"
                >
                  <span className="shrink-0 text-xs">{isMutedItem || curVol === 0 ? '🔇' : '🔊'}</span>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={isMutedItem ? 0 : curVol}
                    onChange={(e) => handleItemVol(Number(e.target.value))}
                    className="h-1.5 min-w-0 flex-1 cursor-pointer accent-emerald-400"
                  />
                  <span className="w-8 shrink-0 text-right font-mono text-[11px] font-black text-emerald-300">
                    {isMutedItem ? '0%' : `${Math.round(curVol * 100)}%`}
                  </span>
                </div>
              </>
            );
          })()}

          <div className="my-1 h-px bg-slate-800/80" />

          <button
            type="button"
            onClick={() => {
              deleteSelected();
              setCtxMenu(null);
            }}
            className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs font-semibold text-rose-300 transition hover:bg-rose-500/15"
          >
            <span>{t('studio.ctxDelete')}</span>
            <span className="font-mono text-[10px] text-rose-400/70">Supr</span>
          </button>
        </div>
      )}

      {ctxMenu.target === 'lane' && (
        <div className="space-y-0.5">
          <button
            type="button"
            disabled={!clipboardItem}
            onClick={() => pasteClipboard({ targetTime: ctxMenu.timeAtCursor, targetLaneKind: ctxMenu.laneKind, targetLaneId: ctxMenu.laneId })}
            className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs font-semibold text-cyan-200 transition hover:bg-cyan-500/15 disabled:opacity-40"
          >
            <span className="truncate">
              {clipboardItem
                ? `📥 Pegar ${
                    clipboardItem.kind === 'clip'
                      ? t('studio.pasteVideo')
                      : clipboardItem.kind === 'image'
                      ? t('studio.pasteImage')
                      : clipboardItem.kind === 'text'
                      ? t('studio.pasteText')
                      : clipboardItem.kind === 'video'
                      ? t('studio.pasteOverlay')
                      : t('studio.pasteAudio')
                  } ${t('studio.pasteHereSuffix')}`
                : t('studio.ctxPasteEmpty')}
            </span>
            <span className="ml-1 shrink-0 font-mono text-[10px] text-slate-400">Ctrl+V</span>
          </button>

          <button
            type="button"
            onClick={() => {
              seek(ctxMenu.timeAtCursor);
              setCtxMenu(null);
            }}
            className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs font-semibold text-slate-300 transition hover:bg-slate-800"
          >
            <span>{t('studio.ctxMoveHead')}</span>
            <span className="font-mono text-[10px] text-slate-500">{formatTime(ctxMenu.timeAtCursor)}</span>
          </button>

          {ctxMenu.laneKind && ctxMenu.laneKind !== 'main' && (
            <>
              <div className="my-1 h-px bg-slate-800/80" />
              <button
                type="button"
                onClick={() => {
                  addTimelineLane(ctxMenu.laneKind as TimelineLaneKind);
                  setCtxMenu(null);
                }}
                className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs font-semibold text-slate-300 transition hover:bg-slate-800"
              >
                <span>{t('studio.ctxNewLane')}</span>
              </button>
              {ctxMenu.laneId && (
                <button
                  type="button"
                  onClick={() => {
                    duplicateTimelineLane(ctxMenu.laneId!);
                    setCtxMenu(null);
                  }}
                  className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs font-semibold text-violet-200 transition hover:bg-violet-500/15"
                >
                  <span>{t('studio.ctxDupLane')}</span>
                </button>
              )}
            </>
          )}
        </div>
      )}
    </div>
  </div>,
  document.body
)}
      <div className="pointer-events-none fixed inset-0 z-[300] flex items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          {toasts.map((t) => (
            <div key={t.id} className={`rounded-lg border px-5 py-2.5 text-sm shadow-2xl backdrop-blur ${t.kind === 'warn' ? 'border-amber-400/40 bg-amber-950/90 text-amber-200' : 'border-cyan-400/40 bg-cyan-950/90 text-cyan-200'}`}>{t.msg}</div>
          ))}
        
<button onClick={() => setPropsOpen(false)} aria-label="Cerrar propiedades" title="Volver a la timeline"
  className={cx('shrink-0 rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-800 hover:text-cyan-300', !propsOpen && 'hidden')}>
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
</button>
</div>
      </div>
      {ghost && (
<div ref={ghostRef} className="pointer-events-none fixed left-0 top-0 z-[60]" style={{ transform: `translate3d(${ghost.x}px, ${ghost.y}px, 0)` }}>
<div className={ghost.cls} style={{ width: ghost.w }}>
<p className="truncate px-2 py-2 text-[10px] font-semibold text-white drop-shadow">{ghost.label}</p>
</div>
<p className="mt-1 text-center text-[9px] font-bold text-cyan-200 drop-shadow">soltá para ubicar acá</p>
</div>
)}
      {(fileDropLane || blockLane) && typeof document !== 'undefined' && createPortal(
        (() => {
          const b = blockLane;
          const f = fileDropLane;
          const box = b || f!;
          const tone = b ? 'bad' : f!.ok ? (f!.warn ? 'warn' : 'ok') : 'bad';
          const line = tone === 'ok' ? 'rgba(34,211,238,.95)' : tone === 'warn' ? 'rgba(251,191,36,.95)' : 'rgba(244,63,94,.95)';
          const fill = tone === 'ok' ? 'rgba(34,211,238,.13)' : tone === 'warn' ? 'rgba(251,191,36,.12)' : 'rgba(244,63,94,.14)';
          const glow = tone === 'ok'
            ? '0 0 24px rgba(34,211,238,.45), inset 0 0 20px rgba(34,211,238,.16)'
            : tone === 'warn'
              ? '0 0 22px rgba(251,191,36,.38), inset 0 0 18px rgba(251,191,36,.14)'
              : '0 0 26px rgba(244,63,94,.45), inset 0 0 22px rgba(244,63,94,.18)';
          const fg = tone === 'ok' ? '#67e8f9' : tone === 'warn' ? '#fcd34d' : '#fda4af';
          const icon = tone === 'ok' ? '⬇' : tone === 'warn' ? '⚠️' : '⛔';
          const text = b ? b.msg : (f!.msg || 'Soltar en esta pista');
          return (
            <div
              className="pointer-events-none fixed z-[80] rounded-r-lg border-2"
              style={{ left: box.l, top: box.t, width: box.w, height: box.h, borderColor: line, background: fill, boxShadow: glow }}
            >
              <span
                className="absolute left-2 top-1/2 max-w-[calc(100%-1rem)] -translate-y-1/2 truncate rounded-md border px-2 py-0.5 text-[10px] font-black"
                style={{ borderColor: line, background: 'rgba(2,6,23,.94)', color: fg }}
              >
                {icon + ' ' + text}
              </span>
            </div>
          );
        })(),
        document.body
      )}
{dragOver && !fileDropLane && (
        <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-cyan-400/10">
          <div className="rounded-2xl border-2 border-dashed border-cyan-400 bg-slate-950/95 px-10 py-6 text-center shadow-2xl shadow-cyan-500/20">
            <p className="text-lg font-bold text-cyan-300">{t('studio.empty.dropBig')}</p>
            <p className="mt-1 text-xs text-slate-400">{t('studio.empty.dropHint')}</p>
          </div>
        </div>
      )}
      <input ref={fileInputRef} type="file" accept="video/*" multiple className="hidden" onChange={(e) => { if (e.target.files) addFiles(e.target.files); e.target.value = ''; }} />
      <input ref={imageInputRef} type="file" accept="image/*" multiple className="hidden" onChange={handleImageUpload} />
      <input ref={audioInputRef} type="file" accept="audio/*" multiple className="hidden" onChange={handleAudioUpload} />
<input ref={voInputRef} type="file" accept="video/*" multiple className="hidden" onChange={handleVoUpload} />
<input ref={cpediaInputRef} type="file" accept=".cpedia,application/json" className="hidden" onChange={onCpediaFilePicked} />
<input ref={relinkInputRef} type="file" multiple className="hidden" onChange={(e) => { if (e.target.files) relinkFiles(e.target.files); e.target.value = ''; }} />
      {audioTracks.map((track) => (<AudioElement key={track.id} track={track} onReady={registerAudio} onCleanup={unregisterAudio} />))}
            <div className={cx('flex min-h-0 flex-1 flex-col gap-2 lg:grid lg:flex-1 lg:grid-cols-[116px_1fr_clamp(300px,26vw,380px)] lg:grid-rows-[minmax(0,1fr)_auto] lg:gap-4', propsOpen && 'flex-1 [@media(orientation:landscape)_and_(max-width:1023px)]:flex-none')}>
        {/* ===== RAIL LATERAL (solo desktop) ===== */}
<aside className="hidden shrink-0 flex-row gap-2 overflow-hidden rounded-xl border border-slate-800 bg-slate-900/50 p-2 lg:flex lg:min-h-0 lg:flex-col lg:gap-1 lg:order-1">
<button onClick={() => fileInputRef.current?.click()} title={t('studio.rail.addVideo')}
className="flex min-h-0 flex-1 flex-col items-center justify-center gap-1 rounded-lg py-1.5 text-slate-300 transition-colors hover:bg-slate-800 hover:text-cyan-300">
<IconVideo className="h-[clamp(16px,2.6vh,26px)] w-[clamp(16px,2.6vh,26px)] shrink-0" />
<span className="w-full truncate whitespace-nowrap px-1 text-center text-[clamp(8px,1.3vh,11px)] font-semibold leading-tight">{t('studio.rail.video')}</span>
</button>
<button onClick={() => imageInputRef.current?.click()} title={t('studio.rail.addImage')}
className="flex min-h-0 flex-1 flex-col items-center justify-center gap-1 rounded-lg py-1.5 text-slate-300 transition-colors hover:bg-slate-800 hover:text-pink-300">
<IconImage className="h-[clamp(16px,2.6vh,26px)] w-[clamp(16px,2.6vh,26px)] shrink-0" />
<span className="w-full truncate whitespace-nowrap px-1 text-center text-[clamp(8px,1.3vh,11px)] font-semibold leading-tight">{t('studio.rail.image')}</span>
</button>
<button onClick={addTextOverlay} title={t('studio.rail.addText')}
className="flex min-h-0 flex-1 flex-col items-center justify-center gap-1 rounded-lg py-1.5 text-slate-300 transition-colors hover:bg-slate-800 hover:text-fuchsia-300">
<IconText className="h-[clamp(16px,2.6vh,26px)] w-[clamp(16px,2.6vh,26px)] shrink-0" />
<span className="w-full truncate whitespace-nowrap px-1 text-center text-[clamp(8px,1.3vh,11px)] font-semibold leading-tight">{t('studio.rail.text')}</span>
</button>
<button onClick={() => audioInputRef.current?.click()} title={t('studio.rail.addAudio')}
className="flex min-h-0 flex-1 flex-col items-center justify-center gap-1 rounded-lg py-1.5 text-slate-300 transition-colors hover:bg-slate-800 hover:text-green-300">
<IconAudio className="h-[clamp(16px,2.6vh,26px)] w-[clamp(16px,2.6vh,26px)] shrink-0" />
<span className="w-full truncate whitespace-nowrap px-1 text-center text-[clamp(8px,1.3vh,11px)] font-semibold leading-tight">{t('studio.rail.audio')}</span>
</button>
<button onClick={() => voInputRef.current?.click()} title="Superponer: agregá una capa de video"
className="flex min-h-0 flex-1 flex-col items-center justify-center gap-1 rounded-lg py-1.5 text-slate-300 transition-colors hover:bg-slate-800 hover:text-amber-300">
<IconSuperponer className="h-[clamp(16px,2.6vh,26px)] w-[clamp(16px,2.6vh,26px)] shrink-0" />
<span className="w-full truncate whitespace-nowrap px-1 text-center text-[clamp(8px,1.3vh,11px)] font-semibold leading-tight">{t('studio.rail.overlay')}</span>
</button>
</aside>
                       <div ref={previewBoxRef} className={fsMode !== 'none' ? 'fixed inset-0 z-[400] h-full w-full overflow-hidden bg-black' : 'relative min-h-[150px] flex-1 overflow-hidden rounded-xl border border-slate-800 bg-black sm:min-h-[180px] [@media(orientation:landscape)_and_(max-width:1023px)]:h-[42dvh] [@media(orientation:landscape)_and_(max-width:1023px)]:flex-none lg:h-auto lg:min-h-0 lg:flex-none lg:order-2'}>
          <div ref={wrapperRef} className="relative h-full w-full">
            {stage && stage.width > 0 && (
              <div ref={stageRef} className="absolute overflow-hidden bg-black" style={{ left: stage.left, top: stage.top, width: stage.width, height: stage.height }}>
                <div className="absolute inset-0 flex items-center justify-center" style={{ transform: `rotate(${previewRotate}deg)` }}>
                  <video
                    ref={videoRef}
                    className={isCover ? 'cursor-grab active:cursor-grabbing' : ''}
                    style={{ width: videoElemW, height: videoElemH, objectFit: isCover ? 'cover' : 'contain', objectPosition: activeClip ? objectPositionFor(activeClip) : '50% 50%', opacity: previewAlpha, filter: clipCssFilter(activeClip) }}
                    onPointerDown={(e) => { if (activeClip) startPanDrag(e, activeClip); }}
                    onPointerMove={movePanDrag}
                    onPointerUp={endPanDrag} onPointerCancel={endPanDrag}
                    playsInline suppressHydrationWarning
                  />
                </div>
                <div ref={transitionLayerRef} className="pointer-events-none absolute inset-0 overflow-hidden" style={{ display: 'none' }}>
                  <div className="absolute inset-0 flex items-center justify-center" style={{ transform: `rotate(${previewRotate}deg)` }}>
                    <video ref={transitionVideoRef} className="h-full w-full" style={{ objectFit: isCover ? 'cover' : 'contain', objectPosition: '50% 50%' }} playsInline muted suppressHydrationWarning />
                  </div>
                </div>
                <div className="pointer-events-none absolute" style={{ left: 0, top: 0, width: REF_WIDTH, height: REF_HEIGHT, transform: `scale(${stageScale})`, transformOrigin: '0 0' }}>
                  {activeImages.map((activeImage, ai) => {
                    const windowLen = activeImage.end - activeImage.start;
                    const localInWindow = playhead - activeImage.start;
const an = animOffsets(activeImage, playhead, REF_WIDTH, REF_HEIGHT);
                    let alpha = 1;
                    if (activeImage.fadeIn > 0 && localInWindow < activeImage.fadeIn) alpha = Math.max(localInWindow / activeImage.fadeIn, 0);
                    if (activeImage.fadeOut > 0 && localInWindow > windowLen - activeImage.fadeOut) alpha = Math.max((windowLen - localInWindow) / activeImage.fadeOut, 0);
                    alpha *= an.alphaMul;
                    return (
                      <div key={activeImage.id} onPointerDown={(e) => startOverlayPosDrag(e, 'image', activeImage.id)} onPointerMove={moveOverlayPosDrag} onPointerUp={endOverlayPosDrag}
                        className="pointer-events-auto absolute cursor-move touch-none select-none"
                        style={{ left: activeImage.x, top: activeImage.y, width: (activeImage.size / 100) * REF_WIDTH, transform: `translate(-50%, -50%) translate(${an.dx}px, ${an.dy}px) scale(${an.f}) rotate(${activeImage.rotate}deg)`, opacity: alpha, zIndex: paintKeyOf(activeImage.laneId, 'image', ai) }}
                        title="Arrastrá para mover la imagen">
                        {(() => {
const st = activeImage.sticker;
const liw = playhead - activeImage.start;
const fi = st ? (st.loop ? ((Math.floor(liw * st.fps) % st.frames) + st.frames) % st.frames : Math.min(st.frames - 1, Math.max(0, Math.floor(liw * st.fps)))) : 0;
if (activeImage.chroma) {
return (
<ChromaImageCanvas
src={activeImage.url}
color={activeImage.chromaColor || '#00ff00'}
similarity={activeImage.chromaSimilarity ?? 0.16}
blend={activeImage.chromaBlend ?? 0.05}
frame={st ? { frames: st.frames, fw: st.fw, fh: st.fh, index: fi } : undefined}
/>
);
}
if (st) {
const pct = st.frames > 1 ? (fi / (st.frames - 1)) * 100 : 0;
return (
<div className="pointer-events-none w-full" style={{ paddingTop: (st.fh / st.fw) * 100 + '%', backgroundImage: 'url(' + activeImage.url + ')', backgroundSize: (st.frames * 100) + '% 100%', backgroundPosition: pct + '% 0%', backgroundRepeat: 'no-repeat' }} />
);
}
return <img src={activeImage.url || undefined} alt="Overlay" className="pointer-events-none h-auto w-full" draggable={false} />;
})()}
                      </div>
                    );
                  })}

                  {activeTexts.map((activeText, ati) => {
                    const windowLen = activeText.end - activeText.start;
                    const localInWindow = playhead - activeText.start;
                    const an = animOffsets(activeText, playhead, REF_WIDTH, REF_HEIGHT);
                    const subFx = activeText.kind === 'subtitulo' ? subtitleEffectOffsets(activeText, playhead, REF_HEIGHT) : { dy: 0, scale: 1, alpha: 1 };
                    let alpha = 1;
                    if (activeText.fadeIn > 0 && localInWindow < activeText.fadeIn) alpha = Math.max(localInWindow / activeText.fadeIn, 0);
                    if (activeText.fadeOut > 0 && localInWindow > windowLen - activeText.fadeOut) alpha = Math.max((windowLen - localInWindow) / activeText.fadeOut, 0);
                    alpha *= an.alphaMul * subFx.alpha;
                    const styleMode: SubtitleStyle = activeText.subStyle || 'static';
                    const displayStaticText = (() => {
                      if ((activeText.animIn === 'typewriter' || activeText.subtitleEffect === 'typewriter') && styleMode === 'static') {
                        const inDur = Math.max(0.1, activeText.subtitleEffect === 'typewriter' ? (activeText.subtitleEffectDur ?? 0.8) : (activeText.animInDur ?? 0.6));
                        const prog = clamp(localInWindow / inDur, 0, 1);
                        const count = Math.max(1, Math.ceil(prog * activeText.text.length));
                        return activeText.text.slice(0, count);
                      }
                      return activeText.text;
                    })();
                    const hiCol = activeText.highlightColor || '#facc15';
                    const shadowCss = buildTextShadowCss(activeText);
                    const words = styleMode !== 'static' ? getEffectiveWords(activeText) : [];
                    const activeWordIdx = words.findIndex((w) => playhead >= w.start && playhead <= w.end);
                    return (
                      <div key={activeText.id} onPointerDown={(e) => startOverlayPosDrag(e, 'text', activeText.id)} onPointerMove={moveOverlayPosDrag} onPointerUp={endOverlayPosDrag}
                        className="pointer-events-auto absolute cursor-move touch-none select-none"
                        style={{ left: activeText.x, top: activeText.y, transform: `translate(-50%, -50%) translate(${an.dx}px, ${an.dy + subFx.dy}px) scale(${an.f * subFx.scale})`, opacity: alpha, zIndex: paintKeyOf(activeText.laneId, activeText.kind === 'subtitulo' ? 'subtitle' : 'text', ati) }}
                        title="Arrastrá para mover el texto">
                        {styleMode === 'static' || words.length === 0 ? (
                          <p className="whitespace-nowrap" style={{ fontSize: activeText.size, fontWeight: activeText.bold ? 700 : 400, fontFamily: FONT_STACKS[activeText.font], color: activeText.color, textShadow: shadowCss }}>
                            {displayStaticText}
                          </p>
                        ) : styleMode === 'single-word' ? (
                          <p className="whitespace-nowrap transition-transform duration-75" style={{ fontSize: Math.round(activeText.size * 1.28), fontWeight: 900, fontFamily: FONT_STACKS[activeText.font], color: hiCol, textShadow: shadowCss }}>
                            {(words[activeWordIdx >= 0 ? activeWordIdx : 0]?.word || '')}
                          </p>
                        ) : (
                          <p className="flex items-center justify-center gap-[0.28em] whitespace-nowrap" style={{ fontSize: activeText.size, fontWeight: activeText.bold ? 700 : 400, fontFamily: FONT_STACKS[activeText.font] }}>
                            {words.map((w, wi) => {
                              const isAct = wi === activeWordIdx;
                              if (styleMode === 'karaoke-box') {
                                return (
                                  <span key={wi} style={{
                                    color: isAct ? '#0f1419' : activeText.color,
                                    backgroundColor: isAct ? hiCol : 'transparent',
                                    padding: isAct ? '0.04em 0.22em' : '0',
                                    borderRadius: '0.2em',
                                    textShadow: isAct ? 'none' : shadowCss,
                                    transform: isAct ? 'scale(1.08)' : 'scale(1)',
                                    display: 'inline-block',
                                    transition: 'all 75ms ease-out',
                                  }}>
                                    {w.word}
                                  </span>
                                );
                              }
                              return (
                                <span key={wi} style={{
                                  color: isAct ? hiCol : activeText.color,
                                  textShadow: shadowCss,
                                  transform: isAct ? 'scale(1.12)' : 'scale(1)',
                                  display: 'inline-block',
                                  transition: 'all 75ms ease-out',
                                }}>
                                  {w.word}
                                </span>
                              );
                            })}
                          </p>
                        )}
                      </div>
                    );
                  })}
{videoOverlays.map((vo, vi) => {
const inWin = playhead >= vo.start && playhead <= vo.end;
const wl = vo.end - vo.start; const liw = playhead - vo.start;
const an = animOffsets(vo, playhead, REF_WIDTH, REF_HEIGHT);
let voAlpha = 1;
if (vo.fadeIn > 0 && liw < vo.fadeIn) voAlpha = Math.max(liw / vo.fadeIn, 0);
if (vo.fadeOut > 0 && liw > wl - vo.fadeOut) voAlpha = Math.max((wl - liw) / vo.fadeOut, 0);
voAlpha *= an.alphaMul;
const voClip = vo.shape === 'circle' ? 'circle(closest-side at 50% 50%)' : vo.shape === 'round' ? 'inset(0 round 10%)' : undefined;
return (
<div key={vo.id} onPointerDown={(e) => startOverlayPosDrag(e, 'video', vo.id)} onPointerMove={moveOverlayPosDrag} onPointerUp={endOverlayPosDrag} onPointerCancel={endOverlayPosDrag}
className="pointer-events-auto absolute cursor-move touch-none select-none"
style={{ left: vo.x, top: vo.y, width: (vo.size / 100) * REF_WIDTH, transform: `translate(-50%, -50%) translate(${an.dx}px, ${an.dy}px) scale(${an.f}) rotate(${vo.rotate}deg)`, opacity: voAlpha, display: inWin && !isLaneMuted(vo.laneId) && vo.url ? 'block' : 'none', clipPath: voClip, zIndex: paintKeyOf(vo.laneId, 'video', vi) }}
title="Arrastrá para mover la superposición">
<video ref={(el) => { if (el) voElementsRef.current.set(vo.id, el); else voElementsRef.current.delete(vo.id); }}
src={vo.url || undefined} playsInline muted={vo.muted} preload="auto" className={cx('pointer-events-none h-auto w-full', vo.chroma && 'hidden')} />
{vo.chroma && <ChromaVideoCanvas vo={vo} videoEl={voElementsRef.current.get(vo.id) || null} active={inWin && !isLaneMuted(vo.laneId)} />}
</div>
);
})}

                </div>
              </div>
            )}
          </div>
          {activeUsesProxy && !pastVideoEnd && (
            <div className="pointer-events-none absolute left-2 top-2 z-10 rounded-md bg-black/60 px-2 py-0.5 text-[10px] font-bold text-green-300 backdrop-blur-sm">⚡ PROXY 480p</div>
          )}
          {previewRenderStatus.rendering && (
            <div className="absolute bottom-2 left-1/2 z-20 w-[min(92%,26rem)] -translate-x-1/2 rounded-xl border border-violet-400/40 bg-slate-950/90 px-3 py-2 shadow-2xl shadow-violet-500/20 backdrop-blur">
              <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-violet-200">
                <span className="truncate">{previewPreparing ? '⚙️ Preparando transiciones…' : `✨ Renderizando transiciones ${Math.min(doneRef.current + 1, Math.max(totalNow, 1))}/${Math.max(totalNow, 1)}`}</span>
                <span className="shrink-0 font-mono text-violet-300">{previewPreparing ? '—' : `${previewPercent}%`}</span>
                <button onClick={cancelPreviewRenders} className="shrink-0 rounded-md px-1.5 py-0.5 text-slate-400 transition-colors hover:bg-slate-800 hover:text-red-300" title="Cancelar render">✕</button>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                                <div className={`h-full rounded-full bg-gradient-to-r from-violet-400 to-cyan-400 transition-all duration-200 ${previewPreparing ? 'w-1/3 animate-pulse' : ''}`} style={previewPreparing ? undefined : { width: `${previewPercent}%` }} />
              </div>
              <p className="mt-1 text-[10px] text-slate-400">Hasta que cada transición esté lista, el preview muestra cortes limpios.</p>
            </div>
          )}
          {clips.length === 0 && imageOverlays.length === 0 && audioTracks.length === 0 && videoOverlays.length === 0 && (
            <button onClick={() => fileInputRef.current?.click()} className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-slate-500 transition-colors hover:text-cyan-300">
              <p className="text-lg font-semibold">{t('studio.empty.dropTitle')}</p>
              <p className="text-sm">{t('studio.empty.dropHint')}</p>
</button>
)}
{fsMode === 'none' ? (
<button onClick={enterFullscreenPreview} className="absolute bottom-2 right-2 z-20 rounded-lg border border-slate-700 bg-slate-950/80 p-1.5 text-slate-300 backdrop-blur transition-colors hover:border-cyan-400 hover:text-cyan-300" title="Ver preview en pantalla completa">
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true"><path d="M8 3H5a2 2 0 0 0-2 2v3" /><path d="M16 3h3a2 2 0 0 1 2 2v3" /><path d="M8 21H5a2 2 0 0 1-2-2v-3" /><path d="M16 21h3a2 2 0 0 0 2-2v-3" /></svg>
</button>
) : (
<>
<button onClick={exitFullscreenPreview} className="absolute right-3 top-3 z-30 rounded-lg border border-slate-700 bg-slate-950/80 p-2 text-slate-300 backdrop-blur transition-colors hover:border-red-400 hover:text-red-300" title="Salir de pantalla completa (Esc)">
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
</button>
<div className="absolute inset-x-0 bottom-0 z-30 flex items-center gap-2 bg-gradient-to-t from-black/90 via-black/60 to-transparent px-3 pb-3 pt-8">
<button onClick={togglePlay} className="rounded-lg border border-slate-700 bg-slate-950/80 p-2 text-cyan-200 backdrop-blur transition-colors hover:border-cyan-400" title={playing ? t('studio.transport.pause') : t('studio.transport.play')}>
{playing ? <IconPause className="h-5 w-5" /> : <IconPlay className="h-5 w-5" />}
</button>
<button onClick={() => seek(Math.max(0, playhead - 5))} className="rounded-lg border border-slate-700 bg-slate-950/80 px-2 py-2 text-[11px] font-bold text-slate-300 backdrop-blur transition-colors hover:border-cyan-400 hover:text-cyan-300" title="Retroceder 5 segundos">-5s</button>
<button onClick={() => seek(Math.min(projectDuration, playhead + 5))} className="rounded-lg border border-slate-700 bg-slate-950/80 px-2 py-2 text-[11px] font-bold text-slate-300 backdrop-blur transition-colors hover:border-cyan-400 hover:text-cyan-300" title="Adelantar 5 segundos">+5s</button>
<span className="shrink-0 font-mono text-[11px] tabular-nums text-cyan-300">{formatTime(playhead)} / {formatTime(projectDuration)}</span>
<input type="range" min={0} max={Math.max(projectDuration, 0.1)} step={0.1} value={playhead} onChange={(e) => seek(Number(e.target.value))} className="w-full accent-cyan-400" />
</div>
</>
)}
</div>

{/* ===== BARRA DE TRANSPORTE ===== */}
      <div className="flex shrink-0 flex-wrap items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/60 px-2 py-1.5 lg:order-4 lg:col-span-3 lg:gap-2 lg:px-3 lg:py-2">
        {/* Cluster móvil: tiempo + play gigante + saltos */}
                                <div className="flex w-full items-center gap-1.5 lg:hidden">
          <button onClick={togglePlay} disabled={projectDuration === 0} className="relative z-10 -my-4 h-14 w-14 shrink-0 transition-transform active:scale-95 disabled:opacity-40" title={playing ? t('studio.transport.pause') : t('studio.transport.play')}>
            {playing ? <IconPauseCorel className="h-full w-full drop-shadow-[0_6px_16px_rgba(131,58,236,0.45)]" /> : <IconPlayCorel className="h-full w-full drop-shadow-[0_6px_16px_rgba(131,58,236,0.45)]" />}
          </button>
          <button onClick={() => seek(0)} disabled={projectDuration === 0} className="flex shrink-0 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 p-1.5 text-slate-200 disabled:opacity-40" title={t('studio.transport.start')}><IconSkipBack className="h-3.5 w-3.5" /></button>
          <button onClick={() => seek(projectDuration)} disabled={projectDuration === 0} className="flex shrink-0 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 p-1.5 text-slate-200 disabled:opacity-40" title={t('studio.transport.end')}><IconSkipForward className="h-3.5 w-3.5" /></button>
          <div className="min-w-0 flex-1 truncate whitespace-nowrap rounded-lg bg-slate-800 px-2 py-1.5 text-center font-mono text-[11px] tabular-nums text-cyan-300"><span ref={tcMobileRef}>00:00.0</span> <span className="text-slate-500">/ {formatTime(projectDuration)}</span></div>
          <button onClick={toggleProxies}
            className={`flex shrink-0 items-center gap-1 rounded-lg border px-2 py-1.5 text-[10px] font-bold transition-colors ${proxiesOn ? 'border-violet-400/60 bg-violet-500/15 text-violet-200' : 'border-slate-700 bg-slate-900 text-slate-400'}`}
            title={proxiesOn ? t('studio.transport.proxiesOn') : t('studio.transport.proxiesOff')}>
            <Icon480p className="h-4 w-3.5 shrink-0" />
            <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${proxiesOn ? 'bg-green-400' : 'bg-slate-500'}`} />
            <span className="hidden min-[400px]:inline">{t('studio.transport.proxies')}</span>
          </button>
        </div>
                        <button onClick={() => seek(0)} disabled={projectDuration === 0} className="hidden items-center justify-center rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-slate-200 transition-colors hover:border-cyan-400 hover:text-cyan-400 disabled:opacity-40 lg:flex" title={t('studio.transport.start')}><IconSkipBack className="h-4 w-4" /></button>
        <button onClick={togglePlay} disabled={projectDuration === 0} className="relative z-10 -my-5 hidden h-16 w-16 shrink-0 items-center justify-center transition-transform hover:scale-[1.04] active:scale-95 disabled:opacity-40 lg:flex" title={playing ? t('studio.transport.pause') : t('studio.transport.play')}>
{playing ? <IconPauseCorel className="h-full w-full drop-shadow-[0_6px_16px_rgba(131,58,236,0.45)]" /> : <IconPlayCorel className="h-full w-full drop-shadow-[0_6px_16px_rgba(131,58,236,0.45)]" />}
</button>
                <div className="hidden rounded-lg bg-slate-800 px-3 py-2 font-mono text-sm text-cyan-300 lg:block"><span ref={tcDesktopRef}>00:00.0</span> <span className="text-slate-500">/ {formatTime(projectDuration)}</span></div>
        <div className="mx-1 hidden h-6 w-px bg-slate-700 lg:block" />
        <div className="hidden items-center gap-0.5 rounded-lg border border-slate-700 bg-slate-900/50 p-1 lg:flex">
          {(Object.keys(RATIO_PRESETS) as AspectRatio[]).map((r) => (
            <button key={r} onClick={() => setExportSettings((s) => ({ ...s, ratio: r }))} disabled={exporting}
              className={`rounded px-2 py-1 text-xs font-bold transition ${exportSettings.ratio === r ? 'bg-gradient-to-r from-cyan-500 to-violet-500 text-black shadow-sm shadow-cyan-500/30' : 'text-slate-300 hover:bg-slate-800'} disabled:opacity-50`}
              title={t('studio.transport.ratio') + ' ' + r}>{r}</button>
          ))}
        </div>
        <div className="hidden items-center gap-0.5 rounded-lg border border-slate-700 bg-slate-900/50 p-1 lg:flex">
                    <button onClick={() => setExportSettings((s) => ({ ...s, fit: 'adaptar' }))} disabled={exporting}
            className={`flex items-center gap-1 rounded px-2.5 py-1 text-xs font-bold transition ${exportSettings.fit === 'adaptar' ? 'bg-gradient-to-r from-cyan-500 to-violet-500 text-black shadow-sm shadow-cyan-500/30' : 'text-slate-300 hover:bg-slate-800'} disabled:opacity-50`}
            title={t('studio.transport.fitTip')}><IconFit className="h-3.5 w-3.5" /> {t('studio.transport.fit')}</button>
          <button onClick={() => { setExportSettings((s) => ({ ...s, fit: 'recortar' })); showToast('✂️ Modo Recortar: arrastrá el video en el preview para reencuadrar', 'info'); }} disabled={exporting}
            className={`flex items-center gap-1 rounded px-2.5 py-1 text-xs font-bold transition ${exportSettings.fit === 'recortar' ? 'bg-gradient-to-r from-cyan-500 to-violet-500 text-black shadow-sm shadow-cyan-500/30' : 'text-slate-300 hover:bg-slate-800'} disabled:opacity-50`}
            title={t('studio.transport.cropTip')}><IconCrop className="h-3.5 w-3.5" /> {t('studio.transport.crop')}</button>
        </div>
        <div className="mx-1 hidden h-6 w-px bg-slate-700 lg:block" />
                <button onClick={undo} disabled={historyPast.current.length === 0} className="hidden items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-200 transition-colors hover:border-cyan-400 hover:text-cyan-400 disabled:opacity-40 lg:flex" title="Deshacer (Ctrl+Z)"><IconUndo className="h-4 w-4" /> {t('studio.actions.undo')}</button>
        <button onClick={redo} disabled={historyFuture.current.length === 0} className="hidden items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-200 transition-colors hover:border-cyan-400 hover:text-cyan-400 disabled:opacity-40 lg:flex" title="Rehacer (Ctrl+Shift+Z)"><IconRedo className="h-4 w-4" /> {t('studio.actions.redo')}</button>
        <button onClick={splitAtPlayhead} disabled={!selectedClip && !selectedImage && !selectedText && !selectedAudio} className="hidden items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-200 transition-colors hover:border-cyan-400 hover:text-cyan-400 disabled:opacity-40 lg:flex"><IconScissors className="h-4 w-4" /> {t('studio.actions.split')}</button>
        <button onClick={deleteSelected} disabled={!selectedClip && !selectedImage && !selectedText && !selectedAudio} className="hidden items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-200 transition-colors hover:border-red-400 hover:text-red-400 disabled:opacity-40 lg:flex"><IconTrash className="h-4 w-4" /> {t('studio.actions.delete')}</button>
       <div className="hidden flex-1 lg:block" />
        <button onClick={togglePreviewTransitions} disabled={clips.length < 2}
          className={`hidden items-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold transition-colors lg:flex ${previewTransitions ? (previewRenderStatus.rendering ? 'border-amber-400 bg-amber-500/20 text-amber-200' : 'border-green-400 bg-green-500/20 text-green-200') : 'border-slate-700 bg-slate-900 text-slate-200 hover:border-violet-400 hover:text-violet-300'} disabled:opacity-40`}
          title="Previsualizar las transiciones con render real del solape. Se desactiva solo si editás la pista de video.">
          <span className={`inline-block h-2.5 w-2.5 rounded-full ${previewTransitions ? (previewRenderStatus.rendering ? 'animate-pulse bg-amber-400' : 'bg-green-400') : 'bg-red-500'}`} />
                              {previewTransitions && previewRenderStatus.rendering ? <><IconSparkles className="h-4 w-4 animate-pulse" /> Render {previewPercent}%</> : <><IconSparkles className="h-4 w-4" /> {t('studio.transport.previewTrans')}</>}
        </button>
      </div>

               <div className={cx('flex flex-col gap-2 lg:min-h-0 lg:flex-1 lg:gap-4 lg:order-3', propsOpen ? 'min-h-0 flex-1 [@media(orientation:landscape)_and_(max-width:1023px)]:flex-none' : 'shrink-0 lg:shrink')}>
          
          <div className="hidden shrink-0 grid-cols-4 gap-2 lg:grid">
         <button onClick={openExportModal} disabled={projectDuration === 0 || exporting}
           className="flex flex-col items-center justify-center gap-1.5 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 px-3 py-3 text-[13px] font-black text-black shadow-lg shadow-emerald-950/40 transition-transform hover:scale-[1.03] active:scale-[0.98] disabled:opacity-40 disabled:hover:scale-100"
           title={t('studio.actions.export')}>
           <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
             <path d="M12 3v12" /><path d="m7 10 5 5 5-5" /><path d="M5 21h14" />
           </svg>
           <span className="w-full truncate text-center">{exporting ? t('studio.actions.exporting', { n: exportProgress?.percent ?? 0 }) : t('studio.actions.export')}</span>
         </button>
         <button onClick={newProject} disabled={exporting}
           className="flex flex-col items-center justify-center gap-1.5 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 px-3 py-3 text-[13px] font-black text-white shadow-lg shadow-indigo-950/40 transition-transform hover:scale-[1.03] active:scale-[0.98] disabled:opacity-40 disabled:hover:scale-100"
           title={t('studio.modal.newProject')}>
           <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" className="h-5 w-5" aria-hidden="true">
             <path d="M12 5v14M5 12h14" />
           </svg>
           <span className="w-full truncate text-center">{t('studio.actions.new')}</span>
         </button>
         <button onClick={saveCpediaFile} disabled={exporting}
           className="flex flex-col items-center justify-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-900 px-3 py-3 text-[13px] font-bold text-slate-100 transition hover:border-cyan-400/60 hover:bg-slate-800/70 hover:text-cyan-200 disabled:opacity-40"
           title={PJ.saveTip}>
           <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
             <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" /><path d="M17 21v-8H7v8" /><path d="M7 3v5h8" />
           </svg>
           <span className="w-full truncate text-center">{PJ.save}</span>
         </button>
         <button onClick={() => cpediaInputRef.current?.click()} disabled={exporting}
           className="flex flex-col items-center justify-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-900 px-3 py-3 text-[13px] font-bold text-slate-100 transition hover:border-violet-400/60 hover:bg-slate-800/70 hover:text-violet-200 disabled:opacity-40"
           title={PJ.openTip}>
           <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
             <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />
           </svg>
           <span className="w-full truncate text-center">{PJ.open}</span>
         </button>
       </div>
       <aside className={cx('flex flex-col overflow-hidden rounded-xl border border-slate-800 bg-slate-900/50 lg:min-h-0 lg:flex-1 [@media(orientation:landscape)_and_(max-width:1023px)]:hidden', propsOpen ? 'min-h-0 flex-1' : 'shrink-0 lg:shrink')}>
<div className="flex shrink-0 items-center gap-1 border-b border-slate-800 p-1.5 lg:hidden">
{propsTabs.map((tab) => (
<button key={tab.id} onClick={() => { if (propsTab === tab.id && propsOpen) { setPropsOpen(false); } else { setPropsTab(tab.id); setPropsOpen(true); } }}
className={cx('flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-lg py-1.5 transition-colors', propsTab === tab.id && propsOpen ? 'bg-cyan-500/15 text-cyan-300' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200')} title={tab.label}>
{tab.icon}<span className="w-full truncate text-center text-[8px] font-semibold leading-none">{tab.label}</span>
</button>
))}
</div>
<div className={cx('min-h-0 flex-1 lg:flex', propsOpen ? 'flex' : 'hidden')}>
<div className="hidden w-[86px] shrink-0 flex-col gap-1 overflow-y-auto border-r border-slate-800 bg-slate-950/40 p-1.5 lg:flex lg:w-[clamp(72px,7vw,104px)] lg:gap-[clamp(2px,0.6vh,6px)] lg:p-[clamp(4px,1vh,8px)]">
{propsTabs.map((tab) => (
<button key={tab.id} onClick={() => setPropsTab(tab.id)}
className={cx('flex min-h-0 flex-1 flex-col items-center justify-center gap-[clamp(2px,0.6vh,6px)] rounded-lg border py-1 transition-colors', propsTab === tab.id ? 'border-cyan-400/60 bg-cyan-500/10 text-cyan-300' : 'border-transparent text-slate-400 hover:bg-slate-800/60 hover:text-slate-200')} title={tab.label}>
{tab.icon}<span className="w-full truncate px-1 text-center text-[clamp(7px,1.1vh,10px)] font-semibold leading-none">{tab.label}</span>
</button>
))}
</div>
<div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
<div>
<h2 className="text-sm font-black text-white">{propsTabTitle}</h2>
<p className="mt-0.5 text-[11px] leading-relaxed text-slate-400">{propsTabDesc}</p>
</div>
{propsTab === 'inspector' && selectedClip && (<>
<p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Clip: <span className="normal-case text-cyan-300">{selectedClip.name}</span></p>
<div className="grid grid-cols-2 gap-2">
<button onClick={() => updateClip(selectedClip.id, { rotate: ((selectedClip.rotate + 90) % 360) as Clip['rotate'] })} className="rounded-lg border border-slate-700 bg-slate-900 py-2 text-sm font-semibold text-slate-200 transition-colors hover:border-cyan-400 hover:text-cyan-400">⟲ Rotar ({selectedClip.rotate}°)</button>
<select value={selectedClip.speed} onChange={(e) => updateClip(selectedClip.id, { speed: Number(e.target.value) })} className="rounded-lg bg-slate-800 px-2 py-2 text-sm text-slate-200 outline-none focus:ring-2 focus:ring-cyan-400">
{[0.5, 0.75, 1, 1.25, 1.5, 2].map((s) => (<option key={s} value={s}>Velocidad {s}x</option>))}
</select>
</div>
{isCover && (
<div className="space-y-2 rounded-lg border border-cyan-500/30 bg-cyan-500/10 p-2">
<p className="text-[11px] font-semibold text-cyan-200">{t('studio.inspector.framing')}</p>
<label className="block select-none text-xs text-slate-400">Horizontal: {Math.round(selectedClip.cropX * 100)}%<input type="range" min={0} max={1} step={0.01} value={selectedClip.cropX} onChange={(e) => updateClip(selectedClip.id, { cropX: Number(e.target.value) })} className="mt-1 w-full accent-cyan-400" /></label>
<label className="block select-none text-xs text-slate-400">Vertical: {Math.round(selectedClip.cropY * 100)}%<input type="range" min={0} max={1} step={0.01} value={selectedClip.cropY} onChange={(e) => updateClip(selectedClip.id, { cropY: Number(e.target.value) })} className="mt-1 w-full accent-cyan-400" /></label>
<button onClick={() => updateClip(selectedClip.id, { cropX: 0.5, cropY: 0.5 })} className="w-full rounded-lg border border-slate-700 bg-slate-900 py-1.5 text-xs font-semibold text-slate-300 transition-colors hover:border-cyan-400 hover:text-cyan-400">{t('studio.inspector.center')}</button>
</div>
)}
{selectedClip.hasAudio !== false && (
              <div className="space-y-1.5 border-t border-slate-800 pt-3">
                <p className="text-[10px] font-black uppercase tracking-wider text-green-300">{t('studio.rail.audio')}</p>
                <button
                  onClick={() => cycleClipAudio(selectedClip)}
                  disabled={!selectedClip.hasAudio && clipAudioMode(selectedClip) === 'integrated'}
                  className={cx(
                    'w-full rounded-lg py-2 text-sm font-semibold transition-colors disabled:opacity-40',
                    clipAudioMode(selectedClip) === 'linked'
                      ? 'border border-green-400/40 bg-green-500/15 text-green-300 hover:bg-green-500/25'
                      : clipAudioMode(selectedClip) === 'released'
                      ? 'border border-amber-400/40 bg-amber-500/20 text-amber-300 hover:bg-amber-500/30'
                      : 'border border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700'
                  )}
                  title="Cambiar dónde vive el audio de este clip"
                >
                  {clipAudioMode(selectedClip) === 'linked'
                    ? '🔗 Audio vinculado a la pista · liberar'
                    : clipAudioMode(selectedClip) === 'released'
                    ? '🔓 Audio liberado · re-vincular'
                    : clipAudioMode(selectedClip) === 'muted'
                    ? '🔇 Clip muteado · devolver audio al video'
                    : '🎵 Audio en el video · enviar a la pista'}
                </button>
              </div>
            )}
            <p className="text-[11px] leading-relaxed text-slate-500">En timeline: {effLen(selectedClip).toFixed(1)}s{selectedClip.speed !== 1 ? ' · ' + selectedClip.speed + 'x' : ''}</p>
</>)}
{propsTab === 'inspector' && selectedText && (<>
<p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{selectedText.kind === 'subtitulo' ? 'Subtítulo' : t('studio.pasteText')}</p>
<input type="text" value={selectedText.text} onChange={(e) => updateTextOverlay(selectedText.id, { text: e.target.value })} className="w-full rounded-lg bg-slate-800 px-3 py-2 text-sm text-white outline-none focus:ring-2 focus:ring-fuchsia-400" />
<select value={selectedText.font} onChange={(e) => updateTextOverlay(selectedText.id, { font: e.target.value })} className="w-full rounded-lg bg-slate-800 px-2 py-2 text-sm text-slate-200 outline-none focus:ring-2 focus:ring-fuchsia-400">
<optgroup label="Cinematográficas">
<option value="bebasneue">Bebas Neue</option>
<option value="anton">Anton</option>
<option value="oswald">Oswald</option>
<option value="barlowcondensed">Barlow Condensed</option>
<option value="archivoblack">Archivo Black</option>
<option value="leaguespartan">League Spartan</option>
</optgroup>
<optgroup label="Elegantes / Épicas">
<option value="cinzel">Cinzel</option>
<option value="cormorantgaramond">Cormorant Garamond</option>
<option value="playfairdisplay">Playfair Display</option>
<option value="bodonimoda">Bodoni Moda</option>
<option value="dmserifdisplay">DM Serif Display</option>
<option value="marcellus">Marcellus</option>
</optgroup>
<optgroup label="Modernas / Tech">
<option value="spacegrotesk">Space Grotesk</option>
<option value="sora">Sora</option>
<option value="unbounded">Unbounded</option>
<option value="rajdhani">Rajdhani</option>
<option value="exo2">Exo 2</option>
<option value="manrope">Manrope</option>
</optgroup>
<optgroup label="Caligráficas">
<option value="allura">Allura</option>
<option value="greatvibes">Great Vibes</option>
<option value="caveat">Caveat</option>
<option value="dancingscript">Dancing Script</option>
<option value="satisfy">Satisfy</option>
</optgroup>
<optgroup label="Vintage / Editorial">
<option value="specialelite">Special Elite</option>
<option value="ibmplexmono">IBM Plex Mono</option>
<option value="spacemono">Space Mono</option>
<option value="abrilfatface">Abril Fatface</option>
<option value="alfaslabone">Alfa Slab One</option>
</optgroup>
<optgroup label="Generales">
<option value="inter">Inter</option>
<option value="montserrat">Montserrat</option>
<option value="poppins">Poppins</option>
<option value="roboto">Roboto</option>
<option value="lato">Lato</option>
<option value="raleway">Raleway</option>
<option value="nunito">Nunito</option>
<option value="merriweather">Merriweather</option>
<option value="sourcecodepro">Source Code Pro</option>
<option value="librebaskerville">Libre Baskerville</option>
<option value="barlow">Barlow</option>
<option value="outfit">Outfit</option>
</optgroup>
</select>
<div className="grid grid-cols-2 gap-2">
<button onClick={() => updateTextOverlay(selectedText.id, { bold: !selectedText.bold })} className={cx('rounded-lg py-2 text-sm font-bold transition-colors', selectedText.bold ? 'bg-fuchsia-500 text-black' : 'bg-slate-800 text-slate-300 hover:bg-slate-700')}>B</button>
<label className="flex items-center rounded-lg border border-slate-700 bg-slate-900 px-2 text-[10px] font-semibold text-slate-300">Tamaño<input type="range" min={16} max={400} step={2} value={selectedText.size} onChange={(e) => updateTextOverlay(selectedText.id, { size: Number(e.target.value) })} className="ml-2 w-full accent-fuchsia-400" /></label>
</div>
<p className="text-[11px] leading-relaxed text-slate-500">De {selectedText.start.toFixed(1)}s a {selectedText.end.toFixed(1)}s</p>
</>)}
{propsTab === 'inspector' && selectedImage && (<>
<p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Imagen: <span className="normal-case text-pink-300">{selectedImage.name}</span></p>
<label className="block select-none text-xs text-slate-400">Tamaño: {selectedImage.size}%<input type="range" min={5} max={150} step={1} value={selectedImage.size} onChange={(e) => updateImageOverlay(selectedImage.id, { size: Number(e.target.value) })} className="mt-1 w-full accent-pink-400" /></label>
<button onClick={() => updateImageOverlay(selectedImage.id, { rotate: ((selectedImage.rotate + 90) % 360) as ImageOverlay['rotate'] })} className="w-full rounded-lg border border-slate-700 bg-slate-900 py-2 text-sm font-semibold text-slate-200 transition-colors hover:border-pink-400 hover:text-pink-400">⟲ Rotar imagen ({selectedImage.rotate}°)</button>
<p className="text-[11px] leading-relaxed text-slate-500">De {selectedImage.start.toFixed(1)}s a {selectedImage.end.toFixed(1)}s</p>
</>)}
{propsTab === 'inspector' && selectedVo && (<>
<p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Superposición: <span className="normal-case text-amber-300">{selectedVo.name}</span></p>
<label className="block select-none text-xs text-slate-400">Tamaño: {selectedVo.size}%<input type="range" min={5} max={150} step={1} value={selectedVo.size} onChange={(e) => updateVideoOverlay(selectedVo.id, { size: Number(e.target.value) })} className="mt-1 w-full accent-amber-400" /></label>
<button onClick={() => updateVideoOverlay(selectedVo.id, { rotate: ((selectedVo.rotate + 90) % 360) as VideoOverlay['rotate'] })} className="w-full rounded-lg border border-slate-700 bg-slate-900 py-2 text-sm font-semibold text-slate-200 transition-colors hover:border-amber-400 hover:text-amber-400">⟲ Rotar capa ({selectedVo.rotate}°)</button>
<button
              onClick={() => updateVideoOverlay(selectedVo.id, { muted: !selectedVo.muted })}
              disabled={selectedVo.hasAudio === false}
              className={cx(
                'w-full rounded-lg py-2 text-sm font-semibold transition-colors disabled:opacity-40',
                selectedVo.muted
                  ? 'border border-red-400/40 bg-red-500/20 text-red-300'
                  : 'border border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700'
              )}
            >
              {selectedVo.muted ? t('studio.tools.noAudio') : t('studio.tools.withAudio')}
            </button>
            <p className="text-[11px] leading-relaxed text-slate-500">De {selectedVo.start.toFixed(1)}s a {selectedVo.end.toFixed(1)}s · empieza en {selectedVo.offset.toFixed(1)}s del archivo</p>
</>)}
{propsTab === 'inspector' && selectedAudio && (<>
<p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Audio: <span className="normal-case text-green-300">{selectedAudio.name}</span></p>
{selectedAudio.sourceVideoId && (
<div className="space-y-1">
<p className="text-[11px] text-slate-500">{selectedAudio.released ? t('studio.inspector.released') : t('studio.inspector.linked')}</p>
<button onClick={() => toggleRelease(selectedAudio.id)} className="w-full rounded-lg border border-slate-700 bg-slate-900 py-1.5 text-xs font-semibold text-slate-300 transition-colors hover:border-green-400 hover:text-green-300">{selectedAudio.released ? '🔗 Re-vincular al video' : '🔓 Liberar audio'}</button>
</div>
)}
<label className="block select-none text-xs text-slate-400">Volumen: {Math.round(selectedAudio.volume * 100)}%<input type="range" min={0} max={1} step={0.01} value={selectedAudio.volume} onChange={(e) => updateAudioTrack(selectedAudio.id, { volume: Number(e.target.value) })} className="mt-1 w-full accent-green-400" /></label>
<button onClick={() => updateAudioTrack(selectedAudio.id, { muted: !selectedAudio.muted })} className={cx('w-full rounded-lg py-2 text-sm font-semibold transition-colors', selectedAudio.muted ? 'bg-red-500/20 text-red-300 border border-red-400/40' : 'bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-700')}>{selectedAudio.muted ? '🔇 Desmutear' : '🔊 Mutear'}</button>
<p className="text-[11px] leading-relaxed text-slate-500">De {selectedAudio.start.toFixed(1)}s a {(selectedAudio.start + selectedAudio.duration).toFixed(1)}s</p>
</>)}
{propsTab === 'estilo' && selectedClip && (<>
<label className="block select-none text-xs text-slate-400">{t('studio.style.colorFilter')}
<select value={selectedClip.filter || 'none'} onChange={(e) => updateClip(selectedClip.id, { filter: e.target.value as FilterType })} className="mt-1 w-full rounded-lg bg-slate-800 px-2 py-2 text-sm text-slate-200 outline-none focus:ring-2 focus:ring-cyan-400">
{FILTERS.map((f) => (<option key={f.id} value={f.id}>{t('studio.filters.' + f.id)}</option>))}
</select>
</label>
<p className="text-[11px] leading-relaxed text-slate-500">{t('studio.filters.' + (selectedClip.filter || 'none'))}</p>
<p className="pt-1 text-[10px] font-black uppercase tracking-wider text-cyan-300">{t('studio.style.manual')}</p>
<label className="block select-none text-xs text-slate-400">☀️ Brillo: {Math.round((effSpec(selectedClip).b ?? 1) * 100)}%<input type="range" min={0.5} max={1.5} step={0.05} value={effSpec(selectedClip).b ?? 1} onChange={(e) => updateClip(selectedClip.id, { adjust: { ...(selectedClip.adjust || {}), b: Number(e.target.value) } })} className="mt-1 w-full accent-cyan-400" /></label>
<label className="block select-none text-xs text-slate-400">🎚 Contraste: {Math.round((effSpec(selectedClip).c ?? 1) * 100)}%<input type="range" min={0.5} max={1.5} step={0.05} value={effSpec(selectedClip).c ?? 1} onChange={(e) => updateClip(selectedClip.id, { adjust: { ...(selectedClip.adjust || {}), c: Number(e.target.value) } })} className="mt-1 w-full accent-cyan-400" /></label>
<label className="block select-none text-xs text-slate-400">🎨 Saturación: {Math.round((effSpec(selectedClip).s ?? 1) * 100)}%<input type="range" min={0} max={2} step={0.05} value={effSpec(selectedClip).s ?? 1} onChange={(e) => updateClip(selectedClip.id, { adjust: { ...(selectedClip.adjust || {}), s: Number(e.target.value) } })} className="mt-1 w-full accent-cyan-400" /></label>
<label className="block select-none text-xs text-slate-400">🌈 Tono: {Math.round(effSpec(selectedClip).h ?? 0)}°<input type="range" min={-180} max={180} step={5} value={effSpec(selectedClip).h ?? 0} onChange={(e) => updateClip(selectedClip.id, { adjust: { ...(selectedClip.adjust || {}), h: Number(e.target.value) } })} className="mt-1 w-full accent-cyan-400" /></label>
<label className="block select-none text-xs text-slate-400">💧 Desenfoque: {(effSpec(selectedClip).blur ?? 0).toFixed(1)}px<input type="range" min={0} max={10} step={0.5} value={effSpec(selectedClip).blur ?? 0} onChange={(e) => updateClip(selectedClip.id, { adjust: { ...(selectedClip.adjust || {}), blur: Number(e.target.value) } })} className="mt-1 w-full accent-cyan-400" /></label>
<button onClick={() => updateClip(selectedClip.id, { adjust: {} })} className="w-full rounded-lg border border-slate-700 bg-slate-900 py-1.5 text-xs font-semibold text-slate-300 transition-colors hover:border-cyan-400 hover:text-cyan-400" title="Vuelve al preset elegido sin ajustes manuales">{t('studio.style.reset')}</button>
</>)}
{propsTab === 'estilo' && selectedText && (<>
<label className="block select-none text-xs text-slate-400">{t('studio.inspector.mainColor')}</label>
<input type="color" value={selectedText.color} onChange={(e) => updateTextOverlay(selectedText.id, { color: e.target.value })} className="h-9 w-full cursor-pointer rounded-lg border border-slate-700 bg-slate-800 p-1" />
<button onClick={() => updateTextOverlay(selectedText.id, { outline: !selectedText.outline })} className={cx('w-full rounded-lg py-2 text-xs font-semibold transition-colors', selectedText.outline ? 'border border-fuchsia-400/40 bg-fuchsia-500/20 text-fuchsia-200' : 'border border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700')}>{selectedText.outline ? t('studio.inspector.outlineOn') : t('studio.inspector.outlineOff')}</button>

{/* ===== SOMBRA PARALELA ESFUMADA ===== */}
<div className="space-y-2.5 border-t border-slate-800 pt-3">
  <div className="flex items-center justify-between gap-2">
    <p className="truncate text-[10px] font-black uppercase tracking-wider text-cyan-300">{t('studio.style.shadow')}</p>
    <button
      type="button"
      onClick={() =>
        updateTextOverlay(selectedText.id, {
          shadow: !selectedText.shadow,
          shadowColor: selectedText.shadowColor || '#000000',
          shadowOpacity: selectedText.shadowOpacity ?? 0.8,
          shadowX: selectedText.shadowX ?? 4,
          shadowY: selectedText.shadowY ?? 4,
        })
      }
      className={cx(
        'shrink-0 rounded-lg border px-2.5 py-1 text-[10px] font-bold transition',
        selectedText.shadow
          ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
          : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-slate-200'
      )}
    >
      {selectedText.shadow ? t('studio.style.shadowOn') : t('studio.style.shadowOff')}
    </button>
  </div>

  {selectedText.shadow && (
    <div className="space-y-2.5 rounded-lg border border-cyan-500/30 bg-cyan-500/5 p-2.5">
      <div>
        <div className="mb-1 flex items-center justify-between">
          <span className="text-[11px] font-semibold text-slate-300">{t('studio.style.shadowColor')}</span>
          <button
            type="button"
            onClick={() => updateTextOverlay(selectedText.id, { shadowX: 0, shadowY: 0 })}
            className="rounded border border-cyan-400/40 bg-cyan-500/15 px-2 py-0.5 text-[9px] font-bold text-cyan-200 transition hover:bg-cyan-500/25"
            title="Centra la sombra detrás del texto para crear un efecto de luz de neón (Glow)"
          >
            {t('studio.style.glow')}
          </button>
        </div>
        <div className="flex items-center gap-1.5">
          <input
            type="color"
            value={selectedText.shadowColor || '#000000'}
            onChange={(e) => updateTextOverlay(selectedText.id, { shadowColor: e.target.value })}
            className="h-8 w-14 cursor-pointer rounded-lg border border-slate-700 bg-slate-800 p-0.5"
          />
          {[
            { hex: '#000000', label: 'Negro' },
            { hex: '#22d3ee', label: 'Cian Neón' },
            { hex: '#f43f5e', label: 'Rosa Neón' },
            { hex: '#facc15', label: 'Dorado' },
            { hex: '#a855f7', label: 'Violeta' },
          ].map((preset) => (
            <button
              key={preset.hex}
              type="button"
              onClick={() => updateTextOverlay(selectedText.id, { shadowColor: preset.hex })}
              className="h-6 w-6 rounded-full border border-slate-600 transition-transform hover:scale-110"
              style={{ backgroundColor: preset.hex }}
              title={preset.label}
            />
          ))}
        </div>
      </div>

      <label className="block select-none text-xs text-slate-400">
        {t('studio.style.intensity')} <span className="font-mono text-cyan-300">{Math.round((selectedText.shadowOpacity ?? 0.8) * 100)}%</span>
        <input
          type="range"
          min={0.1}
          max={1}
          step={0.05}
          value={selectedText.shadowOpacity ?? 0.8}
          onChange={(e) => updateTextOverlay(selectedText.id, { shadowOpacity: Number(e.target.value) })}
          className="mt-1 w-full accent-cyan-400"
        />
      </label>

      <div className="grid grid-cols-2 gap-2">
        <label className="block select-none text-[11px] text-slate-400">
          {t('studio.style.posX')} <span className="font-mono text-cyan-300">{selectedText.shadowX ?? 4}px</span>
          <input
            type="range"
            min={-25}
            max={25}
            step={1}
            value={selectedText.shadowX ?? 4}
            onChange={(e) => updateTextOverlay(selectedText.id, { shadowX: Number(e.target.value) })}
            className="mt-1 w-full accent-cyan-400"
          />
        </label>
        <label className="block select-none text-[11px] text-slate-400">
          {t('studio.style.posY')} <span className="font-mono text-cyan-300">{selectedText.shadowY ?? 4}px</span>
          <input
            type="range"
            min={-25}
            max={25}
            step={1}
            value={selectedText.shadowY ?? 4}
            onChange={(e) => updateTextOverlay(selectedText.id, { shadowY: Number(e.target.value) })}
            className="mt-1 w-full accent-cyan-400"
          />
        </label>
      </div>
      <p className="text-[10px] leading-relaxed text-slate-500">{t('studio.style.shadowNote')}</p>
    </div>
  )}
</div>

<div className="space-y-2 border-t border-slate-800 pt-3">
  <p className="text-[10px] font-black uppercase tracking-wider text-fuchsia-300">{t('studio.style.karaoke')}</p>
  <div className="grid grid-cols-2 gap-1.5">
    {([
      { id: 'static', label: t('studio.style.mStatic') },
      { id: 'karaoke-color', label: t('studio.style.mColor') },
      { id: 'karaoke-box', label: t('studio.style.mBox') },
      { id: 'single-word', label: t('studio.style.mWord') },
    ] as { id: SubtitleStyle; label: string }[]).map((st) => {
      const cur = selectedText.subStyle || 'static';
      return (
        <button key={st.id} onClick={() => updateTextOverlay(selectedText.id, { subStyle: st.id, highlightColor: selectedText.highlightColor || '#facc15' })}
          className={cx('rounded-lg border px-1 py-1.5 text-[11px] font-bold transition', cur === st.id ? 'border-fuchsia-400 bg-fuchsia-500/20 text-fuchsia-200' : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-600')}>
          {st.label}
        </button>
      );
    })}
  </div>
  {(selectedText.subStyle && selectedText.subStyle !== 'static') && (
    <div>
      <label className="mb-1 block select-none text-xs text-slate-400">{t('studio.style.activeWord')}</label>
      <div className="flex items-center gap-1.5">
        <input type="color" value={selectedText.highlightColor || '#facc15'} onChange={(e) => updateTextOverlay(selectedText.id, { highlightColor: e.target.value })} className="h-8 w-14 cursor-pointer rounded-lg border border-slate-700 bg-slate-800 p-0.5" />
        {['#facc15', '#22d3ee', '#f43f5e', '#4ade80', '#a855f7'].map((preset) => (
          <button key={preset} type="button" onClick={() => updateTextOverlay(selectedText.id, { highlightColor: preset })}
            className="h-6 w-6 rounded-full border border-slate-600 transition-transform hover:scale-110" style={{ backgroundColor: preset }} title={preset} />
        ))}
      </div>
    </div>
  )}
  {selectedText.kind === 'subtitulo' && (
    <button onClick={() => applyStyleToAllSubtitles(selectedText)} className="w-full rounded-lg border border-fuchsia-400/40 bg-fuchsia-500/10 py-1.5 text-xs font-semibold text-fuchsia-200 transition-colors hover:bg-fuchsia-500/20">
      {t('studio.style.applyAll')}
    </button>
  )}
</div>
{selectedText.kind === 'subtitulo' && (
  <div className="rounded-xl border border-violet-400/30 bg-gradient-to-br from-violet-500/10 via-slate-900/70 to-cyan-500/5 p-3">
    <div className="flex items-center gap-2"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/[0.06] bg-[#060b16]"><img src={SUBTITLE_STUDIO_LOGO} alt="" aria-hidden="true" draggable={false} className="h-7 w-7 object-contain drop-shadow-[0_2px_8px_rgba(139,92,246,0.35)]" /></span><div className="min-w-0 flex-1"><p className="text-xs font-black"><StudioBrandTitle name="Subtitle" /></p><p className="text-[10px] text-slate-400">{t('studio.style.studioDesc')}</p></div><span className="rounded-full border border-violet-400/40 bg-violet-500/15 px-2 py-0.5 text-[9px] font-black text-violet-200">PLUS</span></div>
    <button onClick={() => { if (isPlus) setSubtitleStudioOpen(true); else setPlusGate('subtitle'); }} className="mt-3 w-full rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 px-3 py-2.5 text-xs font-black text-white shadow-lg shadow-violet-950/30 transition hover:brightness-110">{t('studio.style.studioOpen')}</button>
  </div>
)}
</>)}
{propsTab === 'estilo' && selectedImage && (<>
<p className="text-[11px] font-semibold text-pink-200">🖼️ Imagen: <span className="normal-case text-pink-300">{selectedImage.name}</span></p>
<div className="space-y-2.5 border-t border-slate-800 pt-3">
<div className="flex items-center justify-between gap-2">
<p className="truncate text-[10px] font-black uppercase tracking-wider text-emerald-300">{t('studio.style.chroma')}</p>
<button onClick={async () => {
const nextOn = !selectedImage.chroma;
let autoHex: string | null = null;
if (nextOn && !selectedImage.chromaColor) {
const im = new Image();
im.src = selectedImage.url;
await new Promise<void>((res) => { im.onload = () => res(); im.onerror = () => res(); });
const stk = selectedImage.sticker;
autoHex = sampleCornerHex(im, stk ? { x: 0, y: 0, w: stk.fw, h: stk.fh } : undefined);
}
updateImageOverlay(selectedImage.id, {
chroma: nextOn,
chromaColor: selectedImage.chromaColor || autoHex || '#00ff00',
chromaSimilarity: selectedImage.chromaSimilarity ?? 0.16,
chromaBlend: selectedImage.chromaBlend ?? 0.05,
});
}}
className={cx('shrink-0 rounded-lg border px-2.5 py-1 text-[10px] font-bold transition', selectedImage.chroma ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200' : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-slate-200')}>
{selectedImage.chroma ? t('studio.style.chromaOn') : t('studio.style.chromaOff')}
</button>
</div>
{selectedImage.chroma && (
<div className="space-y-2.5 rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-2.5">
<div className="space-y-1.5">
<div className="flex items-center justify-between">
<span className="text-[11px] font-semibold text-slate-300">{t('studio.style.bgColor')}</span>
<button
type="button"
onClick={async () => {
const im = new Image();
im.src = selectedImage.url;
await new Promise<void>((res) => { im.onload = () => res(); im.onerror = () => res(); });
const stk = selectedImage.sticker;
const detected = sampleCornerHex(im, stk ? { x: 0, y: 0, w: stk.fw, h: stk.fh } : undefined);
if (detected) {
updateImageOverlay(selectedImage.id, { chromaColor: detected });
showToast('💧 Color de fondo detectado: ' + detected, 'info');
} else {
showToast('⚠️ No se pudo leer la imagen para detectar el color', 'warn');
}
}}
className="rounded border border-emerald-400/50 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-200 transition hover:bg-emerald-500/25"
title="Detecta automáticamente el color de la esquina de la imagen">
{t('studio.style.autoDetect')}
</button>
</div>
<div className="grid grid-cols-4 gap-1.5">
{[
{ hex: '#00ff00', label: 'Verde' },
{ hex: '#0055ff', label: 'Azul' },
{ hex: '#000000', label: 'Negro' },
{ hex: '#ffffff', label: 'Blanco' },
].map((p) => (
<button key={p.hex} type="button" onClick={() => updateImageOverlay(selectedImage.id, { chromaColor: p.hex })}
className={cx('truncate rounded-md border py-1 text-center text-[10px] font-bold transition', (selectedImage.chromaColor || '#00ff00').toLowerCase() === p.hex ? 'border-emerald-300 bg-emerald-500/25 text-emerald-100' : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500')}>
{p.label}
</button>
))}
</div>
<label className="flex cursor-pointer items-center gap-2 rounded-md border border-slate-700 bg-slate-900 px-2 py-1 transition hover:border-emerald-400" title="Elegir color libre">
<input type="color" value={selectedImage.chromaColor || '#00ff00'} onChange={(e) => updateImageOverlay(selectedImage.id, { chromaColor: e.target.value })}
className="h-5 w-8 cursor-pointer border-0 bg-transparent p-0" />
<span className="font-mono text-[10px] font-bold text-emerald-200">{(selectedImage.chromaColor || '#00ff00').toUpperCase()}</span>
</label>
</div>
<label className="block select-none text-xs text-slate-400">
Tolerancia (Similitud): <span className="font-mono text-emerald-300">{Math.round((selectedImage.chromaSimilarity ?? 0.16) * 100)}%</span>
<input type="range" min={0.02} max={0.5} step={0.01} value={selectedImage.chromaSimilarity ?? 0.16}
onChange={(e) => updateImageOverlay(selectedImage.id, { chromaSimilarity: Number(e.target.value) })}
className="mt-1 w-full accent-emerald-400" />
</label>
<label className="block select-none text-xs text-slate-400">
Suavizado de bordes: <span className="font-mono text-emerald-300">{Math.round((selectedImage.chromaBlend ?? 0.05) * 100)}%</span>
<input type="range" min={0} max={0.3} step={0.01} value={selectedImage.chromaBlend ?? 0.05}
onChange={(e) => updateImageOverlay(selectedImage.id, { chromaBlend: Number(e.target.value) })}
className="mt-1 w-full accent-emerald-400" />
</label>
<p className="text-[10px] leading-relaxed text-slate-500">Quita el fondo liso en el preview y aplica colorkey de FFmpeg al exportar (mismo espacio RGB: paridad 1:1).</p>
</div>
)}
</div>
</>)}
{propsTab === 'estilo' && selectedVo && (<>
<p className="text-[11px] font-semibold text-amber-200">{t('studio.style.frame')}</p>
<div className="grid grid-cols-3 gap-1">
{(['none', 'round', 'circle'] as OverlayShape[]).map((sh) => (
<button key={sh} onClick={() => updateVideoOverlay(selectedVo.id, { shape: sh })}
className={cx('truncate rounded-lg border px-1.5 py-1.5 text-center text-[10px] font-bold transition', selectedVo.shape === sh ? 'border-amber-400 bg-amber-500/20 text-amber-200' : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-600')}
title={sh === 'none' ? 'Rectangular' : sh === 'round' ? 'Bordes redondeados' : 'Circular'}>
{sh === 'none' ? t('studio.style.rect') : sh === 'round' ? t('studio.style.rounded') : t('studio.style.circle')}
</button>
))}
</div>
<div className="space-y-2.5 border-t border-slate-800 pt-3">
  <div className="flex items-center justify-between gap-2">
    <p className="truncate text-[10px] font-black uppercase tracking-wider text-emerald-300">{t('studio.style.chroma')}</p>
    <button onClick={() => {
      const nextOn = !selectedVo.chroma;
      const autoHex = nextOn ? sampleCornerHex(voElementsRef.current.get(selectedVo.id)) : null;
      updateVideoOverlay(selectedVo.id, {
        chroma: nextOn,
        chromaColor: selectedVo.chromaColor || autoHex || '#00ff00',
        chromaSimilarity: selectedVo.chromaSimilarity ?? 0.16,
        chromaBlend: selectedVo.chromaBlend ?? 0.05,
      });
    }}
      className={cx('shrink-0 rounded-lg border px-2.5 py-1 text-[10px] font-bold transition', selectedVo.chroma ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200' : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-slate-200')}>
      {selectedVo.chroma ? t('studio.style.chromaOn') : t('studio.style.chromaOff')}
    </button>
  </div>
  {selectedVo.chroma && (
    <div className="space-y-2.5 rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-2.5">
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold text-slate-300">{t('studio.style.bgColor')}</span>
          <button
            type="button"
            onClick={() => {
              const detected = sampleCornerHex(voElementsRef.current.get(selectedVo.id));
              if (detected) {
                updateVideoOverlay(selectedVo.id, { chromaColor: detected });
                showToast(`💧 Color de fondo detectado: ${detected}`, 'info');
              } else {
                showToast('⚠️ Ubicá el cabezal sobre el clip para detectar el color del borde', 'warn');
              }
            }}
            className="rounded border border-emerald-400/50 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-200 transition hover:bg-emerald-500/25"
            title="Detecta automáticamente el color de la esquina del video"
          >
            {t('studio.style.autoDetect')}
          </button>
        </div>
        <div className="grid grid-cols-4 gap-1.5">
          {[
            { hex: '#00ff00', label: 'Verde' },
            { hex: '#0055ff', label: 'Azul' },
            { hex: '#000000', label: 'Negro' },
          ].map((p) => (
            <button key={p.hex} type="button" onClick={() => updateVideoOverlay(selectedVo.id, { chromaColor: p.hex })}
              className={cx('truncate rounded-md border py-1 text-center text-[10px] font-bold transition', (selectedVo.chromaColor || '#00ff00').toLowerCase() === p.hex ? 'border-emerald-300 bg-emerald-500/25 text-emerald-100' : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500')}>
              {p.label}
            </button>
          ))}
          <label className="flex cursor-pointer items-center justify-center rounded-md border border-slate-700 bg-slate-900 p-0.5 transition hover:border-emerald-400" title="Elegir color libre">
            <input type="color" value={selectedVo.chromaColor || '#00ff00'} onChange={(e) => updateVideoOverlay(selectedVo.id, { chromaColor: e.target.value })}
              className="h-5 w-full cursor-pointer border-0 bg-transparent p-0" />
          </label>
        </div>
      </div>
      <label className="block select-none text-xs text-slate-400">
        Tolerancia (Similitud): <span className="font-mono text-emerald-300">{Math.round((selectedVo.chromaSimilarity ?? 0.18) * 100)}%</span>
        <input type="range" min={0.02} max={0.5} step={0.01} value={selectedVo.chromaSimilarity ?? 0.18}
          onChange={(e) => updateVideoOverlay(selectedVo.id, { chromaSimilarity: Number(e.target.value) })}
          className="mt-1 w-full accent-emerald-400" />
      </label>
      <label className="block select-none text-xs text-slate-400">
        Suavizado de bordes: <span className="font-mono text-emerald-300">{Math.round((selectedVo.chromaBlend ?? 0.06) * 100)}%</span>
        <input type="range" min={0} max={0.3} step={0.01} value={selectedVo.chromaBlend ?? 0.06}
          onChange={(e) => updateVideoOverlay(selectedVo.id, { chromaBlend: Number(e.target.value) })}
          className="mt-1 w-full accent-emerald-400" />
      </label>
      <p className="text-[10px] leading-relaxed text-slate-500">Elimina el fondo en el preview y aplica el filtro nativo chromakey de FFmpeg al exportar.</p>
    </div>
  )}
</div>
</>)}
{propsTab === 'animacion' && selectedClip && (<>
<label className="block select-none text-xs text-slate-400">Fade in: {selectedClip.fadeIn.toFixed(1)}s<input type="range" min={0} max={3} step={0.1} value={selectedClip.fadeIn} onChange={(e) => updateClip(selectedClip.id, { fadeIn: Number(e.target.value) })} className="mt-1 w-full accent-cyan-400" /></label>
<label className="block select-none text-xs text-slate-400">Fade out: {selectedClip.fadeOut.toFixed(1)}s<input type="range" min={0} max={3} step={0.1} value={selectedClip.fadeOut} onChange={(e) => updateClip(selectedClip.id, { fadeOut: Number(e.target.value) })} className="mt-1 w-full accent-cyan-400" /></label>
</>)}
{propsTab === 'animacion' && selectedText && (<>
<label className="block select-none text-xs text-slate-400">Fade in: {selectedText.fadeIn.toFixed(1)}s<input type="range" min={0} max={2} step={0.1} value={selectedText.fadeIn} onChange={(e) => updateTextOverlay(selectedText.id, { fadeIn: Number(e.target.value) })} className="mt-1 w-full accent-fuchsia-400" /></label>
<label className="block select-none text-xs text-slate-400">Fade out: {selectedText.fadeOut.toFixed(1)}s<input type="range" min={0} max={2} step={0.1} value={selectedText.fadeOut} onChange={(e) => updateTextOverlay(selectedText.id, { fadeOut: Number(e.target.value) })} className="mt-1 w-full accent-fuchsia-400" /></label>
<div data-anim-inout="text" className="space-y-2 border-t border-slate-800 pt-3">
  <p className="text-[10px] font-black uppercase tracking-wider text-fuchsia-300">{t('studio.anim.movement')}</p>
  <label className="block text-xs font-semibold text-slate-300">{t('studio.anim.animIn')}
    <AnimPicker value={selectedText.animIn || 'none'} options={TEXT_ANIM_IN_KEYS} labels={Object.fromEntries(Object.keys(ANIM_IN_LABELS).map((k) => [k, t('studio.anims.' + k, undefined) || ANIM_IN_LABELS[k as OverlayAnim]])) as Record<OverlayAnim, string>} direction="in" accent="fuchsia" onChange={(v) => updateTextOverlay(selectedText.id, { animIn: v as OverlayAnim })} />
  </label>
  {selectedText.animIn && selectedText.animIn !== 'none' && (
    <label className="block select-none text-xs text-slate-400">Duración entrada: {(selectedText.animInDur ?? 0.5).toFixed(1)}s <input type="range" min={0.1} max={3} step={0.1} value={selectedText.animInDur ?? 0.5} onChange={(e) => updateTextOverlay(selectedText.id, { animInDur: Number(e.target.value) })} className="mt-1 w-full accent-fuchsia-400" /></label>
  )}
  <label className="block text-xs font-semibold text-slate-300">{t('studio.anim.animOut')}
    <AnimPicker value={selectedText.animOut || 'none'} options={TEXT_ANIM_OUT_KEYS} labels={Object.fromEntries(Object.keys(ANIM_OUT_LABELS).map((k) => [k, t('studio.anims.' + k) || ANIM_OUT_LABELS[k as OverlayAnimOut]])) as Record<OverlayAnimOut, string>} direction="out" accent="fuchsia" onChange={(v) => updateTextOverlay(selectedText.id, { animOut: v as OverlayAnimOut })} />
  </label>
  {selectedText.animOut && selectedText.animOut !== 'none' && (
    <label className="block select-none text-xs text-slate-400">Duración salida: {(selectedText.animOutDur ?? 0.5).toFixed(1)}s <input type="range" min={0.1} max={3} step={0.1} value={selectedText.animOutDur ?? 0.5} onChange={(e) => updateTextOverlay(selectedText.id, { animOutDur: Number(e.target.value) })} className="mt-1 w-full accent-fuchsia-400" /></label>
  )}
  {selectedText.kind === 'subtitulo' && (
    <button onClick={() => applyStyleToAllSubtitles(selectedText)} className="mt-2 w-full rounded-lg border border-fuchsia-400/40 bg-fuchsia-500/10 py-2 text-xs font-semibold text-fuchsia-200 transition-colors hover:bg-fuchsia-500/20" title="Aplica las animaciones, fades y estilo de este subtítulo a toda la pista SUB">
      📑 Aplicar animaciones y estilo <br /> a todos los subtítulos
    </button>
  )}
  <p className="text-[10px] leading-relaxed text-slate-500">{t('studio.anim.parity')}</p>
</div>
</>)}
{propsTab === 'animacion' && selectedImage && (<>
<label className="block select-none text-xs text-slate-400">Fade in: {selectedImage.fadeIn.toFixed(1)}s<input type="range" min={0} max={2} step={0.1} value={selectedImage.fadeIn} onChange={(e) => updateImageOverlay(selectedImage.id, { fadeIn: Number(e.target.value) })} className="mt-1 w-full accent-pink-400" /></label>
<label className="block select-none text-xs text-slate-400">Fade out: {selectedImage.fadeOut.toFixed(1)}s<input type="range" min={0} max={2} step={0.1} value={selectedImage.fadeOut} onChange={(e) => updateImageOverlay(selectedImage.id, { fadeOut: Number(e.target.value) })} className="mt-1 w-full accent-pink-400" /></label>
<div data-anim-inout="image" className="space-y-2 border-t border-slate-800 pt-3">
  <p className="text-[10px] font-black uppercase tracking-wider text-pink-300">{t('studio.anim.movement')}</p>
  <label className="block text-xs font-semibold text-slate-300">{t('studio.anim.animIn')}
    <AnimPicker value={selectedImage.animIn || 'none'} options={MEDIA_ANIM_IN_KEYS} labels={Object.fromEntries(Object.keys(ANIM_IN_LABELS).map((k) => [k, t('studio.anims.' + k, undefined) || ANIM_IN_LABELS[k as OverlayAnim]])) as Record<OverlayAnim, string>} direction="in" accent="pink" onChange={(v) => updateImageOverlay(selectedImage.id, { animIn: v as OverlayAnim })} />
  </label>
  {selectedImage.animIn && selectedImage.animIn !== 'none' && (
    <label className="block select-none text-xs text-slate-400">Duración entrada: {(selectedImage.animInDur ?? 0.5).toFixed(1)}s <input type="range" min={0.1} max={3} step={0.1} value={selectedImage.animInDur ?? 0.5} onChange={(e) => updateImageOverlay(selectedImage.id, { animInDur: Number(e.target.value) })} className="mt-1 w-full accent-pink-400" /></label>
  )}
  <label className="block text-xs font-semibold text-slate-300">{t('studio.anim.animOut')}
    <AnimPicker value={selectedImage.animOut || 'none'} options={MEDIA_ANIM_OUT_KEYS} labels={Object.fromEntries(Object.keys(ANIM_OUT_LABELS).map((k) => [k, t('studio.anims.' + k) || ANIM_OUT_LABELS[k as OverlayAnimOut]])) as Record<OverlayAnimOut, string>} direction="out" accent="pink" onChange={(v) => updateImageOverlay(selectedImage.id, { animOut: v as OverlayAnimOut })} />
  </label>
  {selectedImage.animOut && selectedImage.animOut !== 'none' && (
    <label className="block select-none text-xs text-slate-400">Duración salida: {(selectedImage.animOutDur ?? 0.5).toFixed(1)}s <input type="range" min={0.1} max={3} step={0.1} value={selectedImage.animOutDur ?? 0.5} onChange={(e) => updateImageOverlay(selectedImage.id, { animOutDur: Number(e.target.value) })} className="mt-1 w-full accent-pink-400" /></label>
  )}
  <p className="text-[10px] leading-relaxed text-slate-500">{t('studio.anim.parity')}</p>
</div>
</>)}
{propsTab === 'animacion' && selectedVo && (<>
<label className="block select-none text-xs text-slate-400">Fade in (opacidad): {selectedVo.fadeIn.toFixed(1)}s<input type="range" min={0} max={2} step={0.1} value={selectedVo.fadeIn} onChange={(e) => updateVideoOverlay(selectedVo.id, { fadeIn: Number(e.target.value) })} className="mt-1 w-full accent-amber-400" /></label>
<label className="block select-none text-xs text-slate-400">Fade out (opacidad): {selectedVo.fadeOut.toFixed(1)}s<input type="range" min={0} max={2} step={0.1} value={selectedVo.fadeOut} onChange={(e) => updateVideoOverlay(selectedVo.id, { fadeOut: Number(e.target.value) })} className="mt-1 w-full accent-amber-400" /></label>
<div data-anim-inout="vo" className="space-y-2 border-t border-slate-800 pt-3">
  <p className="text-[10px] font-black uppercase tracking-wider text-amber-300">{t('studio.anim.movement')}</p>
  <label className="block text-xs font-semibold text-slate-300">{t('studio.anim.animIn')}
    <AnimPicker value={selectedVo.animIn || 'none'} options={MEDIA_ANIM_IN_KEYS} labels={Object.fromEntries(Object.keys(ANIM_IN_LABELS).map((k) => [k, t('studio.anims.' + k, undefined) || ANIM_IN_LABELS[k as OverlayAnim]])) as Record<OverlayAnim, string>} direction="in" accent="amber" onChange={(v) => updateVideoOverlay(selectedVo.id, { animIn: v as OverlayAnim })} />
  </label>
  {selectedVo.animIn && selectedVo.animIn !== 'none' && (
    <label className="block select-none text-xs text-slate-400">Duración entrada: {(selectedVo.animInDur ?? 0.5).toFixed(1)}s <input type="range" min={0.1} max={3} step={0.1} value={selectedVo.animInDur ?? 0.5} onChange={(e) => updateVideoOverlay(selectedVo.id, { animInDur: Number(e.target.value) })} className="mt-1 w-full accent-amber-400" /></label>
  )}
  <label className="block text-xs font-semibold text-slate-300">{t('studio.anim.animOut')}
    <AnimPicker value={selectedVo.animOut || 'none'} options={MEDIA_ANIM_OUT_KEYS} labels={Object.fromEntries(Object.keys(ANIM_OUT_LABELS).map((k) => [k, t('studio.anims.' + k) || ANIM_OUT_LABELS[k as OverlayAnimOut]])) as Record<OverlayAnimOut, string>} direction="out" accent="amber" onChange={(v) => updateVideoOverlay(selectedVo.id, { animOut: v as OverlayAnimOut })} />
  </label>
  {selectedVo.animOut && selectedVo.animOut !== 'none' && (
    <label className="block select-none text-xs text-slate-400">Duración salida: {(selectedVo.animOutDur ?? 0.5).toFixed(1)}s <input type="range" min={0.1} max={3} step={0.1} value={selectedVo.animOutDur ?? 0.5} onChange={(e) => updateVideoOverlay(selectedVo.id, { animOutDur: Number(e.target.value) })} className="mt-1 w-full accent-amber-400" /></label>
  )}
  <p className="text-[10px] leading-relaxed text-slate-500">{t('studio.anim.parity')}</p>
</div>
</>)}
{propsTab === 'animacion' && selectedAudio && (<>
<label className="block select-none text-xs text-slate-400">Fade in: {selectedAudio.fadeIn.toFixed(1)}s<input type="range" min={0} max={3} step={0.1} value={selectedAudio.fadeIn} onChange={(e) => updateAudioTrack(selectedAudio.id, { fadeIn: Number(e.target.value) })} className="mt-1 w-full accent-green-400" /></label>
<label className="block select-none text-xs text-slate-400">Fade out: {selectedAudio.fadeOut.toFixed(1)}s<input type="range" min={0} max={3} step={0.1} value={selectedAudio.fadeOut} onChange={(e) => updateAudioTrack(selectedAudio.id, { fadeOut: Number(e.target.value) })} className="mt-1 w-full accent-green-400" /></label>
</>)}
{propsTab === 'subtitulos' && selectedClip && (<>
<p className="text-[11px] font-semibold text-slate-300">{t('studio.subs.model')}</p>
<div className="grid grid-cols-2 gap-1.5">
{ASR_MODELS.map((m) => { const dis = (m.plus && !isPlus) || (IS_MOBILE && m.factorMobile >= 999); const sel = asrModelPick === m.id; const f = IS_MOBILE ? m.factorMobile : m.factorDesktop; const e = effLen(selectedClip) * asrSpeedFactor(m.id, IS_MOBILE, f); return (
<button key={m.id} disabled={dis} onClick={() => setAsrModelPick(m.id)} title={asrDownloadedModels().includes(m.id) ? AD.ui.cached : AD.ui.download + ' ~' + m.mb + ' MB'} className={cx('relative rounded-lg border p-2 text-left transition', sel ? 'border-fuchsia-400 bg-fuchsia-500/15 ring-1 ring-fuchsia-400' : dis ? 'border-slate-800 bg-slate-900/40 opacity-60' : 'border-slate-700 bg-slate-900/60 hover:border-slate-500', m.id === 'small' && 'col-span-2')}>
{m.plus && !isPlus && <span className="absolute -right-1 -top-1 text-xs">🔒</span>}
<div className="text-[11px] font-black text-white">{m.icon} {(AD.models[m.id]?.label ?? m.label)}</div>
<p className="mt-1 text-[9px] leading-snug text-slate-400">{(AD.models[m.id]?.tag ?? m.desc)}</p>
</button>); })}
</div>
<label className="block text-xs font-semibold text-slate-300">{t('studio.subs.lang')}
<select value={asrLangPick} onChange={(e) => setAsrLangPick(e.target.value as AsrLanguage)} className="mt-1 w-full rounded-lg bg-slate-800 px-2 py-2 text-sm text-slate-200 outline-none focus:ring-2 focus:ring-fuchsia-400">
{ASR_LANGS.map((l) => (<option key={l.id} value={l.id}>{l.label}</option>))}
</select>
</label>
<label className="flex items-center gap-2 text-[11px] text-slate-400">
<input type="checkbox" checked={asrRemember} onChange={(e) => setAsrRemember(e.target.checked)} className="accent-fuchsia-400" />
{t('studio.subs.remember')}
</label>
<button onClick={() => { const m = ASR_MODELS.find((x) => x.id === asrModelPick); if (m && selectedClip.hasAudio) generateSubtitles(selectedClip, m, asrLangPick, asrRemember); }} disabled={!selectedClip.hasAudio || !!asrProgress} className="w-full rounded-xl bg-gradient-to-r from-fuchsia-500 to-violet-500 px-4 py-2.5 text-sm font-black text-white transition-transform hover:scale-[1.02] active:scale-95 disabled:opacity-50">{t('studio.actions.generate')}</button>
{asrProgress && (
<div className="rounded-lg border border-fuchsia-400/40 bg-fuchsia-500/10 p-2">
<p className="text-[11px] font-semibold text-fuchsia-200">{asrProgress.phase === 'model' ? '⬇️ ' + AD.ui.modelShort + ' ' + asrProgress.pct + '%' : '🎙 ' + AD.ui.transcribingShort}</p>
<div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-800"><div className={cx('h-full rounded-full bg-gradient-to-r from-fuchsia-400 to-cyan-400', asrProgress.phase === 'transcribe' && 'w-1/3 animate-pulse')} style={asrProgress.phase === 'model' ? { width: asrProgress.pct + '%' } : undefined} /></div>
</div>
)}
<div className="border-t border-slate-800 pt-3">
<p className="text-[11px] font-semibold text-amber-200">{t('studio.subs.silence')}</p>
<label className="mt-2 block text-xs font-semibold text-slate-300">{t('studio.subs.method')}
<select value={silenceCfg.method} disabled={silenceBusy} onChange={(e) => setSilenceCfg((s) => ({ ...s, method: e.target.value as 'whisper' | 'energy' }))} className="mt-1 w-full rounded-lg bg-slate-800 px-2 py-2 text-sm text-slate-200 outline-none focus:ring-2 focus:ring-amber-400">
<option value="whisper">{t('studio.subs.voiceMode')}</option>
<option value="energy">{t('studio.subs.energyMode')}</option>
</select>
</label>
<label className="mt-2 block text-xs text-slate-400">Silencio mínimo: <span className="font-mono text-amber-300">{silenceCfg.minSilence.toFixed(2)}s</span><input type="range" min={0.02} max={2} step={0.05} disabled={silenceBusy} value={silenceCfg.minSilence} onChange={(e) => setSilenceCfg((s) => ({ ...s, minSilence: Number(e.target.value) }))} className="mt-1 w-full accent-amber-400" /></label>
<label className="mt-2 block text-xs text-slate-400">Colchón: <span className="font-mono text-amber-300">{silenceCfg.pad.toFixed(2)}s</span><input type="range" min={0} max={0.5} step={0.05} disabled={silenceBusy} value={silenceCfg.pad} onChange={(e) => setSilenceCfg((s) => ({ ...s, pad: Number(e.target.value) }))} className="mt-1 w-full accent-amber-400" /></label>
{silenceMsg && (<p className="mt-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-[11px] leading-relaxed text-amber-100">{silenceMsg}</p>)}
{silenceBusy && (<div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800"><div className="h-full rounded-full bg-gradient-to-r from-amber-400 to-fuchsia-400" style={{ width: (silenceCfg.method === 'whisper' ? silencePct : 70) + '%' }} /></div>)}
{!silencePlan ? (
<button onClick={() => detectSilences(selectedClip)} disabled={silenceBusy || !selectedClip.hasAudio} className="mt-2 w-full rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-2 text-sm font-black text-black transition-transform hover:scale-[1.02] active:scale-95 disabled:opacity-60">{silenceBusy ? 'Analizando…' : '🔍 Detectar silencios'}</button>
) : (<>
<p className="mt-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs leading-relaxed text-amber-100"><strong>{silencePlan.segments.length} tramos de habla</strong> ({silencePlan.kept.toFixed(1)}s) · se irán <strong>{silencePlan.removed.toFixed(1)}s</strong> de silencio.</p>
<div className="mt-2 flex gap-2">
<button onClick={() => setSilencePlan(null)} className="flex-1 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-300">{t('studio.actions.back')}</button>
<button onClick={() => applySilencePlan(selectedClip.id)} className="flex-1 rounded-xl bg-gradient-to-r from-green-500 to-emerald-500 px-3 py-2 text-xs font-black text-black">✂️ Aplicar</button>
</div>
</>)}
</div>
</>)}
{propsTab === 'subtitulos' && selectedVo && (<>
<div className="rounded-xl border border-cyan-500/25 bg-cyan-500/5 p-3">
  <p className="text-[11px] font-black text-cyan-200">{t('studio.subs.fromOverlay')}</p>
  <p className="mt-1 truncate text-[10px] text-slate-400">{selectedVo.name} · {(selectedVo.end - selectedVo.start).toFixed(1)}s</p>
  {!selectedVo.hasAudio ? <p className="mt-2 text-[10px] text-amber-300">{t('studio.subs.noAudioLayer')}</p> : <>
    <label className="mt-2 block text-[10px] font-semibold text-slate-400">Modelo de Whisper
      <select value={asrModelPick} onChange={(e) => setAsrModelPick(e.target.value as AsrModelId)} className="mt-1 w-full rounded-lg bg-slate-800 px-2 py-2 text-xs text-slate-200">{ASR_MODELS.filter((m) => !m.plus || isPlus).map((m) => <option key={m.id} value={m.id}>{m.icon} {(AD.models[m.id]?.label ?? m.label)}</option>)}</select>
    </label>
    <label className="mt-2 block text-[10px] font-semibold text-slate-400">Idioma
      <select value={asrLangPick} onChange={(e) => setAsrLangPick(e.target.value as AsrLanguage)} className="mt-1 w-full rounded-lg bg-slate-800 px-2 py-2 text-xs text-slate-200">{ASR_LANGS.map((l) => <option key={l.id} value={l.id}>{l.label}</option>)}</select>
    </label>
    <button onClick={() => { const m = ASR_MODELS.find((x) => x.id === asrModelPick); if (m) generateSubtitlesFromOverlay(selectedVo, m, asrLangPick, asrRemember); }} disabled={!!asrProgress} className="mt-3 w-full rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 px-3 py-2.5 text-xs font-black text-white disabled:opacity-50">{t('studio.subs.genFromOverlay')}</button>
  </>}
</div>
</>)}
{propsTab === 'herramientas' && (
<div className="space-y-2 rounded-lg border border-slate-700/60 bg-slate-900/40 p-2">
<p className="text-[10px] font-black uppercase tracking-wider text-slate-400">{t('studio.tools.global')}</p>
{CREATOR_TOOLS.map((tool) => {
  const L = creatorToolsDict(locale)[tool.id];
  const locked = tool.plus && !isPlus;
  return (
    <button
      key={tool.id}
      type="button"
      onClick={() => {
        if (tool.id === 'comment') { setCommentStudioOpen(true); return; }
        if (tool.id === 'media') { setMediaLibOpen(true); return; }
if (tool.id === 'title') { if (isPlus) setTitleStudioOpen(true); else setPlusGate('title'); return; }
        if (isPlus) setOpeningStudioOpen(true); else setPlusGate('opening');
      }}
      title={locked ? L.locked : L.desc}
      className={cx('group flex w-full items-center gap-2.5 rounded-xl border px-2.5 py-2 text-left transition', tool.frame)}
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/[0.06] bg-[#060b16] transition group-hover:border-cyan-400/30">
        <img
          src={CREATOR_TOOL_LOGOS[tool.id]}
          alt=""
          aria-hidden="true"
          draggable={false}
          className="h-7 w-7 object-contain drop-shadow-[0_2px_6px_rgba(34,211,238,0.25)]"
        />
      </span>
      <span className="min-w-0 flex-1">
        <span className={cx('block truncate text-[12.5px] font-black leading-tight', tool.title)}>{L.name}</span>
        <span className="mt-0.5 block truncate text-[9.5px] leading-tight text-slate-400">{L.desc}</span>
      </span>
      {tool.plus && (
        <span className="flex shrink-0 items-center gap-1 rounded-md border border-violet-400/40 bg-violet-400/10 px-1.5 py-0.5 text-[9px] font-black uppercase tracking-wider text-violet-200">
          {locked && <IconToolLock className="h-2.5 w-2.5" />}
          PLUS
        </span>
      )}
    </button>
  );
})}
{!isPlus && <p className="px-1 text-[10px] leading-relaxed text-slate-500">{creatorToolsDict(locale).opening.locked}</p>}

</div>
)}





{propsTab !== 'herramientas' && !selectedClip && !selectedImage && !selectedText && !selectedAudio && !selectedVo && (
<p className="rounded-lg border border-dashed border-slate-700 bg-slate-900/40 p-4 text-center text-xs text-slate-500">{t('studio.inspector.selectBlock')}</p>
)}
</div>
</div>
</aside>

        </div>
      </div>
      
            {/* ===== TARJETA DE HERRAMIENTAS MÓVIL (3 grupos funcionales) ===== */}
      <div className={cx('shrink-0 gap-1.5 lg:hidden [@media(orientation:landscape)_and_(max-width:1023px)]:hidden', propsOpen ? 'hidden' : 'flex')}>
        <div className="flex flex-[3] rounded-xl border border-slate-800 bg-slate-900/60 p-1">
          <button onClick={cycleRatio} className="flex min-w-0 flex-1 flex-col items-center gap-1 rounded-lg py-1.5 text-[9px] font-semibold text-slate-300 hover:bg-slate-800">
            <span className="flex h-5 w-full items-center justify-center"><span className="rounded border border-slate-600 px-1.5 font-mono text-[9px] leading-none">{exportSettings.ratio}</span></span>
            <span className="w-full truncate leading-none">{t('studio.transport.ratio')}</span>
          </button>
          <button onClick={() => setExportSettings((s) => ({ ...s, fit: 'adaptar' }))} className={`flex min-w-0 flex-1 flex-col items-center gap-1 rounded-lg py-1.5 text-[9px] font-semibold hover:bg-slate-800 ${exportSettings.fit === 'adaptar' ? 'text-cyan-300' : 'text-slate-300'}`}>
            <span className="flex h-5 w-full items-center justify-center"><IconFit className="h-5 w-5" /></span>
            <span className="w-full truncate leading-none">{t('studio.transport.fit')}</span>
          </button>
          <button onClick={() => setExportSettings((s) => ({ ...s, fit: 'recortar' }))} className={`flex min-w-0 flex-1 flex-col items-center gap-1 rounded-lg py-1.5 text-[9px] font-semibold hover:bg-slate-800 ${exportSettings.fit === 'recortar' ? 'text-cyan-300' : 'text-slate-300'}`}>
            <span className="flex h-5 w-full items-center justify-center"><IconCrop className="h-5 w-5" /></span>
            <span className="w-full truncate leading-none">{t('studio.transport.crop')}</span>
          </button>
        </div>
        <div className="flex flex-[4] rounded-xl border border-slate-800 bg-slate-900/60 p-1">
          <button onClick={undo} disabled={historyPast.current.length === 0} className="flex min-w-0 flex-1 flex-col items-center gap-1 rounded-lg py-1.5 text-[9px] font-semibold text-slate-300 hover:bg-slate-800 disabled:opacity-40">
            <span className="flex h-5 w-full items-center justify-center"><IconUndo className="h-5 w-5" /></span>
            <span className="w-full truncate leading-none">{t('studio.actions.undo')}</span>
          </button>
          <button onClick={redo} disabled={historyFuture.current.length === 0} className="flex min-w-0 flex-1 flex-col items-center gap-1 rounded-lg py-1.5 text-[9px] font-semibold text-slate-300 hover:bg-slate-800 disabled:opacity-40">
            <span className="flex h-5 w-full items-center justify-center"><IconRedo className="h-5 w-5" /></span>
            <span className="w-full truncate leading-none">{t('studio.actions.redo')}</span>
          </button>
          <button onClick={splitAtPlayhead} disabled={!selectedClip && !selectedImage && !selectedText && !selectedAudio} className="flex min-w-0 flex-1 flex-col items-center gap-1 rounded-lg py-1.5 text-[9px] font-semibold text-slate-300 hover:bg-slate-800 disabled:opacity-40">
            <span className="flex h-5 w-full items-center justify-center"><IconScissors className="h-5 w-5" /></span>
            <span className="w-full truncate leading-none">{t('studio.actions.split')}</span>
          </button>
          <button onClick={deleteSelected} disabled={!selectedClip && !selectedImage && !selectedText && !selectedAudio} className="flex min-w-0 flex-1 flex-col items-center gap-1 rounded-lg py-1.5 text-[9px] font-semibold text-slate-300 hover:bg-slate-800 disabled:opacity-40">
            <span className="flex h-5 w-full items-center justify-center"><IconTrash className="h-5 w-5" /></span>
            <span className="w-full truncate leading-none">{t('studio.actions.delete')}</span>
          </button>
        </div>
        <div className="flex shrink-0 rounded-xl border border-slate-800 bg-slate-900/60 p-1">
          <button onClick={togglePreviewTransitions} disabled={clips.length < 2} className={`flex min-w-0 flex-col items-center gap-1 rounded-lg px-0.5 py-1.5 text-[9px] font-semibold hover:bg-slate-800 disabled:opacity-40 ${previewTransitions ? 'text-green-300' : 'text-slate-300'}`}>
            <span className="flex h-5 w-full items-center justify-center"><span className={`inline-block h-2.5 w-2.5 rounded-full ${previewTransitions ? (previewRenderStatus.rendering ? 'animate-pulse bg-amber-400' : 'bg-green-400') : 'bg-red-500'}`} /></span>
            <span className="w-full truncate leading-none">{previewRenderStatus.rendering ? `${previewPercent}%` : 'Transiciones'}</span>
          </button>
        </div>
        
  </div>
      {/* ===== TIMELINE CON ZOOM ===== */}
      <div className={cx('relative flex-none h-[32dvh] min-h-[120px] max-h-[280px] flex-col rounded-xl border border-slate-800 bg-slate-900/60 [@media(orientation:landscape)_and_(max-width:1023px)]:h-[38dvh] [@media(orientation:landscape)_and_(max-width:1023px)]:min-h-[70px] [@media(orientation:landscape)_and_(max-width:1023px)]:max-h-none lg:h-[34vh] lg:min-h-[260px] lg:max-h-[420px] lg:flex-none lg:shrink-0', propsOpen ? 'hidden lg:flex [@media(orientation:landscape)_and_(max-width:1023px)]:flex' : 'flex')} style={{ '--tz': String(clamp(pps / DEFAULT_PPS, 1, 1.5)) } as React.CSSProperties}>
                <div className="absolute right-1 top-1 z-50 flex items-center gap-0.5 rounded-md border border-slate-700 bg-slate-950/95 p-0.5 shadow-lg shadow-black/40 backdrop-blur lg:right-3 lg:top-3 lg:gap-1 lg:rounded-lg lg:p-1">
          <button onClick={() => zoomBy(1 / 1.25)} className="rounded px-1.5 py-1 text-xs font-bold text-slate-300 hover:bg-slate-800 lg:px-2 lg:py-0.5" title="Alejar">−</button>
          <span className="w-8 text-center font-mono text-[9px] text-cyan-300 lg:w-12 lg:text-[10px]">{Math.round((pps / DEFAULT_PPS) * 100)}%</span>
          <button onClick={() => zoomBy(1.25)} className="rounded px-1.5 py-1 text-xs font-bold text-slate-300 hover:bg-slate-800 lg:px-2 lg:py-0.5" title="Acercar">+</button>
          <button onClick={() => { pendingAnchorRef.current = null; setPps(DEFAULT_PPS); }} className="rounded px-1 py-1 text-[9px] font-bold text-slate-400 hover:bg-slate-800 lg:px-2 lg:py-0.5 lg:text-[10px]" title="Restablecer zoom">1:1</button>
        </div>
         <div
    ref={timelineScrollRef}
    onContextMenu={(e) => {
      const target = e.target as HTMLElement;
      if (target.closest('[data-clip-item]') || target.closest('[data-lanerow]')) {
        e.preventDefault();
        clearLongPress();
        endMoveDrag();
        endOverlayTimeDrag();
        endTimelinePan();
        openTimelineContextMenu(e.clientX, e.clientY, target);
      }
    }}
    onPointerDownCapture={(e) => {
      const target = e.target as HTMLElement;
      if (!target.closest('[data-lane-controls]')) {
        setOpenLaneMenuId(null);
      }
      // Si toca el fondo de una pista, activamos esa pista como destino para Ctrl+V
      const lr = target.closest('[data-lanerow]') as HTMLElement | null;
      if (lr && lr.dataset.lanerow) {
        const sep = lr.dataset.lanerow.indexOf(':');
        const fam = lr.dataset.lanerow.slice(0, sep);
        const lid = lr.dataset.lanerow.slice(sep + 1);
        setFocusedLaneId(lid);
        if (lid !== 'main' && (fam === 'subtitle' || fam === 'text' || fam === 'image' || fam === 'video' || fam === 'audio')) {
          setActiveLaneIds((prev) => ({ ...prev, [fam]: lid }));
        }
      }
      // En celular (touch): iniciar timer de 480ms para abrir el menú contextual al dejar apretado
      if (e.pointerType === 'touch') {
        clearLongPress();
        longPressStartRef.current = { x: e.clientX, y: e.clientY };
        const capturedTarget = target;
        const cx = e.clientX;
        const cy = e.clientY;
        longPressTimerRef.current = window.setTimeout(() => {
          longPressTimerRef.current = null;
          endMoveDrag();
          endOverlayTimeDrag();
          endTrimDrag();
          try { (navigator as any).vibrate?.(18); } catch {}
          openTimelineContextMenu(cx, cy, capturedTarget);
        }, 480);
      }
    }}
    onPointerMoveCapture={(e) => {
      if (!longPressTimerRef.current) return;
   if (moveDragRef.current || overlayTimeDragRef.current || trimDragRef.current) { clearLongPress(); return; }
   const dist = Math.hypot(e.clientX - longPressStartRef.current.x, e.clientY - longPressStartRef.current.y);
   if (dist > 6) clearLongPress();
    }}
    onPointerUpCapture={() => clearLongPress()}
    onPointerCancelCapture={() => clearLongPress()}
    onPointerDown={startTimelinePan}
    onPointerMove={moveTimelinePan}
    onPointerUp={endTimelinePan}
    onPointerCancel={endTimelinePan} onDragStart={(e) => e.preventDefault()} className={`min-h-0 flex-1 select-none overflow-auto overscroll-contain p-0 pb-2 pr-2 [touch-action:pan-x_pan-y] lg:pb-3 lg:pr-3 ${timelinePanning ? 'cursor-grabbing select-none' : ''}`} >
          <div className="relative" style={{ width: timelineFullWidth }}>
            <div className="sticky top-0 z-40 flex w-full rounded-tl-xl bg-slate-900 shadow-[0_3px_10px_rgba(0,0,0,0.28)]">
              <div className="sticky left-0 z-50 flex h-6 w-[52px] shrink-0 items-center justify-center rounded-tl-md border-b border-r border-slate-700/80 bg-[#091729] text-[7px] font-bold tracking-wider text-slate-400 lg:h-7">{t('studio.empty.lanes')}</div>
              <div ref={rulerRef} style={{ width: timelineContentWidth }} className="relative h-6 flex-none cursor-pointer select-none border-b border-slate-700 bg-slate-900 lg:h-7" onPointerDown={(e) => { scrubbingRef.current = true; e.currentTarget.setPointerCapture(e.pointerId); seek(timeFromPointer(e)); }} onPointerMove={(e) => { if (scrubbingRef.current) seek(timeFromPointer(e)); }} onPointerUp={() => { scrubbingRef.current = false; }} onPointerCancel={() => { scrubbingRef.current = false; }}>
                {ticks.map((s) => (<div key={s} className="absolute top-0 h-full" style={{ left: s * pps }}><div className="h-2 w-px bg-slate-600" /><span className="ml-1 text-[10px] text-slate-500">{s}s</span></div>))}
                <div ref={playheadHeadRef} className="pointer-events-none absolute bottom-0 top-0 z-30" style={{ left: playhead * pps }}>
                  <div className="absolute -left-[5px] top-0 h-2.5 w-2.5 rotate-45 rounded-[2px] bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.8)]" />
                  <div className="absolute bottom-0 left-0 top-2 w-px bg-cyan-400/90" />
                </div>
              </div>
            </div>

{laneList('subtitle').map((lane) => {
  const items = subtitleOverlays.filter((txt) => (txt.laneId || 'subtitle-1') === lane.id);
  const dp = dropPreview?.laneKey === `subtitle:${lane.id}` ? dropPreview : null;
  const isFocused = focusedLaneId === lane.id;
  return <React.Fragment key={lane.id}><div className="mt-1 flex min-h-[48px] w-full items-stretch">{renderLaneControls(lane)}<div data-lanerow={`subtitle:${lane.id}`} style={{ width: timelineContentWidth }} className={`relative z-10 my-auto h-[calc(3rem*var(--tz,1))] flex-none cursor-grab active:cursor-grabbing rounded-r-lg border-y border-r transition-colors ${dp ? 'border-fuchsia-400/80 bg-fuchsia-500/15' : lane.muted ? 'border-slate-700/60 bg-slate-900/30 opacity-50' : isFocused ? 'border-cyan-500/25 bg-slate-800/35' : 'border-slate-800/80 bg-slate-900/20'} lg:h-9`}>
    {items.map(renderTextBlock)}{items.length === 0 && <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-xs text-slate-600">{t('studio.empty.subsLane')}</div>}
  </div></div></React.Fragment>;
})}
{laneList('image').map((lane) => {
  const items = imageOverlays.filter((img) => (img.laneId || 'image-1') === lane.id);
  const dp = dropPreview?.laneKey === `image:${lane.id}` ? dropPreview : null;
  const isFocused = focusedLaneId === lane.id;
  return <React.Fragment key={lane.id}><div className="mt-1 flex min-h-[48px] w-full items-stretch">{renderLaneControls(lane)}<div data-lanerow={`image:${lane.id}`} style={{ width: timelineContentWidth }} className={`relative z-10 my-auto h-[calc(2.25rem*var(--tz,1))] flex-none cursor-grab active:cursor-grabbing rounded-r-lg border-y border-r transition-colors ${dp ? 'border-pink-400/80 bg-pink-500/15' : lane.muted ? 'border-slate-700/60 bg-slate-900/30 opacity-50' : isFocused ? 'border-cyan-500/25 bg-slate-800/35' : 'border-slate-800/80 bg-slate-900/20'} lg:h-9`}>
    {items.map((img) => {
      const isSelected = isEventSelected(img.id); const width = (img.end - img.start) * pps; const left = img.start * pps;
      const isDraggingThis = dropPreview !== null && isSelected;
      return <div key={img.id} draggable={false} data-timeline-event="true" data-clip-item={`image:${img.id}`} onPointerDown={(e) => startOverlayTimeDrag(e, img.id, 'image', 'move')} onPointerMove={moveOverlayTimeDrag} onPointerUp={endOverlayTimeDrag} onPointerCancel={endOverlayTimeDrag} style={{ left, width }} className={`absolute bottom-1 top-1 select-none touch-none overflow-hidden rounded-md border px-2 transition-transform ${isDraggingThis ? 'z-40 scale-[1.02] cursor-grabbing border-pink-300 bg-pink-500/35 ring-2 ring-cyan-300 shadow-[0_8px_24px_rgba(0,0,0,0.75)]' : isSelected ? 'z-20 cursor-grab border-pink-400 bg-pink-500/20 ring-1 ring-pink-400' : 'z-10 cursor-grab border-pink-400/60 bg-pink-500/10'}`} title="Shift + clic para selección múltiple · arrastrá para mover o cambiar de pista"><OverlayEnvelope item={img} pps={pps} family="image" />
        <div className="relative z-10 flex h-full items-center justify-between gap-1">
          <p className="truncate text-[10px] font-semibold text-pink-100 drop-shadow">🖼️ {img.name}</p>
          {isDraggingThis && (
            <span className="shrink-0 rounded bg-slate-950/90 px-1 py-0.5 font-mono text-[9px] font-black text-cyan-300">
              {dropPreview?.snapped ? '🧲 ' : ''}{formatTime(img.start)}
            </span>
          )}
        </div>
        <div onPointerDown={(e) => startOverlayTimeDrag(e, img.id, 'image', 'start')} onPointerMove={moveOverlayTimeDrag} onPointerUp={endOverlayTimeDrag} onPointerCancel={endOverlayTimeDrag} className="absolute bottom-0 left-0 top-0 w-2 cursor-ew-resize touch-none bg-pink-400/50 hover:bg-pink-400" />
        <div onPointerDown={(e) => startOverlayTimeDrag(e, img.id, 'image', 'end')} onPointerMove={moveOverlayTimeDrag} onPointerUp={endOverlayTimeDrag} onPointerCancel={endOverlayTimeDrag} className="absolute bottom-0 right-0 top-0 w-2 cursor-ew-resize touch-none bg-pink-400/50 hover:bg-pink-400" />
      </div>;
    })}
    {items.length === 0 && <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-xs text-slate-600">{t('studio.empty.imageLane')}</div>}
  </div></div></React.Fragment>;
})}
{laneList('text').map((lane) => {
  const items = plainTextOverlays.filter((txt) => (txt.laneId || 'text-1') === lane.id);
  const dp = dropPreview?.laneKey === `text:${lane.id}` ? dropPreview : null;
  const isFocused = focusedLaneId === lane.id;
  return <React.Fragment key={lane.id}><div className="mt-1 flex min-h-[48px] w-full items-stretch">{renderLaneControls(lane)}<div data-lanerow={`text:${lane.id}`} style={{ width: timelineContentWidth }} className={`relative z-10 my-auto h-[calc(3rem*var(--tz,1))] flex-none cursor-grab active:cursor-grabbing rounded-r-lg border-y border-r transition-colors ${dp ? 'border-fuchsia-400/80 bg-fuchsia-500/15' : lane.muted ? 'border-slate-700/60 bg-slate-900/30 opacity-50' : isFocused ? 'border-cyan-500/25 bg-slate-800/35' : 'border-slate-800/80 bg-slate-900/20'} lg:h-9`}>
    {items.map(renderTextBlock)}{items.length === 0 && <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-xs text-slate-600">{t('studio.empty.textLane')}</div>}
  </div></div></React.Fragment>;
})}
{laneList('video').map((lane) => {
  const items = videoOverlays.filter((vo) => (vo.laneId || 'video-1') === lane.id);
  const dp = dropPreview?.laneKey === `video:${lane.id}` ? dropPreview : null;
      const xconv = crossConvert?.kind === 'toOverlay' && crossConvert.laneKey === `video:${lane.id}`;
  const isFocused = focusedLaneId === lane.id;
  return <React.Fragment key={lane.id}><div className="mt-1 flex min-h-[48px] w-full items-stretch">{renderLaneControls(lane)}<div data-lanerow={`video:${lane.id}`} style={{ width: timelineContentWidth }} className={`relative z-10 my-auto h-[calc(3rem*var(--tz,1))] flex-none cursor-grab active:cursor-grabbing rounded-r-lg border-y border-r transition-colors ${xconv ? 'border-cyan-300 bg-cyan-400/25 ring-2 ring-cyan-300 shadow-[0_0_22px_rgba(34,211,238,0.45)]' : dp ? 'border-amber-400/80 bg-amber-500/15' : lane.muted ? 'border-slate-700/60 bg-slate-900/30 opacity-50' : isFocused ? 'border-cyan-500/25 bg-slate-800/35' : 'border-slate-800/80 bg-slate-900/20'} lg:h-9`}>
    {xconv && (<div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center px-2"><span className="truncate rounded-md border border-cyan-300 bg-slate-950/92 px-2.5 py-1 text-[10px] font-black text-cyan-200 shadow-[0_4px_16px_rgba(0,0,0,0.7)]">⇩ soltá acá para volverlo capa de superposición</span></div>)}
            {items.map((vo) => {
      const isSelected = isEventSelected(vo.id); const width = (vo.end - vo.start) * pps; const left = vo.start * pps;
      const isDraggingThis = dropPreview !== null && isSelected;
      return <div key={vo.id} draggable={false} data-timeline-event="true" data-clip-item={`video:${vo.id}`} onPointerDown={(e) => startOverlayTimeDrag(e, vo.id, 'video', 'move')} onPointerMove={moveOverlayTimeDrag} onPointerUp={endOverlayTimeDrag} onPointerCancel={endOverlayTimeDrag} style={{ left, width }} className={`absolute bottom-1 top-1 select-none touch-none overflow-hidden rounded-md border px-2 transition-transform ${isDraggingThis ? 'z-40 scale-[1.02] cursor-grabbing border-amber-300 bg-amber-500/35 ring-2 ring-cyan-300 shadow-[0_8px_24px_rgba(0,0,0,0.75)]' : isSelected ? 'z-20 cursor-grab border-amber-400 bg-amber-500/20 ring-1 ring-amber-400' : 'z-10 cursor-grab border-amber-400/60 bg-amber-500/10'}`} title="Shift + clic para selección múltiple · arrastrá para mover o cambiar de pista"><OverlayLaneThumbs url={vo.url} from={vo.offset} span={vo.end - vo.start} /><OverlayEnvelope item={vo} pps={pps} family="video" />
        {/* gain-line-vo */}
{(() => { const muted = vo.muted || isLaneMuted(vo.laneId); const vol = muted ? 0 : clamp((vo.volume ?? 1) * getLaneVolume(vo.laneId), 0, 1); const gainTop = (1 - vol) * 100; return (
<div className="pointer-events-none absolute left-0 right-0 z-20" style={{ top: `calc(${gainTop}% - ${(1 - vol) * 2}px)` }}>
<div className={cx('h-[2px] w-full', muted ? 'bg-rose-400 shadow-[0_0_6px_rgba(251,113,133,0.8)]' : 'bg-green-400 shadow-[0_0_7px_rgba(74,222,128,0.9)]')} />
</div>
); })()}
<div className="relative z-10 flex h-full items-center justify-between gap-1">
          <p className="truncate text-[10px] font-semibold text-amber-100 drop-shadow"><IconVideo className="mr-1 inline h-3 w-3" />{vo.name}{vo.muted ? ' 🔇' : ''}</p>
          {isDraggingThis && (
            <span className="shrink-0 rounded bg-slate-950/90 px-1 py-0.5 font-mono text-[9px] font-black text-cyan-300">
              {dropPreview?.snapped ? '🧲 ' : ''}{formatTime(vo.start)}
            </span>
          )}
        </div>
        <div onPointerDown={(e) => startOverlayTimeDrag(e, vo.id, 'video', 'start')} onPointerMove={moveOverlayTimeDrag} onPointerUp={endOverlayTimeDrag} onPointerCancel={endOverlayTimeDrag} className="absolute bottom-0 left-0 top-0 w-2 cursor-ew-resize touch-none bg-amber-400/50 hover:bg-amber-400" />
        <div onPointerDown={(e) => startOverlayTimeDrag(e, vo.id, 'video', 'end')} onPointerMove={moveOverlayTimeDrag} onPointerUp={endOverlayTimeDrag} onPointerCancel={endOverlayTimeDrag} className="absolute bottom-0 right-0 top-0 w-2 cursor-ew-resize touch-none bg-amber-400/50 hover:bg-amber-400" />
      </div>;
    })}
    {items.length === 0 && <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-xs text-slate-600">{t('studio.empty.videoLane')}</div>}
  </div></div></React.Fragment>;
})}

            <div className="mt-1.5 flex min-h-[84px] w-full items-stretch">
              <div
                data-lane-controls="true"
                onClick={() => setFocusedLaneId('main')}
                className={`sticky left-0 z-30 flex w-[52px] shrink-0 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-l-lg border px-1 py-1.5 transition-all duration-150 ${
                  focusedLaneId === 'main'
                    ? 'border-cyan-400/90 border-l-[3px] border-l-cyan-300 bg-gradient-to-r from-[#144b6b] via-[#0e2f4f] to-[#0a2038] shadow-[0_0_16px_rgba(34,211,238,0.32),6px_0_14px_rgba(2,6,23,0.9)]'
                    : 'border-slate-800 bg-[#07111f] hover:border-slate-700 hover:bg-[#0b192c] shadow-[6px_0_14px_rgba(2,6,23,0.85)]'
                }`}
              >
                <div className="flex flex-col items-center leading-none">
                  <div className="flex items-center gap-1">
                    <span className={`text-[12px] font-black tracking-wide ${focusedLaneId === 'main' ? 'text-white drop-shadow-[0_0_8px_rgba(34,211,238,0.9)]' : 'text-slate-400'}`}>V1</span>
                    {focusedLaneId === 'main' && (
                      <span className="h-2 w-2 shrink-0 rounded-full bg-cyan-300 shadow-[0_0_8px_rgba(34,211,238,1)] ring-2 ring-cyan-400/40" />
                    )}
                  </div>
                  <span className="mt-0.5 rounded bg-cyan-500/15 px-1 py-0.5 text-[7px] font-bold tracking-wider text-cyan-300">BASE</span>
                </div>
                <button type="button" onClick={(e) => { e.stopPropagation(); addTimelineLane('video'); }} className="flex h-6 w-9 items-center justify-center rounded-md border border-cyan-500/30 bg-cyan-500/10 text-[9px] font-bold text-cyan-200 transition hover:border-cyan-400 hover:bg-cyan-500/25" title="Agregar pista de video superpuesto">+V2</button>
              </div>
              <div data-lanerow="video:main" className={`relative z-10 my-auto h-[calc(4rem*var(--tz,1))] flex-none cursor-grab active:cursor-grabbing rounded-r-lg border-y border-r transition-colors lg:h-20 ${crossConvert?.kind === 'toMain' ? 'border-cyan-300 bg-cyan-400/25 ring-2 ring-cyan-300 shadow-[0_0_22px_rgba(34,211,238,0.45)]' : focusedLaneId === 'main' ? 'border-cyan-500/30 bg-slate-800/45' : 'border-slate-800/90 bg-slate-900/30'}`} style={{ width: timelineContentWidth }}>
              {crossConvert?.kind === 'toMain' && (<div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center px-2"><span className="truncate rounded-md border border-cyan-300 bg-slate-950/92 px-2.5 py-1 text-[10px] font-black text-cyan-200 shadow-[0_4px_16px_rgba(0,0,0,0.7)]">⇧ soltá acá para volverlo clip principal de V1</span></div>)}
           {clips.map((c, i) => {
                const hasTransition = c.transition && c.transition.type !== 'none' && i < clips.length - 1;
                return (
                  <React.Fragment key={c.id}>
                    <div draggable={false} data-timeline-event="true" data-clip-item={`clip:${c.id}`} onPointerDown={(e) => startMoveDrag(e, c)} onPointerMove={moveMoveDrag} onPointerUp={endMoveDrag} onPointerCancel={endMoveDrag} style={{ left: videoStarts[i] * pps, width: Math.max(effLen(c) * pps - 2, 8) }} className={`absolute bottom-1 top-1 select-none touch-none overflow-hidden rounded-md border px-2 py-1 ${draggingId === c.id ? 'cursor-grabbing border-cyan-300 bg-cyan-500/30 opacity-60 ring-2 ring-cyan-300' : isEventSelected(c.id) ? 'cursor-grab border-violet-400 bg-violet-500/20 ring-1 ring-violet-400' : i === activeIndex ? 'cursor-grab border-cyan-400 bg-cyan-500/20' : 'cursor-grab border-slate-600 bg-gradient-to-br from-cyan-500/10 to-violet-500/10'}`}>
                                            <ClipFilmstrip clip={c} trackStart={videoStarts[i]} pps={pps} scrollRef={timelineScrollRef} />
<div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-slate-950/70 via-slate-950/25 to-slate-950/70" />
{blendLen(i) > 0 && (
  <div className="pointer-events-none absolute bottom-0 right-0 top-0 border-l border-dashed border-violet-300/70"
    style={{ width: `${(blendLen(i) / effLen(c)) * 100}%`, background: 'repeating-linear-gradient(-45deg, rgba(167,139,250,0.38) 0 5px, rgba(167,139,250,0.10) 5px 10px)' }} />
)}
{blendLen(i - 1) > 0 && (
  <div className="pointer-events-none absolute bottom-0 left-0 top-0 border-r border-dashed border-cyan-300/70"
    style={{ width: `${(blendLen(i - 1) / effLen(c)) * 100}%`, background: 'repeating-linear-gradient(-45deg, rgba(34,211,238,0.32) 0 5px, rgba(34,211,238,0.10) 5px 10px)' }} />
)}
                      <p className="relative truncate text-xs font-semibold text-cyan-200 drop-shadow">{c.name}{c.muted && ' 🔇'}</p>
{!c.url && (<span className="absolute right-1 top-1 rounded bg-rose-500/85 px-1 py-0.5 text-[8px] font-black text-white">{PJ.badgeOffline}</span>)}
                      <p className="relative text-[10px] text-slate-400 drop-shadow">{effLen(c).toFixed(1)}s{c.speed !== 1 && ` · ${c.speed}x`}{c.rotate !== 0 && ` · ${c.rotate}°`}</p>
                      <div onPointerDown={(e) => startTrimDrag(e, c, 'start')} onPointerMove={moveTrimDrag} onPointerUp={endTrimDrag} onPointerCancel={endTrimDrag} className="absolute bottom-0 left-0 top-0 w-2 cursor-ew-resize touch-none bg-cyan-400/40 transition-colors hover:bg-cyan-400" title="Recortar inicio" />
                      <div onPointerDown={(e) => startTrimDrag(e, c, 'end')} onPointerMove={moveTrimDrag} onPointerUp={endTrimDrag} onPointerCancel={endTrimDrag} className="absolute bottom-0 right-0 top-0 w-2 cursor-ew-resize touch-none bg-cyan-400/40 transition-colors hover:bg-cyan-400" title="Recortar final" />
                    <OverlayEnvelope item={c} pps={pps} family="clip" span={(c.trimEnd - c.trimStart) / (c.speed || 1)} xfadeDur={hasTransition ? (c.transition?.duration ?? 0) : 0} /></div>
                    {i < clips.length - 1 && (
<div className="absolute z-20" style={{ left: videoStarts[i + 1] * pps - 12, top: '50%' }}>
<button
onPointerDown={(e) => e.stopPropagation()}
onClick={(e) => {
e.stopPropagation();
setTransitionPicker(i);
}}
data-timeline-ui="true" className={`flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full border-2 text-xs font-bold transition-all hover:scale-125 ${
hasTransition
? 'border-violet-300 bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white shadow-lg shadow-violet-500/60 ring-2 ring-violet-400/40'
: 'border-slate-600 bg-slate-800 text-slate-400 hover:border-violet-400 hover:text-violet-400'
}`}
title={hasTransition ? `${TRANSITION_TYPES.find((x) => x.id === c.transition?.type) ? t('studio.trans.' + c.transition!.type) : c.transition?.type} · clic para editar` : 'Agregar transición'}>
<IconSparkles className="h-3 w-3" />
</button>
{hasTransition && pps >= 20 && (
<span className="pointer-events-none absolute left-1/2 top-3.5 w-max max-w-[84px] -translate-x-1/2 truncate rounded-md border border-violet-400/40 bg-slate-950/90 px-1.5 py-0.5 text-center text-[8px] font-semibold text-violet-200 backdrop-blur-sm">
{TRANSITION_TYPES.find((x) => x.id === c.transition?.type) ? t('studio.trans.' + c.transition!.type) : c.transition?.type}
</span>
)}
</div>
)}
                  </React.Fragment>
                );
              })}
              <div data-timeline-ui="true" onClick={() => fileInputRef.current?.click()} style={{ left: projectDuration * pps + 4, width: 150 }} className="absolute bottom-1 top-1 flex cursor-pointer items-center justify-center rounded-md border border-dashed border-slate-600 text-xs text-slate-500 transition-colors hover:border-cyan-400 hover:text-cyan-400">{t('studio.empty.addClip')}</div>
              {clips.length === 0 && (<div className="pointer-events-none absolute inset-0 flex items-center justify-center text-xs text-slate-600">{t('studio.empty.mainLane')}</div>)}
              </div>
            </div>
            {laneList('audio').map((lane) => {
              const items = audioTracks.filter((track) => (track.laneId || 'audio-1') === lane.id);
              const dp = dropPreview?.laneKey === `audio:${lane.id}` ? dropPreview : null;
              const isFocused = focusedLaneId === lane.id;
              return <React.Fragment key={lane.id}><div className="mt-1 flex min-h-[52px] w-full items-stretch">{renderLaneControls(lane)}<div data-lanerow={`audio:${lane.id}`} className={`relative z-10 flex-none self-stretch cursor-grab active:cursor-grabbing rounded-r-lg border-y border-r transition-colors min-h-[52px] h-[calc(3.25rem*var(--tz,1))] lg:h-12 ${dp ? 'border-green-400/80 bg-green-500/15' : lane.muted ? 'border-slate-700/60 bg-slate-900/30 opacity-50' : isFocused ? 'border-cyan-500/25 bg-slate-800/35' : 'border-slate-800/80 bg-slate-900/20'}`} style={{ width: timelineContentWidth }}>
                {items.map((track) => {
                  const isSelected = isEventSelected(track.id); const g = trackGeom(track); const linked = !!linkedInfo(track);
                  const width = g.duration * pps; const left = g.start * pps;
                  const isDraggingThis = dropPreview !== null && isSelected;
                  return <div key={track.id} className="pointer-events-none absolute inset-0">
                    <div draggable={false} data-timeline-event="true" data-clip-item={`audio:${track.id}`} onPointerDown={(e) => startOverlayTimeDrag(e, track.id, 'audio', linked ? 'lane' : 'move')} onPointerMove={moveOverlayTimeDrag} onPointerUp={endOverlayTimeDrag} onPointerCancel={endOverlayTimeDrag} style={{ left, width }} className={`pointer-events-auto bottom-1 top-1 ` +`absolute select-none touch-none overflow-hidden rounded-md border px-2 transition-transform ${isDraggingThis ? 'z-40 scale-[1.02] cursor-grabbing border-green-300 bg-green-500/30 ring-2 ring-cyan-300 shadow-[0_8px_24px_rgba(0,0,0,0.75)]' : linked ? 'z-10 cursor-grab border-green-400/40 bg-green-500/5' : isSelected ? 'z-20 cursor-grab border-green-400 bg-green-500/20 ring-1 ring-green-400' : 'z-10 cursor-grab border-green-400/60 bg-green-500/10'}`} title={linked ? '🔗 Vinculado: sigue al video · arrastrá vertical para cambiar de pista' : 'Shift + clic para selección múltiple · arrastrá para mover'}>
                      <WaveformCanvas id={track.id} offset={g.offset} duration={g.duration} sourceDuration={track.duration} assetKey={track.assetId} peaks={track.peaks} width={width} selected={isSelected} speed={g.speed || 1} trackStart={g.start} scrollRef={timelineScrollRef} />
{(() => { const vol = track.muted ? 0 : clamp(track.volume ?? 1, 0, 1); const gainTop = (1 - vol) * 100; return (
<div className="pointer-events-none absolute left-0 right-0 z-20" style={{ top: `calc(${gainTop}% - ${(1 - vol) * 2}px)` }}>
<div className={cx('h-[2px] w-full', track.muted ? 'bg-rose-400 shadow-[0_0_6px_rgba(251,113,133,0.8)]' : 'bg-green-400 shadow-[0_0_7px_rgba(74,222,128,0.9)]')} />
</div>
); })()}

                      {track.sourceVideoId && <button onPointerDown={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); toggleRelease(track.id); }} className="absolute right-1 top-0.5 z-20 rounded px-1 text-[11px] transition-colors hover:bg-slate-800" title={linked ? 'Liberar audio (edición independiente)' : 'Re-vincular al video'}>{linked ? '🔒' : '🔓'}</button>}
                      <p className="relative z-10 truncate pr-5 text-[10px] font-semibold text-green-200 drop-shadow">🎵 {track.name}{linked ? ' 🔗' : track.sourceVideoId ? ' (video)' : ''}</p>
                      {!linked && <div onPointerDown={(e) => startOverlayTimeDrag(e, track.id, 'audio', 'start')} onPointerMove={moveOverlayTimeDrag} onPointerUp={endOverlayTimeDrag} onPointerCancel={endOverlayTimeDrag} className="absolute bottom-0 left-0 top-0 w-1.5 cursor-ew-resize touch-none bg-green-400/50 hover:bg-green-400" />}
                      {!linked && <div onPointerDown={(e) => startOverlayTimeDrag(e, track.id, 'audio', 'end')} onPointerMove={moveOverlayTimeDrag} onPointerUp={endOverlayTimeDrag} onPointerCancel={endOverlayTimeDrag} className="absolute bottom-0 right-0 top-0 w-1.5 cursor-ew-resize touch-none bg-green-400/50 hover:bg-green-400" />}
                    </div>
                  </div>;
                })}
                {items.length === 0 && <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-xs text-slate-600">{t('studio.empty.audioLane')}</div>}
              </div></div></React.Fragment>;
            })}
            <div ref={playheadLineRef} className="pointer-events-none absolute bottom-0 top-0 z-20" style={{ left: timelineGutterWidth }}>
              <div className="h-full w-px bg-cyan-400" />
            </div>
          </div>
        </div>
      </div>
      {/* ===== GRILLA DE IMPORTS MÓVIL ===== */}
         
      <div className="mb-2 flex flex-wrap items-center gap-2"><EnvelopeToggle /></div>
<p className="hidden shrink-0 text-center text-[11px] text-slate-600 lg:block">
        Shift + clic = selección múltiple · Arrastrá clips seleccionados para moverlos juntos · Arrastrá el fondo vacío con el mouse = desplazarte por la timeline · Ruedita = zoom · Ctrl+Z deshacer · Espacio = play/pausa · ←/→ = frame a frame (mantener apretado = avance lento) · Tu proyecto se autoguarda en este navegador · Supr = eliminar seleccionado · ✨ entre clips = transición · 🟢 Previsualizar = verlas en el preview · 💾 el .cpedia embebe los medios generados (🧬 títulos, openings, stickers) para que no se pierdan al mudar de navegador
      </p>
    </div>
  );
}