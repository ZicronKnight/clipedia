// conectar-tu-plan-account.mjs — el tile "Tu plan" del menú de usuario → /account
import fs from 'node:fs';
const P = 'components/SiteHeader.tsx';
if (!fs.existsSync(P)) { console.error('❌ No existe ' + P); process.exit(1); }
let s = fs.readFileSync(P, 'utf8');
if (s.includes('href="/account"')) { console.log('ℹ️ Ya apuntaba a /account.'); process.exit(0); }

function balancedEnd(str, openIdx, tag) {
  const re = new RegExp('<' + tag + '(?=[\\s>/])|</' + tag + '>', 'g');
  re.lastIndex = openIdx;
  let depth = 0, m;
  while ((m = re.exec(str))) {
    if (m[0][1] === '/') { depth--; if (depth === 0) return m.index + m[0].length; }
    else {
      const gt = str.indexOf('>', m.index);
      if (gt > -1 && str[gt - 1] === '/') continue; // autocerrado no suma
      depth++;
    }
  }
  return -1;
}
function containerOf(str, innerIdx) {
  const re = /<(Link|a|div|button|section|article)\b[^>]*?>/g;
  let best = null, m;
  while ((m = re.exec(str))) {
    if (m.index >= innerIdx) break;
    if (/\/>$/.test(m[0])) continue;
    const end = balancedEnd(str, m.index, m[1]);
    if (end > innerIdx && (!best || m.index > best.start)) best = { start: m.index, end, tag: m[1], open: m[0] };
  }
  return best;
}

// El tile del plan es el contenedor chico que muestra el estado (isPlus / plan).
const candidatos = new Map();
const reIs = /isPlus|plan\.plan|status\.active/g;
let m;
while ((m = reIs.exec(s))) {
  const c = containerOf(s, m.index);
  if (!c) continue;
  const body = s.slice(c.start, c.end);
  if (body.length > 900) continue;              // demasiado grande = no es un tile
  if (!/t\(/.test(body)) continue;              // sin texto traducido = no es tile de UI
  if (/Cambiar foto|cuota|quota/i.test(body)) continue;
  candidatos.set(c.start, c);
}

if (candidatos.size !== 1) {
  console.error('❌ Detección no única (' + candidatos.size + ' candidatos). NO se tocó nada.');
  console.error('   Contexto de isPlus/plan para cerrarlo a mano:');
  s.split(/\r?\n/).forEach((l, n) => {
    if (/isPlus|plan\.plan/.test(l)) console.log((n + 1) + ' | ' + l.trim().slice(0, 140));
  });
  process.exit(1);
}

const c = [...candidatos.values()][0];
fs.writeFileSync(P + '.bak-tuplan', s);
let open = c.open;
let closeTag = '</' + c.tag + '>';

if (/href=/.test(open)) {
  open = open.replace(/href=\{?["'][^"']*["']\}?/, 'href="/account"');
} else {
  open = open
    .replace(/^<(div|button|section|article)\b/, '<Link')
    .replace(/\s+onClick=\{[^}]*\}(?=[\s>])/, '')
    .replace(/^<Link/, '<Link href="/account"');
  closeTag = '</Link>';
}
s = s.slice(0, c.start) + open + s.slice(c.start + c.open.length, c.end - ('</' + c.tag + '>').length) + closeTag + s.slice(c.end);

const problems = [];
if (!s.includes('href="/account"')) problems.push('no quedó el href a /account');
if ((s.match(/<Link\b/g) || []).length !== (s.match(/<\/Link>/g) || []).length + (s.match(/<Link\b[^>]*\/>/g) || []).length) problems.push('tags Link desbalanceados');
if (!/import Link/.test(s)) problems.push('falta import de Link');
if (problems.length) {
  console.error('❌ NO se escribió nada:'); problems.forEach((p) => console.error('   · ' + p));
  process.exit(1);
}
fs.writeFileSync(P, s);
console.log('✅ Tile "Tu plan" → /account');
console.log('📦 Backup:', P + '.bak-tuplan');
console.log('▶️  npm run build');