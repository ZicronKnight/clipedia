import type { Metadata } from 'next';

export const LOCALES = ['es', 'en', 'pt', 'ja', 'zh'] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = 'es';
/** El español vive en la raíz; sólo estos llevan prefijo en la URL. */
export const PREFIXED: Locale[] = ['en', 'pt', 'ja', 'zh'];

export const SITE = 'https://clipedia.net';

export const HTML_LANG: Record<Locale, string> = { es: 'es', en: 'en', pt: 'pt-BR', ja: 'ja',
  zh: 'zh-CN',
};
export const OG_LOCALE: Record<Locale, string> = { es: 'es_ES', en: 'en_US', pt: 'pt_BR', ja: 'ja_JP',
  zh: 'zh_CN',
};

export type PageKey = 'home' | 'plus' | 'studio' | 'conversor';
export const PAGE_PATH: Record<PageKey, string> = {
  home: '',
  plus: '/plus',
  studio: '/studio',
  conversor: '/conversor',
};

export function isLocale(v: unknown): v is Locale {
  return typeof v === 'string' && (LOCALES as readonly string[]).includes(v);
}
export function isPrefixed(v: unknown): v is Locale {
  return typeof v === 'string' && (PREFIXED as string[]).includes(v);
}

/** Primer segmento de la URL → idioma (es si no hay prefijo). */
export function localeFromPath(pathname: string): Locale {
  const seg = (pathname || '/').split('/').filter(Boolean)[0];
  return isPrefixed(seg) ? seg : DEFAULT_LOCALE;
}
/** Saca el prefijo de idioma y devuelve la ruta "desnuda". */
export function stripLocale(pathname: string): string {
  const parts = (pathname || '/').split('/').filter(Boolean);
  if (isPrefixed(parts[0])) parts.shift();
  return '/' + parts.join('/');
}
/** Ruta equivalente en otro idioma, conservando la página actual. */
export function localizedPath(pathname: string, target: Locale): string {
  const bare = stripLocale(pathname).replace(/\/+$/, '');
  const suffix = bare === '/' ? '' : bare;
  return target === DEFAULT_LOCALE ? (suffix || '/') : '/' + target + suffix;
}
export function absoluteUrl(locale: Locale, page: PageKey): string {
  const suffix = PAGE_PATH[page];
  return locale === DEFAULT_LOCALE ? SITE + (suffix || '/') : SITE + '/' + locale + suffix;
}

/** Canonical + hreflang de una página, apuntando entre los cuatro idiomas. */
export function alternatesFor(locale: Locale, page: PageKey): Metadata['alternates'] {
  const languages: Record<string, string> = {};
  for (const l of LOCALES) languages[HTML_LANG[l]] = absoluteUrl(l, page);
  languages['x-default'] = absoluteUrl(DEFAULT_LOCALE, page);
  return { canonical: absoluteUrl(locale, page), languages };
}

type Seo = { title: string; description: string; keywords: string[] };

export const SEO: Record<Locale, Record<PageKey, Seo>> = {
  es: {
    home: {
      title: 'Clipedia — Clips de video royalty-free y editor online',
      description: 'Descargá clips de video royalty-free gratis, sin marca de agua. Previsualizá en grande y editalo todo en tu navegador: nada se sube a un servidor.',
      keywords: ['clips royalty free', 'b-roll gratis', 'metraje royalty free', 'editor de video online', 'clips verticales', 'descargar clips 4k'],
    },
    plus: {
      title: 'Clipedia Plus — Precios: USD 4.99/mes o USD 39.99/año',
      description: 'Descargas y exports ilimitados en 1080p y 4K, Subtitle Studio y formatos pro. El 720p sigue gratis e ilimitado, sin marca de agua.',
      keywords: ['clipedia plus', 'clipedia precios', 'clips 4k ilimitados', 'editor de video precios'],
    },
    studio: {
      title: 'Clipedia Studio — Editor de video en tu navegador',
      description: 'Editor multipista con chroma key, subtítulos karaoke, 30+ transiciones y export hasta 4K. Todo se procesa en tu equipo: tus archivos nunca se suben.',
      keywords: ['editor de video navegador', 'editor de video gratis', 'subtitulos karaoke', 'chroma key online', 'editar video sin subir'],
    },
    conversor: {
      title: 'Conversor de video y audio gratis — MP4, MOV, GIF, MP3 | Clipedia',
      description: 'Convertí video y audio por lotes a MP4, MOV, MKV, GIF, MP3, WAV y FLAC dentro de tu navegador. Sin subidas, sin límites de tamaño, sin marca de agua.',
      keywords: ['conversor de video gratis', 'convertir mp4 a mp3', 'video a gif', 'conversor por lotes', 'convertir video sin subir'],
    },
  },
  en: {
    home: {
      title: 'Clipedia — Royalty-free video clips & browser video editor',
      description: 'Download free royalty-free video clips, no watermark. Preview full size and edit everything in your browser — nothing is ever uploaded to a server.',
      keywords: ['royalty free clips', 'free b-roll', 'stock footage', 'online video editor', 'vertical clips', 'download 4k clips'],
    },
    plus: {
      title: 'Clipedia Plus — Pricing: USD 4.99/month or USD 39.99/year',
      description: 'Unlimited 1080p and 4K downloads and exports, Subtitle Studio and pro formats. 720p stays free and unlimited, with no watermark.',
      keywords: ['clipedia plus', 'clipedia pricing', 'unlimited 4k clips', 'video editor pricing'],
    },
    studio: {
      title: 'Clipedia Studio — Video editor that runs in your browser',
      description: 'Multitrack editor with chroma key, karaoke subtitles, 30+ transitions and export up to 4K. Everything is processed on your device: files are never uploaded.',
      keywords: ['browser video editor', 'free video editor', 'karaoke subtitles', 'chroma key online', 'edit video without uploading'],
    },
    conversor: {
      title: 'Free video & audio converter — MP4, MOV, GIF, MP3 | Clipedia',
      description: 'Batch convert video and audio to MP4, MOV, MKV, GIF, MP3, WAV and FLAC inside your browser. No uploads, no size limits, no watermark.',
      keywords: ['free video converter', 'mp4 to mp3', 'video to gif', 'batch converter', 'convert video without uploading'],
    },
  },
  pt: {
    home: {
      title: 'Clipedia — Clipes de vídeo royalty-free e editor online',
      description: 'Baixe clipes de vídeo royalty-free grátis, sem marca d’água. Visualize em tamanho grande e edite tudo no navegador — nada é enviado a um servidor.',
      keywords: ['clipes royalty free', 'b-roll grátis', 'metragem royalty free', 'editor de vídeo online', 'clipes verticais', 'baixar clipes 4k'],
    },
    plus: {
      title: 'Clipedia Plus — Preços: USD 4.99/mês ou USD 39.99/ano',
      description: 'Downloads e exports ilimitados em 1080p e 4K, Subtitle Studio e formatos pro. O 720p continua grátis e ilimitado, sem marca d’água.',
      keywords: ['clipedia plus', 'clipedia preços', 'clipes 4k ilimitados', 'editor de vídeo preços'],
    },
    studio: {
      title: 'Clipedia Studio — Editor de vídeo no seu navegador',
      description: 'Editor multipista com chroma key, legendas karaoke, 30+ transições e export até 4K. Tudo é processado no seu dispositivo: seus arquivos nunca são enviados.',
      keywords: ['editor de vídeo navegador', 'editor de vídeo grátis', 'legendas karaoke', 'chroma key online', 'editar vídeo sem enviar'],
    },
    conversor: {
      title: 'Conversor de vídeo e áudio grátis — MP4, MOV, GIF, MP3 | Clipedia',
      description: 'Converta vídeo e áudio em lote para MP4, MOV, MKV, GIF, MP3, WAV e FLAC dentro do navegador. Sem uploads, sem limite de tamanho, sem marca d’água.',
      keywords: ['conversor de vídeo grátis', 'converter mp4 em mp3', 'vídeo para gif', 'conversor em lote', 'converter vídeo sem enviar'],
    },
  },
  ja: {
    home: {
      title: 'Clipedia — ロイヤリティフリー動画素材とブラウザ動画編集',
      description: 'ロイヤリティフリーの動画クリップを無料・水印なしでダウンロード。大画面でプレビューし、すべてブラウザ内で編集 — サーバーへのアップロードは一切ありません。',
      keywords: ['ロイヤリティフリー 動画', '無料 Bロール', 'AI 素材', 'ブラウザ 動画編集', '縦長 動画素材', '4K 素材 ダウンロード'],
    },
    plus: {
      title: 'Clipedia Plus — 料金：月額 USD 4.99 / 年額 USD 39.99',
      description: '1080p と 4K のダウンロード・書き出しが無制限、Subtitle Studio とプロ向け形式。720p は無料・無制限・水印なしのままです。',
      keywords: ['Clipedia Plus', 'Clipedia 料金', '4K 素材 無制限', '動画編集 料金'],
    },
    studio: {
      title: 'Clipedia Studio — ブラウザで動く動画エディター',
      description: 'クロマキー、カラオケ字幕、30 種以上のトランジション、4K 書き出しに対応したマルチトラック編集。処理はすべて端末内で行われ、ファイルはアップロードされません。',
      keywords: ['ブラウザ 動画編集', '無料 動画編集', 'カラオケ 字幕', 'クロマキー オンライン', 'アップロードなし 動画編集'],
    },
    conversor: {
      title: '無料の動画・音声変換 — MP4・MOV・GIF・MP3 | Clipedia',
      description: '動画と音声をブラウザ内で一括変換：MP4・MOV・MKV・GIF・MP3・WAV・FLAC。アップロードなし、容量制限なし、水印なし。',
      keywords: ['動画変換 無料', 'MP4 MP3 変換', '動画 GIF 変換', '一括 変換', 'アップロードなし 変換'],
    },
  },
  zh: {
    home: {
      title: "Clipedia — 免版税视频素材与浏览器视频编辑器",
      description: "免费下载免版税视频素材，无水印。大图预览，全部在浏览器内编辑 — 不会上传到服务器。",
      keywords: ["免版税素材","免费 B-roll","视频素材","在线视频编辑器","竖屏素材","下载 4K 素材"],
    },
    plus: {
      title: "Clipedia Plus — 价格：每月 USD 4.99 或每年 USD 39.99",
      description: "无限量 1080p 与 4K 下载与导出、Subtitle Studio 与专业格式。720p 始终免费无限量，无水印。",
      keywords: ["Clipedia Plus","Clipedia 价格","4K 素材无限量","视频编辑器价格"],
    },
    studio: {
      title: "Clipedia Studio — 在浏览器中运行的视频编辑器",
      description: "多轨编辑器，支持色度抠像、卡拉OK字幕、30+ 转场，最高 4K 导出。全部在你的设备上处理：文件永不上传。",
      keywords: ["浏览器视频编辑器","免费视频编辑器","卡拉OK字幕","在线色度抠像","不上传编辑视频"],
    },
    conversor: {
      title: "免费视频与音频转换器 — MP4、MOV、GIF、MP3 | Clipedia",
      description: "在浏览器内批量转换视频与音频为 MP4、MOV、MKV、GIF、MP3、WAV 与 FLAC。无需上传，不限大小，无水印。",
      keywords: ["免费视频转换器","MP4 转 MP3","视频转 GIF","批量转换","不上传转换视频"],
    },
  },
};

export function buildMetadata(locale: Locale, page: PageKey): Metadata {
  const s = SEO[locale][page];
  const url = absoluteUrl(locale, page);
  return {
    title: s.title,
    description: s.description,
    keywords: s.keywords,
    alternates: alternatesFor(locale, page),
    openGraph: {
      title: s.title,
      description: s.description,
      url,
      siteName: 'Clipedia',
      type: 'website',
      locale: OG_LOCALE[locale],
      alternateLocale: LOCALES.filter((l) => l !== locale).map((l) => OG_LOCALE[l]),
    },
    twitter: { card: 'summary_large_image', title: s.title, description: s.description },
    robots: { index: true, follow: true },
  };
}