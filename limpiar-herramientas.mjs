// limpiar-herramientas.mjs — Herramientas = sólo Creator Tools; audio al Inspector
import fs from 'node:fs';
import path from 'node:path';

const P = 'components/studio/Studio.tsx';
if (!fs.existsSync(P)) { console.error('❌ No existe ' + P); process.exit(1); }
let s = fs.readFileSync(P, 'utf8');
if (s.includes('/* herramientas-limpias */')) { console.log('ℹ️ Ya estaba aplicado.'); process.exit(0); }

const bal = (x, a, b) => (x.match(new RegExp('\\' + a, 'g')) || []).length - (x.match(new RegExp('\\' + b, 'g')) || []).length;
const b0 = bal(s, '{', '}'), p0 = bal(s, '(', ')');
fs.writeFileSync(P + '.bak-tools', s);
const hechos = [];

/* ── 1 · Fuera la grilla Copiar / Duplicar / Pegar ── */
{
  const from = s.indexOf("t('studio.tools.openingPlus')");
  const searchFrom = from >= 0 ? from : s.indexOf('setMediaLibOpen(true)');
  const gi = s.indexOf('grid grid-cols-3 gap-1.5 pt-1', searchFrom);
  if (gi < 0) { console.error('❌ No ubico la grilla de copiar/pegar. NO se tocó nada.'); process.exit(1); }
  const start = s.lastIndexOf('<div', gi);
  const end = s.indexOf('</div>', gi) + '</div>'.length;
  s = s.slice(0, start) + '/* herramientas-limpias */' + s.slice(end);
  hechos.push('grilla Copiar/Duplicar/Pegar retirada');
}

/* ── 2 · Fuera los bloques por selección (dividir / eliminar / audio / mute) ── */
{
  const RE = /\{propsTab\s*===\s*['"]herramientas['"]\s*&&\s*selected\w+\s*&&\s*\(\s*<>[\s\S]*?<\/>\s*\)\s*\}/g;
  const n = (s.match(RE) || []).length;
  if (n === 0) { console.error('❌ No ubico los bloques por selección. NO se tocó nada.'); process.exit(1); }
  s = s.replace(RE, '');
  hechos.push(n + ' bloques por selección retirados de Herramientas');
}

/* ── 3 · Inspector de CLIP: el ruteo de audio vuelve a su casa ── */
{
  const marker = 'En timeline: {effLen(selectedClip)';
  const mi = s.indexOf(marker);
  if (mi < 0) { console.error('❌ No ubico el inspector de clip. NO se tocó nada.'); process.exit(1); }
  const pStart = s.lastIndexOf('<p', mi);
  const BLOQUE = `{selectedClip.hasAudio !== false && (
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
            `;
  s = s.slice(0, pStart) + BLOQUE + s.slice(pStart);
  hechos.push('ruteo de audio del clip → Inspector');
}

/* ── 4 · Inspector de SUPERPOSICIÓN: mute de la capa ── */
{
  const marker = 'empieza en {selectedVo.offset';
  const mi = s.indexOf(marker);
  if (mi < 0) { console.error('❌ No ubico el inspector de superposición. NO se tocó nada.'); process.exit(1); }
  const pStart = s.lastIndexOf('<p', mi);
  const BLOQUE = `<button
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
            `;
  s = s.slice(0, pStart) + BLOQUE + s.slice(pStart);
  hechos.push('mute de capa → Inspector');
}

/* ── 5 · El aviso "seleccioná un bloque" ya no aplica a Herramientas ── */
{
  const RE = /\{!selectedClip\s*&&\s*!selectedImage\s*&&\s*!selectedText\s*&&\s*!selectedAudio\s*&&\s*!selectedVo\s*&&\s*\(/;
  if (RE.test(s)) {
    s = s.replace(RE, (m) => m.replace('{', "{propsTab !== 'herramientas' && "));
    hechos.push('aviso de selección oculto en Herramientas');
  }
}

/* ── Verificación estructural ── */
const problems = [];
if (bal(s, '{', '}') !== b0) problems.push('llaves desbalanceadas');
if (bal(s, '(', ')') !== p0) problems.push('paréntesis desbalanceados');
if (!s.includes('CREATOR_TOOLS') && !s.includes("t('studio.tools.comments')")) problems.push('se perdieron las Creator Tools');
if (!s.includes('cycleClipAudio(selectedClip)')) problems.push('se perdió el ruteo de audio');
if ((s.match(/cycleClipAudio\(selectedClip\)/g) || []).length !== 1) problems.push('ruteo de audio duplicado');
if (s.includes("t('studio.tools.splitHere')")) problems.push('quedó Dividir en Herramientas');
if (s.includes("t('studio.tools.delClip')")) problems.push('quedó Eliminar en Herramientas');
if (problems.length) {
  console.error('❌ NO se escribió nada:'); problems.forEach((p) => console.error('   · ' + p));
  process.exit(1);
}
fs.writeFileSync(P, s);

/* ── 6 · La descripción de la pestaña cuenta lo que ahora hay ── */
const DESC = {
  es: 'Herramientas de creación: comentarios, medios e intros.',
  en: 'Creation tools: comments, media and intros.',
  pt: 'Ferramentas de criação: comentários, mídia e intros.',
  ja: '制作ツール:コメント・メディア・イントロ。',
};
let dicts = 0;
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', '.next', '.git'].includes(e.name) || /\.bak-/.test(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.tsx?$/.test(e.name)) {
      const before = fs.readFileSync(p, 'utf8');
      if (!/toolsD/.test(before)) continue;
      const out = before.replace(/(['"]?toolsD['"]?\s*:\s*)(['"])([^'"]*)\2/g, (m, key, q, val) => {
        const lang = /[ァ-ヾ一-龯]/.test(val) ? 'ja' : /Ações|Ferramentas|mídia/i.test(val) ? 'pt' : /Actions|tools:/i.test(val) ? 'en' : 'es';
        return key + q + DESC[lang] + q;
      });
      if (out !== before) {
        fs.writeFileSync(p + '.bak-tools', before);
        fs.writeFileSync(p, out);
        dicts++;
        hechos.push('descripción de pestaña actualizada en ' + p.replace(/\\/g, '/'));
      }
    }
  }
})('lib/i18n');

console.log('═══ HERRAMIENTAS LIMPIAS ═══');
hechos.forEach((h) => console.log('  ✅ ' + h));
if (!dicts) console.log('  ℹ️ No encontré toolsD en lib/i18n (la descripción queda como estaba)');
console.log('\n   Herramientas = Clipedia Creator Tools, nada más.');
console.log('   Dividir sigue en la barra de transporte, Ctrl+B y el menú contextual.');
console.log('   Copiar/Pegar/Duplicar siguen en Ctrl+C/V/D y el menú contextual.');
console.log('📦 Backup:', P + '.bak-tools');
console.log('\n▶️  npm run build');
console.log('   git add . && git commit -m "Herramientas: solo Creator Tools; audio al Inspector" && git push');