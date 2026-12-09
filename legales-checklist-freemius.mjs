// legales-checklist-freemius.mjs — cierra el paso 6 del checklist con el wording oficial
import fs from 'node:fs';

const hechos = [], fallas = [];
const bak = (p, s) => fs.writeFileSync(p + '.bak-legal-fs', s);

/* ═══ 1 · Terms: cláusula de pagos (insertada antes de "Ley aplicable") ═══ */
{
  const P = 'lib/i18n/terms-dict.ts';
  if (!fs.existsSync(P)) fallas.push('no existe ' + P);
  else {
    const before = fs.readFileSync(P, 'utf8');
    let s = before;
    const CLAUSULAS = [
      ["{ t: 'Ley aplicable'", "{ t: 'Pagos y facturación', body: `Las compras las gestiona Freemius, Inc., nuestro comerciante registrado (merchant of record), que procesa el pago, emite la facturación y liquida los impuestos de venta aplicables. Cada compra queda también sujeta a los términos de Freemius que se muestran en el checkout. Clipedia sigue siendo responsable de proporcionar el producto y su soporte según estos términos.` },\n  "],
      ["{ t: 'Governing law'", "{ t: 'Payments and billing', body: `Purchases are handled by Freemius, Inc., our Merchant of Record, which manages payment processing, billing, and applicable sales taxes. Purchases are also subject to the Freemius terms presented at checkout. We remain responsible for providing the product and product support under these Terms.` },\n  "],
      ["{ t: 'Lei aplicável'", "{ t: 'Pagamentos e faturamento', body: `As compras são processadas pela Freemius, Inc., nosso merchant of record, que gerencia o processamento do pagamento, o faturamento e os impostos de venda aplicáveis. As compras também estão sujeitas aos termos da Freemius apresentados no checkout. A Clipedia continua responsável por fornecer o produto e o suporte segundo estes termos.` },\n  "],
      ["{ t: '準拠法'", "{ t: '決済と請求', body: `購入はMerchant of RecordであるFreemius, Inc.が処理し、決済処理・請求・適用される消費税の精算を担当します。購入にはチェックアウトで提示されるFreemiusの規約も適用されます。製品とサポートの提供は引き続きClipediaがこれらの規約に基づき責任を負います。` },\n  "],
    ];
    for (const [ancla, nueva] of CLAUSULAS) {
      const titulo = nueva.match(/\{ t: '([^']+)'/)[1];
      if (s.includes("{ t: '" + titulo + "'")) { hechos.push('Terms · cláusula "' + titulo + '" ya existía'); continue; }
      const n = s.split(ancla).length - 1;
      if (n !== 1) { fallas.push('Terms · ancla no única: ' + ancla); continue; }
      s = s.split(ancla).join(nueva + ancla);
      hechos.push('Terms · cláusula "' + titulo + '" agregada');
    }
    if (s !== before) { bak(P, before); fs.writeFileSync(P, s); }
  }
}

/* ═══ 2 · Privacy: link a la política real + frase de datos compartidos ═══ */
{
  const P = 'lib/i18n/privacy-dict.ts';
  if (!fs.existsSync(P)) fallas.push('no existe ' + P);
  else {
    const before = fs.readFileSync(P, 'utf8');
    let s = before;
    const nUrl = s.split("'freemius.com'").length - 1;
    if (nUrl > 0) {
      s = s.split("'freemius.com'").join("'freemius.com/privacy'");
      hechos.push('Privacy · link de política apuntando a freemius.com/privacy (' + nUrl + ' idiomas)');
    } else if (s.includes('freemius.com/privacy')) {
      hechos.push('Privacy · link ya apuntaba a la política');
    } else fallas.push('Privacy · no ubico el link de política de Freemius');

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
      if (!lang) return linea;
      const marca = lang === 'ja' ? 'ポリシー:' : lang === 'en' ? 'Policy:' : 'Política:';
      if (!linea.includes(marca) || linea.includes(FRASE[lang].slice(0, 24))) return linea;
      tocadas++;
      return linea.split(marca).join(FRASE[lang] + marca);
    }).join(before.includes('\r\n') ? '\r\n' : '\n');
    if (tocadas) hechos.push('Privacy · frase de datos compartidos en ' + tocadas + ' idioma(s)');
    else fallas.push('Privacy · no ubico el bullet del procesador para agregar la frase');
    if (s !== before) { bak(P, before); fs.writeFileSync(P, s); }
  }
}

console.log('═══ APLICADO ═══');
hechos.forEach((h) => console.log('  ✅ ' + h));
if (fallas.length) { console.log('\n═══ REVISAR ═══'); fallas.forEach((f) => console.log('  ❌ ' + f)); }
console.log('\n▶️  npm run build  ·  después marcá el paso 6 como completo en el dashboard.');