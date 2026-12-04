// ai-sin-conteo.mjs — la divulgación declara la propiedad del catálogo, no un conteo que envejece
import fs from 'node:fs';
const P = 'lib/i18n/ai-dict.ts';
if (!fs.existsSync(P)) { console.error('❌ No existe ' + P); process.exit(1); }
let s = fs.readFileSync(P, 'utf8');

const CAMBIOS = [
  // lead EN: "fixed" implicaba conteo congelado
  ['to pre-produce the fixed clip catalog before publication', 'to pre-produce the clip catalog before publication'],
  // es
  ['Una biblioteca de stock: un catálogo fijo de 50 clips terminados que licenciás para tus proyectos.',
   'Una biblioteca de stock: un catálogo cerrado de clips terminados que licenciás para tus proyectos.'],
  ['La galería es un catálogo fijo de 50 clips: no crece con pedidos de usuarios.',
   'La galería sólo muestra clips pre-producidos: no crece con pedidos de usuarios ni genera nada a pedido.'],
  // en
  ['A stock-footage library: a fixed catalog of 50 finished clips you license for your projects.',
   'A stock-footage library: a closed catalog of finished clips you license for your projects.'],
  ['The gallery is a fixed catalog of 50 clips: it does not grow with user requests.',
   'The gallery only shows pre-produced clips: it does not grow with user requests and generates nothing on demand.'],
  // pt
  ['Uma biblioteca de stock: um catálogo fixo de 50 clipes prontos que você licencia para seus projetos.',
   'Uma biblioteca de stock: um catálogo fechado de clipes prontos que você licencia para seus projetos.'],
  ['A galeria é um catálogo fixo de 50 clipes: não cresce com pedidos de usuários.',
   'A galeria só mostra clipes pré-produzidos: não cresce com pedidos de usuários nem gera nada sob demanda.'],
  // ja
  ['ストックフッテージライブラリ:プロジェクト用にライセンスする、完成済みクリップ50点の固定カタログ。',
   'ストックフッテージライブラリ:プロジェクト用にライセンスする、完成済みクリップのクローズドカタログ。'],
  ['ギャラリーはクリップ50点の固定カタログ:ユーザーの要求では増えません。',
   'ギャラリーは事前制作済みクリップのみを表示:ユーザーの要求では増えず、オンデマンド生成も行いません。'],
];

fs.writeFileSync(P + '.bak-conteo', s);
let n = 0;
for (const [a, b] of CAMBIOS) {
  if (!s.includes(a)) { console.error('❌ Ancla no encontrada (¿ya aplicado?): ' + a.slice(0, 60)); process.exit(1); }
  s = s.split(a).join(b); n++;
}
if (/50 clips|50 clipes|50点|de 50/.test(s)) { console.error('❌ Quedó un conteo hardcoded. NO se escribió.'); process.exit(1); }
fs.writeFileSync(P, s);
console.log('✅ ' + n + ' reemplazos: la divulgación ya no depende del tamaño del catálogo');
console.log('📦 Backup:', P + '.bak-conteo');
console.log('\n▶️  npm run build');
console.log('   git add lib/i18n/ai-dict.ts && git commit -m "Divulgacion IA: propiedad del catalogo, no conteo" && git push');