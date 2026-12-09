// limpiar-paddle-restante.mjs — inventario total + textos legales coherentes con Freemius
import fs from 'node:fs';
import path from 'node:path';

const hechos = [], avisos = [];

// Código de integración: se conserva tal cual (Paddle sigue como riel dormido).
const CODIGO_INTOCABLE = new Set([
  'lib/paddle.ts',
  'lib/plan.ts',
  'components/PlusCheckoutButton.tsx',
  'components/BillingContent.tsx',
  'app/api/webhooks/paddle/route.ts',
  'app/api/billing/cancel/route.ts',
].map((p) => p.replace(/\//g, path.sep)));

// Archivos de contenido donde sí se reemplaza el nombre del procesador.
const esTextoLegal = (p) => {
  const n = p.replace(/\\/g, '/');
  return n.startsWith('lib/i18n/') || n === 'lib/legal.ts' || n === 'components/LegalRich.tsx';
};

const todos = [];
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', '.next', '.git', 'public'].includes(e.name) || /\.bak/.test(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.(ts|tsx|mdx?)$/.test(e.name)) todos.push(p);
  }
})('.');

/* ═══ 1 · Inventario ═══ */
console.log('═══ INVENTARIO DE MENCIONES ═══');
let visibles = 0, codigo = 0;
for (const p of todos) {
  const norm = p.replace(/^\.[\\/]/, '');
  const lineas = fs.readFileSync(p, 'utf8').split(/\r?\n/);
  lineas.forEach((l, i) => {
    if (!/paddle/i.test(l)) return;
    const tipo = CODIGO_INTOCABLE.has(norm) ? 'CÓDIGO (se conserva)' : esTextoLegal(norm) ? 'TEXTO (se corrige)' : 'REVISAR';
    if (tipo === 'CÓDIGO (se conserva)') codigo++;
    else visibles++;
    console.log('  [' + tipo + '] ' + norm.replace(/\\/g, '/') + ':' + (i + 1) + ' | ' + l.trim().slice(0, 120));
  });
}
if (!visibles && !codigo) console.log('  (ninguna)');

/* ═══ 2 · Corrección de textos ═══ */
const REEMPLAZOS = [
  ['Paddle.com Market Ltd', 'Freemius, Inc.'],
  ['Paddle.com Market Limited', 'Freemius, Inc.'],
  ['paddle.com/privacy', 'freemius.com/privacy'],
  ['Paddle.com', 'Freemius'],
  ['paddle.com', 'freemius.com'],
  ['Paddle', 'Freemius'],
];
for (const p of todos) {
  const norm = p.replace(/^\.[\\/]/, '');
  if (!esTextoLegal(norm) || CODIGO_INTOCABLE.has(norm)) continue;
  const before = fs.readFileSync(p, 'utf8');
  let s = before;
  for (const [a, b] of REEMPLAZOS) s = s.split(a).join(b);
  if (s !== before) {
    fs.writeFileSync(p + '.bak-paddle', before);
    fs.writeFileSync(p, s);
    hechos.push(norm.replace(/\\/g, '/') + ' · nombre del procesador actualizado');
  }
}

/* ═══ 3 · Terms: cláusula de pagos exigida por Freemius ═══ */
{
  const P = 'lib/i18n/terms-dict.ts';
  if (!fs.existsSync(P)) avisos.push('no existe ' + P);
  else {
    const before = fs.readFileSync(P, 'utf8');
    let s = before;
    const CLAUSULAS = [
      ["{ t: 'Ley aplicable'", 'Pagos y facturación', 'Las compras las gestiona Freemius, Inc., nuestro comerciante registrado (merchant of record), que procesa el pago, emite la facturación y liquida los impuestos de venta aplicables. Cada compra queda también sujeta a los términos de Freemius que se muestran en el checkout. Clipedia sigue siendo responsable de proporcionar el producto y su soporte según estos términos.'],
      ["{ t: 'Governing law'", 'Payments and billing', 'Purchases are handled by Freemius, Inc., our Merchant of Record, which manages payment processing, billing, and applicable sales taxes. Purchases are also subject to the Freemius terms presented at checkout. We remain responsible for providing the product and product support under these Terms.'],
      ["{ t: 'Lei aplicável'", 'Pagamentos e faturamento', 'As compras são processadas pela Freemius, Inc., nosso merchant of record, que gerencia o processamento do pagamento, o faturamento e os impostos de venda aplicáveis. As compras também estão sujeitas aos termos da Freemius apresentados no checkout. A Clipedia continua responsável por fornecer o produto e o suporte segundo estes termos.'],
      ["{ t: '準拠法'", '決済と請求', '購入はMerchant of RecordであるFreemius, Inc.が処理し、決済処理・請求・適用される消費税の精算を担当します。購入にはチェックアウトで提示されるFreemiusの規約も適用されます。製品とサポートの提供は引き続きClipediaがこれらの規約に基づき責任を負います。'],
    ];
    for (const [ancla, titulo, cuerpo] of CLAUSULAS) {
      if (s.includes("{ t: '" + titulo + "'")) { hechos.push('Terms · "' + titulo + '" ya existía'); continue; }
      if (s.split(ancla).length - 1 !== 1) { avisos.push('Terms · ancla no única: ' + ancla); continue; }
      s = s.split(ancla).join("{ t: '" + titulo + "', body: `" + cuerpo + "` },\n  " + ancla);
      hechos.push('Terms · cláusula "' + titulo + '" agregada');
    }
    if (s !== before) { fs.writeFileSync(P + '.bak-clausulas', before); fs.writeFileSync(P, s); }
  }
}

/* ═══ 4 · Privacy: datos compartidos + link a la política ═══ */
{
  const P = 'lib/i18n/privacy-dict.ts';
  if (!fs.existsSync(P)) avisos.push('no existe ' + P);
  else {
    const before = fs.readFileSync(P, 'utf8');
    let s = before;
    const nUrl = s.split("'freemius.com'").length - 1;
    if (nUrl) { s = s.split("'freemius.com'").join("'freemius.com/privacy'"); hechos.push('Privacy · link a la política (' + nUrl + ')'); }

    const FRASE = {
      es: 'Se comparten con Freemius datos como nombre, email, detalles de facturación e información de la transacción, para procesar pagos, gestionar suscripciones y licencias, y dar soporte de facturación. ',
      en: 'Personal data such as your name, email address, billing details, and transaction information is collected by or shared with Freemius to process payments, manage subscriptions and licenses, and provide billing support. ',
      pt: 'Dados pessoais como nome, email, detalhes de faturamento e informações da transação são coletados ou compartilhados com a Freemius para processar pagamentos, gerenciar assinaturas e licenças e oferecer suporte de faturamento. ',
      ja: '氏名・メールアドレス・請求情報・取引情報は、決済処理、サブスクリプションとライセンスの管理、請求サポートのためFreemiusにより収集または共有されます。',
    };
    let tocadas = 0;
    s = s.split(/\r?\n/).map((linea) => {
      if (!linea.includes('{paddle}') || !linea.includes('Freemius')) return linea;
      const lang = linea.includes('収集') ? 'ja' : linea.includes('recolecta') ? 'es' : linea.includes('coleta') ? 'pt' : linea.includes('collects') ? 'en' : null;
      if (!lang || linea.includes(FRASE[lang].slice(0, 24))) return linea;
      const marca = lang === 'ja' ? 'ポリシー:' : lang === 'en' ? 'Policy:' : 'Política:';
      if (!linea.includes(marca)) return linea;
      tocadas++;
      return linea.split(marca).join(FRASE[lang] + marca);
    }).join(before.includes('\r\n') ? '\r\n' : '\n');
    if (tocadas) hechos.push('Privacy · datos compartidos en ' + tocadas + ' idioma(s)');
    if (s !== before) { fs.writeFileSync(P + '.bak-clausulas', before); fs.writeFileSync(P, s); }
  }
}

/* ═══ 5 · Verificación final ═══ */
console.log('\n═══ APLICADO ═══');
hechos.forEach((h) => console.log('  ✅ ' + h));
if (avisos.length) { console.log('\n═══ AVISOS ═══'); avisos.forEach((a) => console.log('  ⚠️ ' + a)); }

console.log('\n═══ MENCIONES VISIBLES RESTANTES ═══');
let quedan = 0;
for (const p of todos) {
  const norm = p.replace(/^\.[\\/]/, '');
  if (CODIGO_INTOCABLE.has(norm)) continue;
  fs.readFileSync(p, 'utf8').split(/\r?\n/).forEach((l, i) => {
    if (/paddle/i.test(l) && !/\{paddle\}|paddle:/.test(l)) {
      quedan++;
      console.log('  ⚠️ ' + norm.replace(/\\/g, '/') + ':' + (i + 1) + ' | ' + l.trim().slice(0, 120));
    }
  });
}
if (!quedan) console.log('  ✅ Ninguna: los textos visibles nombran sólo a Freemius.');
else console.log('  (' + quedan + ' pendiente(s) — pegamelos y los cierro)');
console.log('\n▶️  npm run build');