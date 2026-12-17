// Metadata + hreflang de login, signup y confirmación en los cinco idiomas.
import type { Metadata } from 'next';
import { LOCALES, HTML_LANG, SITE, DEFAULT_LOCALE, type Locale } from './routes';

export type AuthPage = 'login' | 'signup' | 'confirm';
const SEO: Record<AuthPage, Record<Locale, [string, string]>> = {
  "login": {
    "es": [
      "Entrá a Clipedia | Clipedia",
      "3 descargas 1080p por día y 1 export 1080p diario, gratis."
    ],
    "en": [
      "Sign in to Clipedia | Clipedia",
      "3 free 1080p downloads per day and 1 free 1080p export daily."
    ],
    "pt": [
      "Entrar no Clipedia | Clipedia",
      "3 downloads 1080p por dia e 1 export 1080p diário, grátis."
    ],
    "ja": [
      "Clipedia にログイン | Clipedia",
      "1日3回の1080pダウンロードと、1日1回の1080p書き出しが無料。"
    ],
    "zh": [
      "登录 Clipedia | Clipedia",
      "每天 3 次 1080p 下载和 1 次 1080p 导出，免费。"
    ]
  },
  "signup": {
    "es": [
      "Crear cuenta gratis | Clipedia",
      "Creá tu cuenta gratis: 3 descargas 1080p por día y 1 export 1080p diario."
    ],
    "en": [
      "Create a free account | Clipedia",
      "Create your free account: 3 1080p downloads per day and 1 daily 1080p export."
    ],
    "pt": [
      "Criar conta grátis | Clipedia",
      "Crie sua conta grátis: 3 downloads 1080p por dia e 1 export 1080p diário."
    ],
    "ja": [
      "無料アカウント作成 | Clipedia",
      "無料アカウントで1日3回の1080pダウンロードと1日1回の1080p書き出し。"
    ],
    "zh": [
      "免费创建账号 | Clipedia",
      "创建免费账号：每天 3 次 1080p 下载和 1 次 1080p 导出。"
    ]
  },
  "confirm": {
    "es": [
      "Confirmá tu cuenta | Clipedia",
      "Verificamos tu correo para activar tu cuenta de Clipedia."
    ],
    "en": [
      "Confirm your account | Clipedia",
      "We verify your email to activate your Clipedia account."
    ],
    "pt": [
      "Confirme sua conta | Clipedia",
      "Verificamos seu e-mail para ativar sua conta do Clipedia."
    ],
    "ja": [
      "アカウントの確認 | Clipedia",
      "メールを確認して Clipedia アカウントを有効にします。"
    ],
    "zh": [
      "确认你的账号 | Clipedia",
      "我们验证你的邮箱以启用 Clipedia 账号。"
    ]
  }
};

const PATH: Record<AuthPage, string> = { login: '/login', signup: '/signup', confirm: '/auth/confirm' };

function url(locale: Locale, page: AuthPage): string {
  return locale === DEFAULT_LOCALE ? SITE + PATH[page] : SITE + '/' + locale + PATH[page];
}

export function authMetadata(locale: Locale, page: AuthPage): Metadata {
  const [title, description] = SEO[page][locale] ?? SEO[page][DEFAULT_LOCALE];
  const languages: Record<string, string> = {};
  for (const l of LOCALES) languages[HTML_LANG[l]] = url(l, page);
  languages['x-default'] = url(DEFAULT_LOCALE, page);
  return {
    title,
    description,
    robots: { index: false, follow: true },
    alternates: { canonical: url(locale, page), languages },
    openGraph: { title, description, url: url(locale, page), siteName: 'Clipedia', type: 'website' },
    twitter: { card: 'summary', title, description },
  };
}
