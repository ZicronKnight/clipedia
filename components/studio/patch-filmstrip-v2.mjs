import fs from 'node:fs';

const CANDIDATES = [
  'components/studio/Studio.tsx',
  'src/components/studio/Studio.tsx',
  'src/components/Studio.tsx',
  'src/pages/Studio.tsx',
  'Studio.tsx',
];

const targetPath = process.argv[2] || CANDIDATES.find((p) => fs.existsSync(p));
if (!targetPath || !fs.existsSync(targetPath)) {
  console.error('❌ No se encontró Studio.tsx. Pasa la ruta: node patch-filmstrip-v2.mjs components/studio/Studio.tsx');
  process.exit(1);
}

// Si existe .bak y el archivo actual está roto por el parche anterior, restaurar primero
const backupPath = targetPath + '.bak';
let src = fs.readFileSync(targetPath, 'utf8');
if (src.includes('});, [scrollRef]);') && fs.existsSync(backupPath)) {
  console.log('♻️ Restaurando desde ' + backupPath + ' antes de parchear...');
  src = fs.readFileSync(backupPath, 'utf8');
} else if (!fs.existsSync(backupPath)) {
  fs.writeFileSync(backupPath, src, 'utf8');
  console.log('💾 Respaldo guardado en:', backupPath);
}

const original = src;

const helperBlock = `function findClosestCachedFrame(assetId: string, targetFrame: number, maxDeltaFrames = 90): string | null {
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

// Localizar el bloque exacto de ClipFilmstrip desde su declaración hasta el siguiente componente/función de nivel superior
const startRegex = /(?:const|function)\s+ClipFilmstrip\b/;
const startMatch = startRegex.exec(src);
if (!startMatch) {
  console.error('❌ No se encontró ClipFilmstrip en ' + targetPath);
  process.exit(1);
}

const startIdx = startMatch.index;

// El siguiente bloque en Studio.tsx comienza justo antes de `const clipStartPx` o antes del componente contenedor del clip
// Buscamos el cierre real del componente ClipFilmstrip rastreando llaves ignorando strings, templates y comentarios
function findComponentEnd(code, fromIdx) {
  // Encontrar la llave de apertura del cuerpo de la función
  const arrowIdx = code.indexOf('=>', fromIdx);
  let bodyStart = -1;
  if (arrowIdx !== -1 && arrowIdx - fromIdx < 300) {
    // Si es `=> (` o `=> {`
    let j = arrowIdx + 2;
    while (j < code.length && /\s/.test(code[j])) j++;
    if (code[j] === '{') {
      bodyStart = j;
    } else if (code[j] === '(') {
      // Arrow function con retorno implícito `=> (...)`
      let pDepth = 0;
      for (let i = j; i < code.length; i++) {
        if (code[i] === '(') pDepth++;
        else if (code[i] === ')') {
          pDepth--;
          if (pDepth === 0) {
            let k = i + 1;
            if (code[k] === ')') k++;
            if (code[k] === ';') k++;
            return k;
          }
        }
      }
    }
  }
  if (bodyStart === -1) {
    const fnParenClose = code.indexOf(')', fromIdx);
    bodyStart = code.indexOf('{', fnParenClose !== -1 ? fnParenClose : fromIdx);
  }

  let depth = 0;
  let inSingle = false;
  let inDouble = false;
  let inTemplate = false;
  let inLineComment = false;
  let inBlockComment = false;

  for (let i = bodyStart; i < code.length; i++) {
    const ch = code[i];
    const next = code[i + 1];

    if (inLineComment) {
      if (ch === '\n') inLineComment = false;
      continue;
    }
    if (inBlockComment) {
      if (ch === '*' && next === '/') {
        inBlockComment = false;
        i++;
      }
      continue;
    }
    if (inSingle) {
      if (ch === '\\') { i++; continue; }
      if (ch === "'") inSingle = false;
      continue;
    }
    if (inDouble) {
      if (ch === '\\') { i++; continue; }
      if (ch === '"') inDouble = false;
      continue;
    }
    if (inTemplate) {
      if (ch === '\\') { i++; continue; }
      if (ch === '`') inTemplate = false;
      continue;
    }

    if (ch === '/' && next === '/') { inLineComment = true; i++; continue; }
    if (ch === '/' && next === '*') { inBlockComment = true; i++; continue; }
    if (ch === "'") { inSingle = true; continue; }
    if (ch === '"') { inDouble = true; continue; }
    if (ch === '`') { inTemplate = true; continue; }

    if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) {
        let end = i + 1;
        while (end < code.length && (code[end] === ')' || code[end] === ';')) {
          end++;
        }
        return end;
      }
    }
  }
  return -1;
}

const endIdx = findComponentEnd(src, startIdx);
if (endIdx === -1) {
  console.error('❌ No se pudo encontrar el cierre del bloque ClipFilmstrip.');
  process.exit(1);
}

const oldBlock = src.slice(startIdx, endIdx);
console.log('🔎 Bloque original detectado (' + oldBlock.length + ' chars).');

// Extraer la firma original de props para mantener compatibilidad 100% con los callers existentes
const sigMatch = oldBlock.match(/(?:const|function)\s+ClipFilmstrip[^{=]*?(?:=>|\{)/s);
const originalSignature = sigMatch ? sigMatch[0] : '';
console.log('📌 Firma detectada:', originalSignature.replace(/\s+/g, ' ').slice(0, 120));

// Detectar nombres de props usadas en el componente original
const hasTrackStart = /\btrackStart\b/.test(originalSignature);
const hasTrimStart = /\btrimStart\b/.test(originalSignature);
const hasDuration = /\bduration\b/.test(originalSignature);
const hasScrollRef = /\bscrollRef\b/.test(originalSignature);
const hasWidthPx = /\bwidthPx\b/.test(originalSignature);

const newClipFilmstrip = `${src.includes('findClosestCachedFrame') ? '' : helperBlock + '\n'}const ClipFilmstrip = React.memo(function ClipFilmstrip(props: any) {
  const { clip, pps } = props;
  const duration = props.duration ?? clip.duration ?? 0;
  const trimStart = props.trimStart ?? clip.trimStart ?? clip.offset ?? 0;
  const widthPx = props.widthPx ?? Math.max(1, duration * pps);
  const heightPx = props.heightPx ?? 54;

  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const [renderTick, setRenderTick] = React.useState(0);

  const thumbWidth = 96;
  const count = Math.max(1, Math.ceil(widthPx / thumbWidth));
  const rawStep = count > 0 ? duration / count : 1;
  const quantStep = quantizeThumbStep(rawStep);
  const thumbUrl = typeof previewSrc === 'function' ? previewSrc(clip) : clip.url;

  const slots = React.useMemo(() => {
    const list: { x: number; targetFrame: number; sourceTime: number }[] = [];
    for (let i = 0; i < count; i++) {
      const relTime = i * rawStep;
      const quantizedRel = Math.floor(relTime / quantStep) * quantStep;
      const sourceTime = Math.max(0, trimStart + quantizedRel);
      const targetFrame = Math.round(sourceTime * STUDIO_FPS);
      list.push({ x: i * thumbWidth, targetFrame, sourceTime });
    }
    return list;
  }, [trimStart, count, rawStep, quantStep]);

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

src = src.slice(0, startIdx) + newClipFilmstrip + src.slice(endIdx);

fs.writeFileSync(targetPath, src, 'utf8');
console.log('✅ Parche v2 aplicado limpio en:', targetPath);
