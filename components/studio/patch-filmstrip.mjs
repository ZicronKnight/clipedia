import fs from 'node:fs';
import path from 'node:path';

const CANDIDATES = [
  'src/components/Studio.tsx',
  'src/pages/Studio.tsx',
  'src/Studio.tsx',
  'Studio.tsx',
];

const targetPath = process.argv[2] || CANDIDATES.find((p) => fs.existsSync(p));
if (!targetPath || !fs.existsSync(targetPath)) {
  console.error('❌ No se encontró Studio.tsx. Pasa la ruta como argumento: node patch-filmstrip.mjs ruta/a/Studio.tsx');
  process.exit(1);
}

let src = fs.readFileSync(targetPath, 'utf8');
const original = src;

// 1. Helpers para búsqueda de frame vecino más cercano y cuantización de tiempo
const helperBlock = `function findClosestCachedFrame(assetId: string, targetFrame: number, maxDeltaFrames = 60): string | null {
  const exact = getCachedFilmstripFrame(filmstripFrameKey(assetId, targetFrame));
  if (exact) return exact;
  for (let d = 1; d <= maxDeltaFrames; d++) {
    const plus = getCachedFilmstripFrame(filmstripFrameKey(assetId, targetFrame + d));
    if (plus) return plus;
    const minus = getCachedFilmstripFrame(filmstripFrameKey(assetId, targetFrame - d));
    if (minus) return minus;
  }
  return null;
}

function quantizeThumbStep(rawStep: number): number {
  if (rawStep >= 2) return Math.max(2, Math.round(rawStep));
  if (rawStep >= 1) return 1;
  if (rawStep >= 0.5) return 0.5;
  if (rawStep >= 0.25) return 0.25;
  if (rawStep >= 0.1) return 0.1;
  return Math.max(1 / STUDIO_FPS, rawStep);
}
`;

const anchorRegex = /(function\s+ClipFilmstrip\b|const\s+ClipFilmstrip\s*=)/;
if (!anchorRegex.test(src)) {
  console.error('❌ No se encontró la definición de ClipFilmstrip en ' + targetPath);
  process.exit(1);
}

if (!src.includes('findClosestCachedFrame')) {
  src = src.replace(anchorRegex, helperBlock + '\n$1');
}

// 2. Reemplazar el cuerpo de ClipFilmstrip con versión cuantizada + fallback inmediato + proxy + debounce + Canvas único
const newClipFilmstrip = `const ClipFilmstrip: React.FC<{
  clip: TimelineClip;
  pps: number;
  widthPx: number;
  heightPx?: number;
}> = React.memo(({ clip, pps, widthPx, heightPx = 54 }) => {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const [renderTick, setRenderTick] = React.useState(0);

  const thumbWidth = 96;
  const count = Math.max(1, Math.ceil(widthPx / thumbWidth));
  const rawStep = count > 0 ? clip.duration / count : 1;
  const quantStep = quantizeThumbStep(rawStep);
  const thumbUrl = typeof previewSrc === 'function' ? previewSrc(clip) : clip.url;

  const slots = React.useMemo(() => {
    const list: { x: number; targetFrame: number; sourceTime: number }[] = [];
    const offset = clip.trimStart ?? 0;
    for (let i = 0; i < count; i++) {
      const relTime = i * rawStep;
      const quantizedRel = Math.floor(relTime / quantStep) * quantStep;
      const sourceTime = Math.max(0, offset + quantizedRel);
      const targetFrame = Math.round(sourceTime * STUDIO_FPS);
      list.push({ x: i * thumbWidth, targetFrame, sourceTime });
    }
    return list;
  }, [clip.trimStart, count, rawStep, quantStep]);

  // Pintado inmediato en Canvas usando frames cacheados o vecinos más cercanos
  React.useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.max(1, Math.round(widthPx * dpr));
    const targetH = Math.max(1, Math.round(heightPx * dpr));
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, widthPx, heightPx);

    const imageCache = new Map<string, HTMLImageElement>();
    for (const slot of slots) {
      const dataUrl = findClosestCachedFrame(clip.assetId, slot.targetFrame, 90);
      if (!dataUrl) continue;
      let img = imageCache.get(dataUrl);
      if (!img) {
        img = new Image();
        img.src = dataUrl;
        imageCache.set(dataUrl, img);
      }
      if (img.complete && img.naturalWidth > 0) {
        ctx.drawImage(img, slot.x, 0, thumbWidth, heightPx);
      } else {
        img.onload = () => {
          ctx.drawImage(img!, slot.x, 0, thumbWidth, heightPx);
        };
      }
    }
  }, [clip.assetId, slots, widthPx, heightPx, renderTick]);

  // Solicitud debounced (130 ms) para refinar frames exactos sin saturar al hacer zoom
  React.useEffect(() => {
    const token = { cancelled: false };
    const timer = window.setTimeout(() => {
      if (token.cancelled) return;
      const uniqueFrames = new Map<number, number>();
      for (const s of slots) {
        const key = filmstripFrameKey(clip.assetId, s.targetFrame);
        if (!getCachedFilmstripFrame(key) && !uniqueFrames.has(s.targetFrame)) {
          uniqueFrames.set(s.targetFrame, s.sourceTime);
        }
      }
      if (uniqueFrames.size === 0) return;

      (async () => {
        for (const [targetFrame, sourceTime] of uniqueFrames.entries()) {
          if (token.cancelled) break;
          await requestFilmstripFrame(clip.assetId, thumbUrl, sourceTime, targetFrame, token);
          if (!token.cancelled) {
            setRenderTick((t) => (t + 1) % 100000);
          }
        }
      })();
    }, 130);

    return () => {
      token.cancelled = true;
      window.clearTimeout(timer);
    };
  }, [clip.assetId, thumbUrl, slots]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        width: widthPx,
        height: heightPx,
        display: 'block',
        pointerEvents: 'none',
      }}
    />
  );
});`;

// Intentar localizar el bloque completo de ClipFilmstrip mediante conteo de llaves
const startIdx = src.search(anchorRegex);
if (startIdx !== -1) {
  let braceStart = src.indexOf('{', startIdx);
  // Si empieza con const ClipFilmstrip: React.FC<{...}> = ..., saltar el tipo genérico
  const eqIdx = src.indexOf('=>', startIdx);
  if (eqIdx !== -1) {
    braceStart = src.indexOf('{', eqIdx);
  }
  let depth = 0;
  let endIdx = -1;
  for (let i = braceStart; i < src.length; i++) {
    if (src[i] === '{') depth++;
    else if (src[i] === '}') {
      depth--;
      if (depth === 0) {
        endIdx = i + 1;
        if (src[endIdx] === ')') endIdx++;
        if (src[endIdx] === ';') endIdx++;
        break;
      }
    }
  }

  if (endIdx !== -1) {
    src = src.slice(0, startIdx) + newClipFilmstrip + src.slice(endIdx);
  } else {
    console.warn('⚠️ No se pudo delimitar el cierre de ClipFilmstrip automáticamente.');
  }
}

// 3. Asegurar que requestFilmstripFrame también acepte proxy URLs si antes filtraba
src = src.replace(
  /requestFilmstripFrame\(\s*clip\.assetId\s*,\s*clip\.url\s*,/g,
  'requestFilmstripFrame(clip.assetId, typeof previewSrc === "function" ? previewSrc(clip) : clip.url,'
);

if (src === original) {
  console.log('ℹ️ No se realizaron cambios (puede que el parche ya esté aplicado o la firma difiera).');
} else {
  const backupPath = targetPath + '.bak';
  fs.writeFileSync(backupPath, original, 'utf8');
  fs.writeFileSync(targetPath, src, 'utf8');
  console.log('✅ Parche aplicado correctamente a:', targetPath);
  console.log('💾 Respaldo guardado en:', backupPath);
}
