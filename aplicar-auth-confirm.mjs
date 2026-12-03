// aplicar-auth-confirm.mjs — fusiona el namespace auth y monta el gate en el layout
import fs from 'node:fs';
const done = [], fails = [];

for (const f of ['lib/i18n/auth.ts', 'components/AuthConfirmGate.tsx']) {
  if (!fs.existsSync(f)) fails.push('falta ' + f);
}
if (fails.length) { console.error('❌ ' + fails.join(' · ')); process.exit(1); }

/* 1 · Diccionario */
{
  const P = 'lib/i18n/dictionaries.ts';
  let s = fs.readFileSync(P, 'utf8');
  if (s.includes('AUTH_DICTS')) console.log('ℹ️ El diccionario ya tenía auth.');
  else {
    fs.writeFileSync(P + '.bak-authconfirm', s);
    const imports = [...s.matchAll(/^import[^\r\n]*$/gm)];
    const last = imports[imports.length - 1];
    if (!last) fails.push('no hay imports en dictionaries.ts');
    else {
      const at = last.index + last[0].length;
      s = s.slice(0, at) + "\nimport { AUTH_DICTS } from './auth';" + s.slice(at);
      for (const l of ['es', 'en', 'pt', 'ja']) {
        const re = new RegExp('(' + l + ':\\s*\\{[^}]*?)(\\s*\\})');
        if (!re.test(s)) { fails.push('no ubico DICTS.' + l); continue; }
        s = s.replace(re, '$1, auth: AUTH_DICTS.' + l + '$2');
      }
      if (/;\s*export/.test(s.split('\n').filter((x) => x.includes('AUTH_DICTS')).join('\n'))) fails.push('import pegado a un export');
      if (!s.includes('auth: AUTH_DICTS.ja')) fails.push('fusión incompleta');
      if (!fails.length) { fs.writeFileSync(P, s); done.push('namespace auth en 4 idiomas'); }
    }
  }
}

/* 2 · Montaje en el layout */
{
  const P = ['app/layout.tsx', 'app/layout.jsx'].find((f) => fs.existsSync(f));
  if (!P) fails.push('no existe app/layout.tsx');
  else {
    let s = fs.readFileSync(P, 'utf8');
    if (s.includes('AuthConfirmGate')) done.push('gate ya montado');
    else {
      fs.writeFileSync(P + '.bak-authconfirm', s);
      const imports = [...s.matchAll(/^import[^\r\n]*$/gm)];
      const last = imports[imports.length - 1];
      const at = last ? last.index + last[0].length : 0;
      s = s.slice(0, at) + "\nimport AuthConfirmGate from '@/components/AuthConfirmGate';" + s.slice(at);

      const m = /<I18nProvider[^>]*>/.exec(s);
      if (!m) fails.push('no ubico <I18nProvider> en el layout');
      else {
        const at2 = m.index + m[0].length;
        s = s.slice(0, at2) + '\n        <AuthConfirmGate />' + s.slice(at2);
        fs.writeFileSync(P, s);
        done.push('<AuthConfirmGate /> dentro del provider');
      }
    }
  }
}

if (fails.length) {
  console.error('❌ Problemas:'); fails.forEach((f) => console.error('   · ' + f));
  if (!done.length) process.exit(1);
}
console.log('✅ Aplicado:'); done.forEach((d) => console.log('   · ' + d));
console.log('\n▶️  npm run build');