// reposicionar-badge-ia.mjs — el badge abre con el beneficio; la divulgación de IA baja a una línea
import fs from 'node:fs';
import path from 'node:path';

const BADGE = {
  es: 'VIDEOS ROYALTY-FREE · 1080p/4K',
  en: 'ROYALTY-FREE STOCK VIDEO · 1080p/4K',
  pt: 'VÍDEOS ROYALTY-FREE · 1080p/4K',
  ja: 'ロイヤルティーフリー動画 · 1080p/4K',
};
const NOTE = {
  es: ' Metraje producido con herramientas de IA generativa y curado por Clipedia; licencia royalty-free para uso comercial.',
  en: ' Footage produced with generative AI tools and curated by Clipedia; royalty-free license for commercial use.',
  pt: ' Metragem produzida com ferramentas de IA generativa e curada pelo Clipedia; licença royalty-free para uso comercial.',
  ja: ' 映像は生成AIツールで制作され、Clipediaがキュレーション。商業利用可能なロイヤルティーフリーライセンス。',
};

const langDe = (old) => {
  if (/[ァ-ヾ]/.test(old)) return 'ja';
  if (/METRAGEM/i.test(old)) return 'pt';
  if (/METRAJE/i.test(old)) return 'es';
  return 'en';
};

let badges = 0, notes = 0;
const tocados = new Set();

(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', '.next', '.git'].includes(e.name) || /\.bak-/.test(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.tsx?$/.test(e.name)) {
      let s = fs.readFileSync(p, 'utf8');
      const before = s;

      // 1 · Badge: valor citado que diga ROYALTY-FREE en mayúsculas Y mencione IA/AI
      s = s.replace(/(['"`])([^'"`\n]*ROYALTY-FREE[^'"`\n]*)\1/g, (m, q, old) => {
        if (!/\bIA\b|\bAI\b/.test(old)) return m;           // ya es el nuevo, u otro string
        badges++;
        return q + BADGE[langDe(old)] + q;
      });

      // 2 · Subtítulo del hero: agregar la línea de divulgación al final de su valor
      s = s.replace(/(['"`])([^'"`\n]*(?:sin subir nada|without uploading|sem subir|アップロード)[^'"`\n]*)\1/g, (m, q, old) => {
        if (/generativ|generativa|生成AI/.test(old)) return m; // ya agregada
        const lang = /[ァ-ヾ]/.test(old) ? 'ja' : /sem subir/.test(old) ? 'pt' : /without uploading/.test(old) ? 'en' : 'es';
        notes++;
        return q + old + NOTE[lang] + q;
      });

      if (s !== before) {
        fs.writeFileSync(p + '.bak-badge', before);
        fs.writeFileSync(p, s);
        tocados.add(p.replace(/\\/g, '/'));
      }
    }
  }
})('lib/i18n');

console.log('═══ REPOSICIONAMIENTO ═══');
[...tocados].forEach((t) => console.log('  ✅ ' + t));
console.log('   badges reemplazados: ' + badges + ' · líneas de divulgación agregadas: ' + notes);
if (badges < 4 || notes < 4) {
  console.log('\n⚠️  Esperaba 4 y 4. Si algún idioma quedó afuera, pegame las líneas');
  console.log('   del diccionario del home que contengan "ROYALTY" o el subtítulo del hero.');
}
console.log('\n▶️  npm run build && git add . && git commit -m "Hero: beneficio primero, divulgacion IA en linea secundaria" && git push');