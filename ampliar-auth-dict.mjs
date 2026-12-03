// ampliar-auth-dict.mjs — claves honestas para los fallos de verificación
import fs from 'node:fs';
const P = 'lib/i18n/auth.ts';
if (!fs.existsSync(P)) { console.error('❌ Falta ' + P); process.exit(1); }
let s = fs.readFileSync(P, 'utf8');
if (s.includes('cross.title')) { console.log('ℹ️ Ya estaban las claves nuevas.'); process.exit(0); }
fs.writeFileSync(P + '.bak-authdiag', s);

const ADD = {
  es: {
    'diag.title': 'No pudimos confirmar el enlace',
    'used.title': 'Este enlace ya se usó',
    'used.body': 'Los enlaces de verificación sirven una sola vez. Si ya confirmaste tu cuenta, entrá directamente con tu email y contraseña.',
    'cross.title': 'Abrí el enlace en el mismo navegador',
    'cross.body': 'Por seguridad, el registro y la confirmación tienen que ocurrir en el mismo navegador y dispositivo. Este enlace se pidió desde otro lado.',
    'cross.hint': 'Volvé al navegador donde creaste la cuenta y abrí el enlace ahí. O escribí tu email abajo y te mandamos uno nuevo desde acá.',
    'detail': 'Ver detalle técnico',
    'retry': 'Reintentar',
  },
  en: {
    'diag.title': 'We could not confirm the link',
    'used.title': 'This link was already used',
    'used.body': 'Verification links work only once. If you already confirmed your account, just sign in with your email and password.',
    'cross.title': 'Open the link in the same browser',
    'cross.body': 'For security, sign-up and confirmation must happen in the same browser and device. This link was requested somewhere else.',
    'cross.hint': 'Go back to the browser where you created the account and open the link there. Or enter your email below and we will send a fresh one from here.',
    'detail': 'Show technical detail',
    'retry': 'Retry',
  },
  pt: {
    'diag.title': 'Não foi possível confirmar o link',
    'used.title': 'Este link já foi usado',
    'used.body': 'Os links de verificação funcionam uma única vez. Se você já confirmou sua conta, entre direto com seu email e senha.',
    'cross.title': 'Abra o link no mesmo navegador',
    'cross.body': 'Por segurança, o cadastro e a confirmação precisam acontecer no mesmo navegador e dispositivo. Este link foi pedido em outro lugar.',
    'cross.hint': 'Volte ao navegador onde criou a conta e abra o link lá. Ou digite seu email abaixo e enviamos um novo daqui.',
    'detail': 'Ver detalhe técnico',
    'retry': 'Tentar de novo',
  },
  ja: {
    'diag.title': 'リンクを確認できませんでした',
    'used.title': 'このリンクは使用済みです',
    'used.body': '確認リンクは 1 回だけ有効です。すでにアカウントを確認済みなら、メールとパスワードでそのままログインできます。',
    'cross.title': '同じブラウザでリンクを開いてください',
    'cross.body': '安全のため、登録と確認は同じブラウザ・同じ端末で行う必要があります。このリンクは別の環境で発行されました。',
    'cross.hint': 'アカウントを作成したブラウザに戻ってリンクを開いてください。または下にメールを入力すると、こちらから新しいリンクをお送りします。',
    'detail': '技術的な詳細を見る',
    'retry': '再試行',
  },
};

const esc = (v) => String(v).replace(/\\/g, '\\\\').replace(/'/g, "\\'");
for (const lang of ['es', 'en', 'pt', 'ja']) {
  const re = new RegExp('(const ' + lang + ': Flat = \\{[\\s\\S]*?)(\\n\\};)');
  const m = re.exec(s);
  if (!m) { console.error('❌ No ubico el bloque de ' + lang + '. NO se tocó nada.'); process.exit(1); }
  const lines = Object.entries(ADD[lang]).map(([k, v]) => "  '" + k + "': '" + esc(v) + "',").join('\n');
  s = s.slice(0, m.index) + m[1] + '\n' + lines + m[2] + s.slice(m.index + m[0].length);
}
fs.writeFileSync(P, s);
console.log('✅ Claves nuevas en es/en/pt/ja');
console.log('▶️  npm run dev');