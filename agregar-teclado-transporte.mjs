// agregar-teclado-transporte.mjs — Espacio play/pausa · ←/→ frame a frame con pulso lento al mantener
import fs from 'node:fs';

const P = 'components/studio/Studio.tsx';
if (!fs.existsSync(P)) { console.error('❌ No existe ' + P); process.exit(1); }
let s = fs.readFileSync(P, 'utf8');

if (s.includes('STUDIO_FPS')) { console.log('ℹ️ Ya estaba aplicado. Nada que hacer.'); process.exit(0); }
fs.writeFileSync(P + '.bak-teclado', s);

const balance = (x) => (x.match(/\{/g) || []).length - (x.match(/\}/g) || []).length;
const antes = balance(s);

const unica = (ancla) => {
  const n = s.split(ancla).length - 1;
  if (n !== 1) { console.error('❌ Ancla no única (' + n + '): ' + ancla.slice(0, 70)); process.exit(1); }
};

/* 1 · Constantes de frame (el proyecto compone a 30 fps, igual que el export) */
const A1 = 'const DEFAULT_PPS = 60;';
unica(A1);
s = s.replace(A1, A1 + `
// ===== EDICIÓN FINA POR TECLADO =====
// Un frame del proyecto = 1/30 s (mismo FPS con el que se compone y exportar).
// Mantener la flecha NO usa el auto-repeat del sistema operativo: arrancamos
// un pulso propio, lento y constante, para que el avance fino sea predecible.
const STUDIO_FPS = 30;
const FRAME_STEP = 1 / STUDIO_FPS;
const FRAME_HOLD_DELAY_MS = 320; // espera antes de entrar en avance continuo
const FRAME_HOLD_MS = 90;        // ~11 frames/segundo: lento y controlable
`);

/* 2 · Handler de teclado de transporte, montado una sola vez */
const A2 = 'async function addFiles(list: FileList | File[]) {';
unica(A2);
const BLOQUE = `  // ===== TECLADO DE TRANSPORTE: Espacio = play/pausa · ←/→ = frame a frame =====
  // Se monta una sola vez y lee todo por refs: los cambios de selección no
  // reinician el pulso de una flecha que esté mantenida.
  const transportBlockedRef = useRef(false);
  transportBlockedRef.current = Boolean(
    showExportModal || subtitleFor || subtitleStudioOpen || silenceFor ||
    mediaLibOpen || commentStudioOpen || transitionPicker !== null ||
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

`;
s = s.replace(A2, BLOQUE + A2);

/* 3 · Ayuda visible: los atajos nuevos quedan escritos donde ya viven los demás */
const A3 = '· Ctrl+Z deshacer ·';
unica(A3);
s = s.replace(A3, '· Ctrl+Z deshacer · Espacio = play/pausa · ←/→ = frame a frame (mantener apretado = avance lento) ·');

/* Verificación: nada de lo existente se perdió y el bloque quedó balanceado */
const problems = [];
if (balance(s) !== antes) problems.push('llaves desbalanceadas');
if (!s.includes('function togglePlay()')) problems.push('se perdió togglePlay');
if (!s.includes('const seek = useCallback(')) problems.push('se perdió seek');
if ((s.match(/const STUDIO_FPS = 30;/g) || []).length !== 1) problems.push('STUDIO_FPS duplicado o ausente');
if ((s.match(/const onKeyDown = \(e: KeyboardEvent\) => \{/g) || []).length !== 1) problems.push('handler duplicado o ausente');
if (!s.includes("e.key === 'ArrowLeft'")) problems.push('faltan las flechas');
if (!s.includes("e.code === 'Space'")) problems.push('falta Espacio');
if (!s.includes('Espacio = play/pausa')) problems.push('falta la ayuda visible');
if (problems.length) {
  console.error('❌ NO se escribió nada:'); problems.forEach((p) => console.error('   · ' + p));
  process.exit(1);
}

fs.writeFileSync(P, s);
console.log('✅ Espacio = play/pausa · ←/→ = un frame (1/30 s) · mantener = pulso lento de ~11 frames/s');
console.log('   Se pausa al mover frame, se ignora dentro de inputs y con modales abiertos,');
console.log('   y el pulso se corta al soltar, al perder foco o al ocultar la pestaña.');
console.log('📦 Backup:', P + '.bak-teclado');
console.log('\n▶️  npm run build');
console.log('   git add components/studio/Studio.tsx && git commit -m "Editor: Espacio play/pausa y flechas frame a frame con avance lento" && git push');