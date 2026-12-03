type Flat = Record<string, string>;
function nest(flat: Flat) {
  const o: any = {};
  for (const [k, v] of Object.entries(flat)) {
    const p = k.split('.');
    let c = o;
    for (const x of p.slice(0, -1)) c = c[x] ??= {};
    c[p[p.length - 1]] = v;
  }
  return o;
}

const es: Flat = {
  'confirm.working': 'Verificando tu cuenta…',
  'confirm.title': '¡Cuenta verificada!',
  'confirm.body': 'Tu email quedó confirmado. Ya podés entrar a Clipedia cuando quieras.',
  'confirm.session': 'Y ya quedaste adentro: no hace falta que inicies sesión.',
  'confirm.signedAs': 'Conectado como',
  'confirm.studio': 'Abrir Clipedia Studio',
  'confirm.clips': 'Explorar los clips',
  'confirm.close': 'Cerrar',
  'recovery.title': 'Enlace verificado',
  'recovery.body': 'Tu identidad quedó confirmada. Ya podés elegir una contraseña nueva desde tu cuenta.',
  'expired.title': 'Este enlace venció',
  'expired.body': 'Los enlaces de verificación duran un rato por seguridad. Escribí tu email y te mandamos uno nuevo.',
  'expired.placeholder': 'tu@email.com',
  'expired.send': 'Enviarme otro enlace',
  'expired.sending': 'Enviando…',
  'expired.sent': '✓ Listo, te mandamos un enlace nuevo. Revisá tu correo.',
  'expired.invalid': 'Escribí un email válido.',
  'expired.failed': 'No pudimos enviarlo. Probá de nuevo en un minuto.',
  'error.title': 'No pudimos verificar',
  'error.body': 'Algo falló al confirmar el enlace. Podés iniciar sesión o pedir uno nuevo desde la pantalla de acceso.',
  'error.login': 'Ir a iniciar sesión',
};

const en: Flat = {
  'confirm.working': 'Verifying your account…',
  'confirm.title': 'Account verified!',
  'confirm.body': 'Your email is confirmed. You can sign in to Clipedia whenever you like.',
  'confirm.session': 'And you are already in: no need to sign in.',
  'confirm.signedAs': 'Signed in as',
  'confirm.studio': 'Open Clipedia Studio',
  'confirm.clips': 'Browse the clips',
  'confirm.close': 'Close',
  'recovery.title': 'Link verified',
  'recovery.body': 'Your identity is confirmed. You can now choose a new password from your account.',
  'expired.title': 'This link expired',
  'expired.body': 'Verification links only last a while for security. Enter your email and we will send a fresh one.',
  'expired.placeholder': 'you@email.com',
  'expired.send': 'Send me a new link',
  'expired.sending': 'Sending…',
  'expired.sent': '✓ Done, we sent you a new link. Check your inbox.',
  'expired.invalid': 'Enter a valid email.',
  'expired.failed': 'We could not send it. Try again in a minute.',
  'error.title': 'We could not verify',
  'error.body': 'Something failed while confirming the link. You can sign in or request a new one from the sign-in screen.',
  'error.login': 'Go to sign in',
};

const pt: Flat = {
  'confirm.working': 'Verificando sua conta…',
  'confirm.title': 'Conta verificada!',
  'confirm.body': 'Seu email foi confirmado. Você já pode entrar no Clipedia quando quiser.',
  'confirm.session': 'E você já está dentro: não precisa iniciar sessão.',
  'confirm.signedAs': 'Conectado como',
  'confirm.studio': 'Abrir Clipedia Studio',
  'confirm.clips': 'Explorar os clipes',
  'confirm.close': 'Fechar',
  'recovery.title': 'Link verificado',
  'recovery.body': 'Sua identidade foi confirmada. Já pode escolher uma nova senha na sua conta.',
  'expired.title': 'Este link expirou',
  'expired.body': 'Os links de verificação duram pouco por segurança. Digite seu email e enviamos um novo.',
  'expired.placeholder': 'voce@email.com',
  'expired.send': 'Enviar outro link',
  'expired.sending': 'Enviando…',
  'expired.sent': '✓ Pronto, enviamos um link novo. Confira seu email.',
  'expired.invalid': 'Digite um email válido.',
  'expired.failed': 'Não conseguimos enviar. Tente de novo em um minuto.',
  'error.title': 'Não foi possível verificar',
  'error.body': 'Algo falhou ao confirmar o link. Você pode iniciar sessão ou pedir um novo na tela de acesso.',
  'error.login': 'Ir para iniciar sessão',
};

const ja: Flat = {
  'confirm.working': 'アカウントを確認しています…',
  'confirm.title': 'アカウントを確認しました！',
  'confirm.body': 'メールアドレスが確認されました。いつでも Clipedia にログインできます。',
  'confirm.session': 'すでにログイン済みです。再度ログインする必要はありません。',
  'confirm.signedAs': 'ログイン中：',
  'confirm.studio': 'Clipedia Studio を開く',
  'confirm.clips': 'クリップを見る',
  'confirm.close': '閉じる',
  'recovery.title': 'リンクを確認しました',
  'recovery.body': '本人確認が完了しました。アカウントから新しいパスワードを設定できます。',
  'expired.title': 'このリンクは期限切れです',
  'expired.body': '確認リンクは安全のため一定時間で失効します。メールアドレスを入力すると新しいリンクをお送りします。',
  'expired.placeholder': 'you@email.com',
  'expired.send': '新しいリンクを送る',
  'expired.sending': '送信中…',
  'expired.sent': '✓ 新しいリンクを送りました。メールをご確認ください。',
  'expired.invalid': '有効なメールアドレスを入力してください。',
  'expired.failed': '送信できませんでした。1 分後に再度お試しください。',
  'error.title': '確認できませんでした',
  'error.body': 'リンクの確認中に問題が発生しました。ログイン画面から入るか、新しいリンクをリクエストできます。',
  'error.login': 'ログイン画面へ',
};

export const AUTH_DICTS = { es: nest(es), en: nest(en), pt: nest(pt), ja: nest(ja) };