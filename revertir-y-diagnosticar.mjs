// revertir-y-diagnosticar.mjs — restaura los .bak-badge y muestra dónde viven realmente los strings
import fs from 'node:fs';
import path from 'node:path';

/* 1 · Revertir: cada archivo con .bak-badge vuelve a su contenido previo */
let restored = 0;
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', '.next', '.git'].includes(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (p.endsWith('.bak-badge')) {
      const target = p.slice(0, -'.bak-badge'.length);
      fs.writeFileSync(target, fs.readFileSync(p, 'utf8'));
      restored++;
      console.log('  ✅ restaurado ' + target.replace(/\\/g, '/'));
    }
  }
})('.');
if (!restored) console.log('  ⚠️ no encontré ningún .bak-badge');

/* 2 · Verificar que no quedó ninguna sentencia pegada */
const MARCAS = ['curado por Clipedia', 'curated by Clipedia', 'curada pelo Clipedia', 'Clipediaがキュレーション'];
let leftovers = 0;
(function walk2(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', '.next', '.git'].includes(e.name) || /\.bak-/.test(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk2(p);
    else if (/\.tsx?$/.test(e.name) && MARCAS.some((m) => fs.readFileSync(p, 'utf8').includes(m))) {
      leftovers++;
      console.log('  ⚠️ sigue teniendo la sentencia: ' + p.replace(/\\/g, '/'));
    }
  }
})('.');
console.log(leftovers === 0 ? '  ✅ cero sentencias de divulgación pegadas por error' : '  ❌ quedan ' + leftovers);

/* 3 · Diagnóstico: dónde viven REALMENTE el badge y los subtítulos del hero */
console.log('\n═══ LÍNEAS CON ROYALTY (badge) ═══');
(function walk3(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', '.next', '.git'].includes(e.name) || /\.bak-/.test(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk3(p);
    else if (/\.tsx?$/.test(e.name) && /^(lib|components|app)[\\/]/.test(p.replace(/\\/g, '/'))) {
      fs.readFileSync(p, 'utf8').split(/\r?\n/).forEach((l, n) => {
        if (/ROYALTY/i.test(l)) console.log('  ' + p.replace(/\\/g, '/') + ':' + (n + 1) + ' | ' + l.trim().slice(0, 130));
      });
    }
  }
})('.');

console.log('\n═══ LÍNEAS DE SUBTÍTULO (sin subir / without uploading / …) ═══');
(function walk4(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', '.next', '.git'].includes(e.name) || /\.bak-/.test(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk4(p);
    else if (/\.tsx?$/.test(e.name) && /^(lib|components|app)[\\/]/.test(p.replace(/\\/g, '/'))) {
      fs.readFileSync(p, 'utf8').split(/\r?\n/).forEach((n2, n) => {
        if (/sin subir nada|without uploading|sem subir|アップロード/.test(n2)) console.log('  ' + p.replace(/\\/g, '/') + ':' + (n + 1) + ' | ' + n2.trim().slice(0, 130));
      });
    }
  }
})('.');

console.log('\n▶️  npm run build   (para confirmar que el sitio volvió a su estado sano)');