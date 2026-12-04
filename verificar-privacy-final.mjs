// verificar-privacy-final.mjs — confirma que /privacy es la versión i18n sin nombre; completa lo que falte
import fs from 'node:fs';

const WRAPPER = `import type { Metadata } from 'next';
import PrivacyContent from '@/components/PrivacyContent';

export const metadata: Metadata = {
  title: 'Política de Privacidad · Clipedia',
  description: 'Política de Privacidad de Clipedia: qué datos recolectamos, cómo los usamos, y por qué tus archivos nunca salen de tu navegador.',
};

export default function Page() {
  return <PrivacyContent />;
}
`;

const LOCALE_WRAPPER = `import type { Metadata } from 'next';
import PrivacyContent from '@/components/PrivacyContent';

const META: Record<string, { title: string; description: string }> = {
  en: { title: 'Privacy Policy · Clipedia', description: 'Clipedia Privacy Policy: what data we collect, how we use it, and why your files never leave your browser.' },
  pt: { title: 'Política de Privacidade · Clipedia', description: 'Política de Privacidade do Clipedia: quais dados coletamos, como os usamos e por que seus arquivos nunca saem do seu navegador.' },
  ja: { title: 'プライバシーポリシー · Clipedia', description: 'Clipediaプライバシーポリシー:収集するデータ、利用目的、そしてあなたのファイルがブラウザの外に出ない理由。' },
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const m = META[locale] ?? META.en;
  return { title: m.title, description: m.description };
}

export default function Page() {
  return <PrivacyContent />;
}
`;

const ok = [], fixed = [], bad = [];

/* 1 · wrapper raíz */
{
  const P = 'app/privacy/page.tsx';
  const s = fs.existsSync(P) ? fs.readFileSync(P, 'utf8') : '';
  if (s.includes('PrivacyContent') && !s.includes('Pablo Homrich')) ok.push('app/privacy/page.tsx es el wrapper i18n');
  else {
    if (s) fs.writeFileSync(P + '.bak-viejo', s);
    fs.writeFileSync(P, WRAPPER);
    fixed.push('app/privacy/page.tsx reemplazado por el wrapper i18n');
  }
}

/* 2 · ruta por idioma */
{
  const P = 'app/[locale]/privacy/page.tsx';
  const s = fs.existsSync(P) ? fs.readFileSync(P, 'utf8') : '';
  if (s.includes('PrivacyContent')) ok.push('app/[locale]/privacy/page.tsx presente');
  else { fs.mkdirSync('app/[locale]/privacy', { recursive: true }); fs.writeFileSync(P, LOCALE_WRAPPER); fixed.push('ruta /en|pt|ja/privacy creada'); }
}

/* 3 · diccionario sin nombre y con la cláusula 01 nueva */
{
  const P = 'lib/i18n/privacy-dict.ts';
  if (!fs.existsSync(P)) bad.push('falta lib/i18n/privacy-dict.ts');
  else {
    const s = fs.readFileSync(P, 'utf8');
    if (s.includes('Pablo Homrich')) bad.push('privacy-dict todavía tiene el nombre personal');
    else ok.push('privacy-dict sin nombre personal');
    if (s.includes('Clipedia se opera desde Uruguay')) ok.push('cláusula 01 nueva presente');
    else bad.push('cláusula 01 no es la versión nueva');
    if (!/ai:\s*'/.test(s)) {
      const A = [
        ["accountFooter: 'Tu cuenta',", "accountFooter: 'Tu cuenta', ai: 'Uso de IA',"],
        ["accountFooter: 'Your account',", "accountFooter: 'Your account', ai: 'AI use',"],
        ["accountFooter: 'Sua conta',", "accountFooter: 'Sua conta', ai: 'Uso de IA',"],
        ["accountFooter: 'アカウント',", "accountFooter: 'アカウント', ai: 'AIの利用',"],
      ];
      let out = s, n = 0;
      for (const [a, b] of A) if (out.includes(a)) { out = out.split(a).join(b); n++; }
      if (n === 4) { fs.writeFileSync(P + '.bak-ai', s); fs.writeFileSync(P, out); fixed.push('label /ai agregado a privacy-dict'); }
    }
  }
}

/* 4 · link /ai en el pie de PrivacyContent */
{
  const P = 'components/PrivacyContent.tsx';
  if (!fs.existsSync(P)) bad.push('falta components/PrivacyContent.tsx');
  else {
    const s = fs.readFileSync(P, 'utf8');
    if (s.includes("href: '/ai'")) ok.push('pie de /privacy linkea a /ai');
    else {
      const a = "{ href: '/account', label: L.accountFooter },";
      if (s.includes(a)) {
        fs.writeFileSync(P + '.bak-ai', s);
        fs.writeFileSync(P, s.split(a).join(a + "\n        { href: '/ai', label: L.ai },"));
        fixed.push('link /ai agregado al pie de /privacy');
      } else bad.push('no ubico el pie de PrivacyContent para agregar /ai');
    }
  }
}

console.log('═══ VERIFICACIÓN /privacy ═══');
ok.forEach((x) => console.log('  ✅ ' + x));
fixed.forEach((x) => console.log('  🔧 ' + x));
if (bad.length) { console.log('\n═══ FALTA ═══'); bad.forEach((x) => console.log('  ❌ ' + x)); }
console.log(bad.length === 0
  ? '\n✅ VERSIÓN ACTUALIZADA CONFIRMADA: i18n, sin nombre, con /ai en el pie.'
  : '\n⚠️ Revisá los ❌ antes de deployar.');
console.log('\n▶️  npm run build && git add . && git commit -m "Privacy: version i18n confirmada" && git push');