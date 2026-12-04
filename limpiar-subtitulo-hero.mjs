// limpiar-subtitulo-hero.mjs — devuelve el subtítulo del hero a su largo original; el badge nuevo se queda
import fs from 'node:fs';
const D = 'lib/i18n/dictionaries.ts';
let s = fs.readFileSync(D, 'utf8');

const NOTES = [
  ' Metraje producido con herramientas de IA generativa y curado por Clipedia; licencia royalty-free para uso comercial.',
  ' Footage produced with generative AI tools and curated by Clipedia; royalty-free license for commercial use.',
  ' Metragem produzida com ferramentas de IA generativa e curada pelo Clipedia; licença royalty-free para uso comercial.',
  ' 映像は生成AIツールで制作され、Clipediaがキュレーション。商業利用可能なロイヤリティフリーライセンス。',
];

let removed = 0;
for (const n of NOTES) {
  const c = s.split(n).length - 1;
  if (c) { s = s.split(n).join(''); removed += c; }
}
if (removed !== 4) {
  console.error('❌ Esperaba quitar 4 sentencias y encontré ' + removed + '. NO se escribió nada.');
  process.exit(1);
}
fs.writeFileSync(D + '.bak-subtitulo', fs.readFileSync(D, 'utf8'));
fs.writeFileSync(D, s);

const badges = (s.match(/badge:\s*'✨ (Videos royalty-free|Royalty-free stock video|Vídeos royalty-free|ロイヤリティフリー動画)/g) || []).length;
console.log('✅ 4 subtítulos del hero restaurados a su largo original');
console.log('✅ badge con beneficio intacto: ' + badges + '/4');
console.log('\n▶️  npm run build');
console.log('   git add lib/i18n/dictionaries.ts && git commit -m "Hero limpio: divulgacion IA vive en Terminos, no en el escaparate" && git push');