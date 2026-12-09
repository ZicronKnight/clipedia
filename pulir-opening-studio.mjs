// pulir-opening-studio.mjs — Opening Studio: export cancelable, roundRect a prueba de navegadores, Escape
import fs from 'node:fs';

const P = 'components/studio/OpeningStudio.tsx';
if (!fs.existsSync(P)) { console.error('❌ No existe ' + P); process.exit(1); }
let s = fs.readFileSync(P, 'utf8');

if (s.includes('exportCancelRef')) { console.log('ℹ️ Ya estaba aplicado.'); process.exit(0); }
fs.writeFileSync(P + '.bak-opening', s);

const bal = (x) => (x.match(/\{/g) || []).length - (x.match(/\}/g) || []).length;
const antes = bal(s);

/* 1 · roundRect propio: ctx.roundRect no existe en Safari viejo y tira TypeError */
const A1 = 'function drawDiagonalShards(';
if (s.split(A1).length - 1 !== 1) { console.error('❌ Ancla drawDiagonalShards no única.'); process.exit(1); }
s = s.replace(A1, `function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number | number[]
) {
  const raw = Array.isArray(r) ? Number(r[0]) || 0 : Number(r) || 0;
  const rr = Math.max(0, Math.min(raw, Math.min(Math.abs(w), Math.abs(h)) / 2));
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.arcTo(x + w, y, x + w, y + rr, rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.arcTo(x + w, y + h, x + w - rr, y + h, rr);
  ctx.lineTo(x + rr, y + h);
  ctx.arcTo(x, y + h, x, y + h - rr, rr);
  ctx.lineTo(x, y + rr);
  ctx.arcTo(x, y, x + rr, y, rr);
  ctx.closePath();
}
${A1}`);

const nRound = s.split('ctx.roundRect(').length - 1;
if (nRound < 1) { console.error('❌ No hay llamadas ctx.roundRect para reemplazar.'); process.exit(1); }
s = s.split('ctx.roundRect(').join('roundRectPath(ctx, ');

/* 2 · Export con cancelación, limpieza de rAF y aviso honesto si la pestaña se oculta */
const iStart = s.indexOf('const handleExport');
const iEnd = s.indexOf('const inputCls');
if (iStart < 0 || iEnd < 0 || iEnd <= iStart) { console.error('❌ No ubico el bloque handleExport.'); process.exit(1); }

const NUEVO = `const exportCancelRef = useRef(false);
  const exportRafRef = useRef<number | null>(null);

  const cancelOpeningExport = () => { exportCancelRef.current = true; };

  // Escape cierra el estudio; durante un render, Escape cancela ese render.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (busy) { exportCancelRef.current = true; return; }
      onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [busy, onClose]);

  useEffect(() => () => {
    exportCancelRef.current = true;
    if (exportRafRef.current !== null) cancelAnimationFrame(exportRafRef.current);
  }, []);

  const handleExport = async () => {
    const canvas = canvasRef.current;
    if (!canvas || busy) return;
    if (typeof MediaRecorder === "undefined" || !canvas.captureStream) {
      setError("Tu navegador no soporta exportación directa. Probá con Chrome o Edge.");
      return;
    }
    const mime = ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"].find((m) =>
      MediaRecorder.isTypeSupported(m)
    );
    if (!mime) { setError("No se encontró un códec WebM compatible."); return; }

    exportCancelRef.current = false;
    setError("");
    setPlaying(false);
    setTime(0);
    setBusy(true);
    setProgress(0);

    let stream: MediaStream | null = null;
    let rec: MediaRecorder | null = null;
    let settled = false;

    const stopLoop = () => {
      if (exportRafRef.current !== null) {
        cancelAnimationFrame(exportRafRef.current);
        exportRafRef.current = null;
      }
    };
    const releaseTracks = () => { stream?.getTracks().forEach((t) => t.stop()); };
    const finish = (msg?: string) => {
      if (settled) return;
      settled = true;
      stopLoop();
      releaseTracks();
      setBusy(false);
      if (msg) setError(msg);
    };

    try {
      renderAt(0, true);
      stream = canvas.captureStream(30);
      rec = new MediaRecorder(stream, {
        mimeType: mime,
        videoBitsPerSecond: Math.min(36_000_000, Math.max(10_000_000, outW * outH * 0.007)),
      });
      const chunks: BlobPart[] = [];
      rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
      rec.onerror = () => finish("Error al renderizar la intro.");
      rec.onstop = () => {
        if (settled) return;
        settled = true;
        stopLoop();
        releaseTracks();
        setBusy(false);
        if (exportCancelRef.current) { setProgress(0); setError("Exportación cancelada."); return; }
        const blob = new Blob(chunks, { type: mime });
        setProgress(100);
        if (blob.size) onExport(blob, duration, outW, outH);
        else setError("El video exportado quedó vacío.");
      };
      rec.start(200);

      const startedAt = performance.now();
      const step = () => {
        exportRafRef.current = null;
        if (exportCancelRef.current) { try { rec?.stop(); } catch { finish("Exportación cancelada."); } return; }
        // En segundo plano el navegador congela rAF y el WebM saldría con huecos.
        if (document.visibilityState === "hidden") {
          try { rec?.stop(); } catch { finish(); }
          exportCancelRef.current = true;
          setError("La pestaña pasó a segundo plano y el render se detuvo. Volvé a generar la intro con esta pestaña visible.");
          return;
        }
        const elapsed = (performance.now() - startedAt) / 1000;
        if (elapsed >= duration) {
          renderAt(duration, true);
          setProgress(100);
          try { rec?.stop(); } catch { finish(); }
          return;
        }
        renderAt(elapsed, true);
        setProgress(Math.min(99, Math.round((elapsed / duration) * 100)));
        exportRafRef.current = requestAnimationFrame(step);
      };
      exportRafRef.current = requestAnimationFrame(step);
    } catch (e) {
      finish(e instanceof Error ? e.message : "No se pudo exportar el video.");
    }
  };

  `;
s = s.slice(0, iStart) + NUEVO + s.slice(iEnd);

/* 3 · Botón Cancelar visible durante el render */
const A3 = '<span>🚀</span>';
const i3 = s.indexOf(A3);
if (i3 < 0) { console.error('❌ No ubico el botón Generar Intro.'); process.exit(1); }
const iClose = s.indexOf('</button>', i3);
if (iClose < 0) { console.error('❌ No ubico el cierre del botón Generar Intro.'); process.exit(1); }
const at = iClose + '</button>'.length;
s = s.slice(0, at) + `
             {busy && (
               <button
                 type="button"
                 onClick={cancelOpeningExport}
                 className="shrink-0 rounded-xl border border-rose-400/50 bg-rose-500/10 px-4 py-2.5 text-xs font-black text-rose-200 transition hover:bg-rose-500/20 sm:py-3"
               >
                 Cancelar
               </button>
             )}` + s.slice(at);

/* Verificación */
const problems = [];
if (bal(s) !== antes) problems.push('llaves desbalanceadas');
if ((s.match(/function roundRectPath\(/g) || []).length !== 1) problems.push('roundRectPath duplicado');
if (s.includes('ctx.roundRect(')) problems.push('quedó ctx.roundRect nativo');
if ((s.match(/const handleExport = async/g) || []).length !== 1) problems.push('handleExport duplicado');
if (!s.includes('const inputCls')) problems.push('se perdió inputCls');
if (!s.includes('cancelOpeningExport')) problems.push('falta el cancelador');
if (!s.includes('renderCompositionFrame')) problems.push('se perdió el renderer');
if (!s.includes('export function OpeningStudio')) problems.push('se perdió el export del componente');
if (problems.length) {
  console.error('❌ NO se escribió nada:'); problems.forEach((p) => console.error('   · ' + p));
  process.exit(1);
}

fs.writeFileSync(P, s);
console.log('✅ Opening Studio pulido:');
console.log('   · roundRect propio (' + nRound + ' llamadas) → no revienta en Safari viejo');
console.log('   · Export con Cancelar + Escape, rAF y tracks siempre liberados');
console.log('   · Si la pestaña se oculta, corta y avisa en vez de entregar un WebM con huecos');
console.log('📦 Backup:', P + '.bak-opening');
console.log('\n▶️  npm run build');