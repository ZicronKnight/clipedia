// plus-sin-beta-y-opening.mjs — fuera el cartel de beta privada + Opening Studio en las tarjetas Plus
import fs from 'node:fs';
import path from 'node:path';

const BETA = /beta\s+privada|beta\s+privado|private\s+beta|限定ベータ|プライベートベータ/i;
const hechos = [], avisos = [];
const archivos = [];

(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', '.next', '.git', 'public'].includes(e.name) || /\.bak/.test(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.(ts|tsx)$/.test(e.name)) archivos.push(p);
  }
})('.');

const norm = (p) => p.replace(/\\/g, '/').replace(/^\.\//, '');
const bal = (x, a, b) => (x.match(new RegExp('\\' + a, 'g')) || []).length - (x.match(new RegExp('\\' + b, 'g')) || []).length;

/* ── helpers de estructura ── */
function cierreDe(src, openStart, tag) {
  const re = new RegExp('<' + tag + '(?=[\\s>/])|</' + tag + '\\s*>', 'g');
  re.lastIndex = openStart;
  let depth = 0, m;
  while ((m = re.exec(src))) {
    if (m[0][1] === '/') { depth--; if (depth === 0) return m.index + m[0].length; }
    else depth++;
  }
  return -1;
}
function envolvente(src, idx, tags) {
  let mejor = null;
  for (const tag of tags) {
    const re = new RegExp('<' + tag + '(?=[\\s>/])', 'g');
    const opens = [];
    let m;
    while ((m = re.exec(src)) && m.index < idx) opens.push(m.index);
    for (let i = opens.length - 1; i >= 0; i--) {
      const fin = cierreDe(src, opens[i], tag);
      if (fin > idx) {
        const span = { ini: opens[i], fin, tag };
        if (!mejor || (span.fin - span.ini) < (mejor.fin - mejor.ini)) mejor = span;
        break;
      }
    }
  }
  return mejor;
}
const chunkOk = (s) => bal(s, '{', '}') === 0 && bal(s, '(', ')') === 0 && bal(s, '[', ']') === 0;

/* ═══ 1 · Claves del dict whose valor es el cartel de beta ═══ */
const clavesBeta = new Set();
for (const p of archivos) {
  if (!norm(p).startsWith('lib/i18n/')) continue;
  const s = fs.readFileSync(p, 'utf8');
  for (const m of s.matchAll(/'([\w.]+)'\s*:\s*'([^']*)'/g)) if (BETA.test(m[2])) clavesBeta.add(m[1]);
  for (const m of s.matchAll(/'([\w.]+)'\s*:\s*`([^`]*)`/g)) if (BETA.test(m[2])) clavesBeta.add(m[1]);
}

/* ═══ 2 · Quitar el bloque JSX del cartel ═══ */
const objetivoBeta = archivos.filter((p) => /plus|Plus|Billing|Checkout/i.test(norm(p)) && !norm(p).startsWith('lib/i18n/'));
for (const p of objetivoBeta) {
  let s = fs.readFileSync(p, 'utf8');
  const original = s;
  let quitados = 0;
  for (let vuelta = 0; vuelta < 6; vuelta++) {
    const agujas = [...clavesBeta];
    let idx = -1;
    const lit = s.search(BETA);
    if (lit >= 0) idx = lit;
    else {
      for (const k of agujas) {
        const i = s.indexOf("'" + k + "'");
        if (i >= 0) { idx = i; break; }
      }
    }
    if (idx < 0) break;
    const env = envolvente(s, idx, ['p', 'div', 'section', 'aside', 'li']);
    if (!env) { avisos.push(norm(p) + ': cartel detectado sin bloque JSX envolvente'); break; }
    const chunk = s.slice(env.ini, env.fin);
    if (!chunkOk(chunk)) { avisos.push(norm(p) + ': bloque desbalanceado, no se tocó'); break; }
    let ini = env.ini;
    while (ini > 0 && /[ \t]/.test(s[ini - 1])) ini--;
    let fin = env.fin;
    if (s[fin] === '\n') fin++;
    s = s.slice(0, ini) + s.slice(fin);
    quitados++;
  }
  if (quitados) {
    fs.writeFileSync(p + '.bak-plus', original);
    fs.writeFileSync(p, s);
    hechos.push(norm(p) + ' · ' + quitados + ' bloque(s) de beta privada retirado(s)');
  }
}

/* ═══ 3 · Claves de beta que ya nadie referencia ═══ */
for (const p of archivos) {
  if (!norm(p).startsWith('lib/i18n/')) continue;
  let s = fs.readFileSync(p, 'utf8');
  const original = s;
  let n = 0;
  for (const k of clavesBeta) {
    const usado = archivos.some((q) => norm(q).startsWith('lib/i18n/') ? false : fs.readFileSync(q, 'utf8').includes("'" + k + "'"));
    if (usado) continue;
    const par = new RegExp("\\s*'" + k.replace(/\./g, '\\.') + "'\\s*:\\s*(?:'[^']*'|`[^`]*`)\\s*,?", 'g');
    s = s.replace(par, (m) => { n++; return m.trim().endsWith(',') ? '' : ''; });
  }
  if (n) { fs.writeFileSync(p + '.bak-plus', original); fs.writeFileSync(p, s); hechos.push(norm(p) + ' · ' + n + ' clave(s) de beta eliminada(s)'); }
}

/* ═══ 4 · Opening Studio junto a Subtitle Studio ═══ */
const aOpening = (t) => t.replace(/Subtitle\s*Studio/g, 'Opening Studio').replace(/16(?=\s*(?:presets|プリセット|preselecciones))/g, '25');

for (const p of archivos) {
  const n = norm(p);
  if (!/plus/i.test(n)) continue;
  let s = fs.readFileSync(p, 'utf8');
  const original = s;
  let agregados = 0;
  const vistos = new Set();

  for (let vuelta = 0; vuelta < 12; vuelta++) {
    let objetivo = null;
    const re = /Subtitle\s*Studio/g;
    let m;
    while ((m = re.exec(s))) {
      if (vistos.has(m.index)) continue;
      const linea = s.slice(s.lastIndexOf('\n', m.index) + 1, s.indexOf('\n', m.index) < 0 ? s.length : s.indexOf('\n', m.index));
      if (/Opening\s*Studio/.test(linea)) { vistos.add(m.index); continue; }
      objetivo = m.index; break;
    }
    if (objetivo === null) break;
    vistos.add(objetivo);

    const env = envolvente(s, objetivo, ['li', 'div', 'p', 'span']);
    const literal = s.slice(Math.max(0, objetivo - 220), objetivo + 220).match(/'([^']*Subtitle\s*Studio[^']*)'/);
    const dict = s.slice(Math.max(0, objetivo - 260), objetivo + 260).match(/'([\w.]+)'\s*:\s*'([^']*Subtitle\s*Studio[^']*)'/);

    if (env && env.fin - env.ini < 900 && chunkOk(s.slice(env.ini, env.fin))) {
      const chunk = s.slice(env.ini, env.fin);
      if (!/Opening\s*Studio/.test(chunk)) {
        const clon = aOpening(chunk);
        s = s.slice(0, env.fin) + '\n' + ' '.repeat(env.ini - (s.lastIndexOf('\n', env.ini) + 1)) + clon + s.slice(env.fin);
        agregados++;
        continue;
      }
    }
    if (dict) {
      const claveNueva = dict[1] + '_opening';
      if (!s.includes("'" + claveNueva + "'")) {
        const par = "'" + dict[1] + "': '" + dict[2] + "'";
        const i = s.indexOf(par);
        if (i >= 0) {
          const fin = i + par.length;
          const coma = s[fin] === ',';
          const ins = (coma ? ',' : '') + "\n  '" + claveNueva + "': '" + aOpening(dict[2]) + "'";
          s = s.slice(0, fin) + ins + s.slice(fin + (coma ? 1 : 0));
          agregados++;
          for (const q of archivos) {
            if (norm(q).startsWith('lib/i18n/')) continue;
            let t = fs.readFileSync(q, 'utf8');
            if (!t.includes("'" + dict[1] + "'")) continue;
            const arr = new RegExp("'" + dict[1].replace(/\./g, '\\.') + "'(\\s*,)");
            if (arr.test(t) && !t.includes("'" + claveNueva + "'")) {
              const o = t;
              t = t.replace(arr, "'" + dict[1] + "', '" + claveNueva + "'$1");
              fs.writeFileSync(q + '.bak-plus', o);
              fs.writeFileSync(q, t);
              hechos.push(norm(q) + ' · clave Opening agregada al listado');
            }
          }
          continue;
        }
      }
    }
    if (literal) {
      const txt = literal[1];
      const i = s.indexOf("'" + txt + "'", objetivo - 220);
      if (i >= 0) {
        const fin = i + txt.length + 2;
        const coma = s[fin] === ',';
        s = s.slice(0, fin) + (coma ? ',' : '') + " '" + aOpening(txt) + "'" + s.slice(fin + (coma ? 1 : 0));
        agregados++;
        continue;
      }
    }
    avisos.push(n + ': ocurrencia de Subtitle Studio sin patrón reconocible (línea ' + (s.slice(0, objetivo).split('\n').length) + ')');
  }

  if (agregados) {
    fs.writeFileSync(p + '.bak-plus', original);
    fs.writeFileSync(p, s);
    hechos.push(n + ' · Opening Studio agregado ' + agregados + ' vez/veces');
  }
}

/* ═══ 5 · Verificación ═══ */
console.log('═══ APLICADO ═══');
hechos.forEach((h) => console.log('  ✅ ' + h));
if (avisos.length) { console.log('\n═══ AVISOS ═══'); avisos.forEach((a) => console.log('  ⚠️ ' + a)); }

console.log('\n═══ BETA PRIVADA RESTANTE ═══');
let quedan = 0;
for (const p of archivos) {
  const s = fs.readFileSync(p, 'utf8');
  s.split(/\r?\n/).forEach((l, i) => {
    if (BETA.test(l)) { quedan++; console.log('  ⚠️ ' + norm(p) + ':' + (i + 1) + ' | ' + l.trim().slice(0, 120)); }
  });
}
if (!quedan) console.log('  ✅ Ninguna: el cartel de beta privada ya no existe.');

console.log('\n═══ OPENING STUDIO EN /plus ═══');
for (const p of archivos) {
  if (!/plus/i.test(norm(p))) continue;
  const s = fs.readFileSync(p, 'utf8');
  const n = (s.match(/Opening\s*Studio/g) || []).length;
  if (n) console.log('  ✅ ' + norm(p) + ' · ' + n + ' mención(es)');
}

console.log('\n▶️  npm run build');