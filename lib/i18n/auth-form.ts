// Textos del formulario de acceso (login / signup) en los cinco idiomas.
// Mismo patrón que studio-project.ts: pack por idioma con fallback a español.
type Pack = {
  titleLogin: string;
  titleSignup: string;
  leadSignup: string;
  lead: string;
  email: string;
  emailPh: string;
  password: string;
  passwordPh: string;
  submitLogin: string;
  submitSignup: string;
  switchToLogin: string;
  switchToSignup: string;
  linkLogin: string;
  linkSignup: string;
  privacy: string;
  errInvalid: string;
  okSignup: string;
};

const es: Pack = {
  titleLogin: "Bienvenido de vuelta",
  titleSignup: "Creá tu cuenta",
  leadSignup: "Gratis, sin tarjeta. ",
  lead: "3 descargas 1080p por día + 1 export 1080p diario. 720p ilimitado siempre.",
  email: "Email",
  emailPh: "tu@correo.com",
  password: "Contraseña",
  passwordPh: "mínimo 6 caracteres",
  submitLogin: "Entrar",
  submitSignup: "Crear cuenta gratis",
  switchToLogin: "¿Ya tenés cuenta? ",
  switchToSignup: "¿Todavía no tenés cuenta? ",
  linkLogin: "Entrar",
  linkSignup: "Crear una gratis",
  privacy: "🔒 Tus archivos de video nunca se suben: el editor corre en tu navegador.",
  errInvalid: "Email válido y contraseña de 6+ caracteres.",
  okSignup: "✓ Cuenta creada. Revisá tu correo si te pedimos confirmación.",
};

const en: Pack = {
  titleLogin: "Welcome back",
  titleSignup: "Create your account",
  leadSignup: "Free, no card. ",
  lead: "3 1080p downloads per day + 1 daily 1080p export. 720p always unlimited.",
  email: "Email",
  emailPh: "you@email.com",
  password: "Password",
  passwordPh: "at least 6 characters",
  submitLogin: "Sign in",
  submitSignup: "Create free account",
  switchToLogin: "Already have an account? ",
  switchToSignup: "No account yet? ",
  linkLogin: "Sign in",
  linkSignup: "Create one free",
  privacy: "🔒 Your video files are never uploaded: the editor runs in your browser.",
  errInvalid: "Enter a valid email and a password of 6+ characters.",
  okSignup: "✓ Account created. Check your inbox if we ask for confirmation.",
};

const pt: Pack = {
  titleLogin: "Bem-vindo de volta",
  titleSignup: "Crie sua conta",
  leadSignup: "Grátis, sem cartão. ",
  lead: "3 downloads 1080p por dia + 1 export 1080p diário. 720p ilimitado sempre.",
  email: "E-mail",
  emailPh: "voce@email.com",
  password: "Senha",
  passwordPh: "mínimo de 6 caracteres",
  submitLogin: "Entrar",
  submitSignup: "Criar conta grátis",
  switchToLogin: "Já tem uma conta? ",
  switchToSignup: "Ainda não tem conta? ",
  linkLogin: "Entrar",
  linkSignup: "Criar uma grátis",
  privacy: "🔒 Seus arquivos de vídeo nunca são enviados: o editor roda no seu navegador.",
  errInvalid: "Informe um e-mail válido e uma senha de 6+ caracteres.",
  okSignup: "✓ Conta criada. Verifique seu e-mail se pedirmos confirmação.",
};

const ja: Pack = {
  titleLogin: "おかえりなさい",
  titleSignup: "アカウントを作成",
  leadSignup: "無料・カード不要。",
  lead: "1日3回の1080pダウンロード + 1日1回の1080p書き出し。720pは常に無制限。",
  email: "メール",
  emailPh: "you@email.com",
  password: "パスワード",
  passwordPh: "6文字以上",
  submitLogin: "ログイン",
  submitSignup: "無料アカウントを作成",
  switchToLogin: "すでにアカウントをお持ちですか？ ",
  switchToSignup: "まだアカウントがありませんか？ ",
  linkLogin: "ログイン",
  linkSignup: "無料で作成",
  privacy: "🔒 動画ファイルはアップロードされません。エディタはブラウザ内で動作します。",
  errInvalid: "有効なメールと6文字以上のパスワードを入力してください。",
  okSignup: "✓ アカウントを作成しました。確認が必要な場合はメールをご確認ください。",
};

const zh: Pack = {
  titleLogin: "欢迎回来",
  titleSignup: "创建你的账号",
  leadSignup: "免费，无需信用卡。",
  lead: "每天 3 次 1080p 下载 + 每天 1 次 1080p 导出。720p 始终无限量。",
  email: "邮箱",
  emailPh: "you@email.com",
  password: "密码",
  passwordPh: "至少 6 个字符",
  submitLogin: "登录",
  submitSignup: "免费创建账号",
  switchToLogin: "已有账号？",
  switchToSignup: "还没有账号？",
  linkLogin: "登录",
  linkSignup: "免费创建",
  privacy: "🔒 你的视频文件永不上传：编辑器在浏览器中运行。",
  errInvalid: "请输入有效邮箱和至少 6 位密码。",
  okSignup: "✓ 账号已创建。如需确认，请查看邮箱。",
};

const PACKS: Record<string, Pack> = { es, en, pt, ja, zh };
export function authFormDict(locale: string): Pack {
  return PACKS[(locale || 'es').split('-')[0]] ?? es;
}
