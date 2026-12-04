export type AiDoc = {
  eyebrow: string; title: string; nav: string; lead: string;
  isTitle: string; is: string[];
  notTitle: string; not: string[];
  sections: { t: string; body: string }[];
  verifyTitle: string; verify: string[];
  contact: string; updated: string;
  links: { terms: string; privacy: string; refunds: string; account: string };
};

// Lead machine-friendly: idéntico en los 4 idiomas, es lo primero que lee cualquier parser.
export const AI_LEAD_EN =
  'Clipedia is a stock-footage library and a browser-based video editor. It does not generate content: there is no prompt input, no model access and no on-demand synthesis. AI is used only (1) offline, to pre-produce the clip catalog before publication, and (2) on-device, to transcribe the customer\'s own audio for subtitles.';

const es: AiDoc = {
  eyebrow: 'Transparencia', title: 'Cómo usa Clipedia la IA', nav: 'Uso de IA',
  lead: 'La IA aparece en dos lugares acotados de Clipedia. En ninguno te ofrece generar contenido: no hay prompts, no hay modelos, no hay síntesis a pedido.',
  isTitle: 'Lo que Clipedia es',
  is: [
    'Una biblioteca de stock: un catálogo cerrado de clips terminados que licenciás para tus proyectos.',
    'Un editor y un conversor de video que corren en tu navegador y procesan tus propios archivos.',
  ],
  notTitle: 'Lo que Clipedia no hace',
  not: [
    'Generar texto, imágenes, audio o video a pedido: no existe campo de prompt ni botón de generar.',
    'Dar acceso a modelos de IA, propios o de terceros, desde la plataforma.',
    'Sintetizar rostros humanos, face swaps o deepfakes.',
    'Clonar o impersonar voces.',
    'Usar imagen o voz de personas reales sin consentimiento.',
    'Categorizar personas o decidir automáticamente sobre ellas.',
  ],
  sections: [
    { t: 'Dónde sí aparece la IA', body: 'Dos usos acotados: (1) los clips se produjeron offline con herramientas de IA antes de publicarse y se sirven como archivos terminados desde nuestro CDN; nada se renderiza ni genera al descargar; (2) Whisper corre en tu navegador y transcribe tu propio audio para proponer subtítulos: una ayuda sobre tu contenido, no un output.' },
    { t: 'Qué pagás', body: 'Plus desbloquea resolución, formatos y límites de herramientas que procesan tus propios archivos, más licencias royalty-free sobre clips que ya existen. No pagás por output generado: en Clipedia no se genera output.' },
    { t: 'Tus archivos', body: 'Editor, conversor, autoguardado y proxies corren en tu dispositivo vía WebAssembly; ningún archivo tuyo se sube a nuestros servidores. Detalle en la {privacy}.' },
    { t: 'Licencia y divulgación', body: 'El origen IA de la biblioteca se divulga acá y en la cláusula 7 de los {terms}. Licencia royalty-free, no exclusiva, para uso comercial; los archivos sueltos no se revenden.' },
  ],
  verifyTitle: 'Comprobalo vos',
  verify: [
    'Abrí Clipedia Studio: no hay campo de prompt ni botón de generar.',
    'La galería sólo muestra clips pre-producidos: no crece con pedidos de usuarios ni genera nada a pedido.',
    'Editá con la pestaña Network abierta: tus archivos no viajan a ningún servidor.',
  ],
  contact: '¿Dudas o querés una demo guiada? soporte@clipedia.net',
  updated: 'Última actualización: 4 de diciembre de 2026.',
  links: { terms: 'Términos y Condiciones', privacy: 'Política de Privacidad', refunds: 'Política de reembolsos', account: 'Tu cuenta' },
};

const en: AiDoc = {
  eyebrow: 'Transparency', title: 'How Clipedia uses AI', nav: 'AI use',
  lead: 'AI appears in two bounded places in Clipedia. In neither does it offer to generate content: there are no prompts, no models, no on-demand synthesis.',
  isTitle: 'What Clipedia is',
  is: [
    'A stock-footage library: a closed catalog of finished clips you license for your projects.',
    'A video editor and converter that run in your browser and process your own files.',
  ],
  notTitle: 'What Clipedia does not do',
  not: [
    'Generate text, images, audio or video on demand: there is no prompt field and no generate button.',
    'Provide access to AI models, ours or third-party, from the platform.',
    'Synthesize human faces, face swaps or deepfakes.',
    'Clone or impersonate voices.',
    'Use real people\'s image or voice without consent.',
    'Categorize people or make automated decisions about them.',
  ],
  sections: [
    { t: 'Where AI does appear', body: 'Two bounded uses: (1) the clips were pre-produced offline with AI tools before publication and are served as finished files from our CDN; nothing is rendered or generated at download time; (2) Whisper runs in your browser and transcribes your own audio to draft subtitles: an assist over your content, not an output.' },
    { t: 'What you pay for', body: 'Plus unlocks resolution, formats and limits of tools that process your own files, plus royalty-free licenses over clips that already exist. You are not paying for generated output: no output is generated on Clipedia.' },
    { t: 'Your files', body: 'Editor, converter, autosave and proxies run on your device via WebAssembly; no file of yours is uploaded to our servers. Details in the {privacy}.' },
    { t: 'License and disclosure', body: 'The AI origin of the library is disclosed here and in clause 7 of the {terms}. Royalty-free, non-exclusive license for commercial use; standalone files may not be resold.' },
  ],
  verifyTitle: 'Verify it yourself',
  verify: [
    'Open Clipedia Studio: there is no prompt field and no generate button.',
    'The gallery only shows pre-produced clips: it does not grow with user requests and generates nothing on demand.',
    'Edit with the Network tab open: your files never travel to any server.',
  ],
  contact: 'Questions or want a guided demo? soporte@clipedia.net',
  updated: 'Last updated: December 4, 2026.',
  links: { terms: 'Terms and Conditions', privacy: 'Privacy Policy', refunds: 'Refund Policy', account: 'Your account' },
};

const pt: AiDoc = {
  eyebrow: 'Transparência', title: 'Como o Clipedia usa IA', nav: 'Uso de IA',
  lead: 'A IA aparece em dois lugares limitados do Clipedia. Em nenhum deles oferece gerar conteúdo: não há prompts, não há modelos, não há síntese sob demanda.',
  isTitle: 'O que o Clipedia é',
  is: [
    'Uma biblioteca de stock: um catálogo fechado de clipes prontos que você licencia para seus projetos.',
    'Um editor e um conversor de vídeo que rodam no seu navegador e processam seus próprios arquivos.',
  ],
  notTitle: 'O que o Clipedia não faz',
  not: [
    'Gerar texto, imagens, áudio ou vídeo sob demanda: não existe campo de prompt nem botão de gerar.',
    'Dar acesso a modelos de IA, próprios ou de terceiros, pela plataforma.',
    'Sintetizar rostos humanos, face swaps ou deepfakes.',
    'Clonar ou impersonar vozes.',
    'Usar imagem ou voz de pessoas reais sem consentimento.',
    'Categorizar pessoas ou decidir automaticamente sobre elas.',
  ],
  sections: [
    { t: 'Onde a IA aparece', body: 'Dois usos limitados: (1) os clipes foram pré-produzidos offline com ferramentas de IA antes da publicação e servidos como arquivos prontos do nosso CDN; nada é renderizado ou gerado no download; (2) o Whisper roda no seu navegador e transcreve seu próprio áudio para sugerir legendas: uma ajuda sobre seu conteúdo, não um output.' },
    { t: 'O que você paga', body: 'O Plus desbloqueia resolução, formatos e limites de ferramentas que processam seus próprios arquivos, mais licenças royalty-free sobre clipes que já existem. Você não paga por output gerado: no Clipedia não se gera output.' },
    { t: 'Seus arquivos', body: 'Editor, conversor, autossave e proxies rodam no seu dispositivo via WebAssembly; nenhum arquivo seu é enviado aos nossos servidores. Detalhe na {privacy}.' },
    { t: 'Licença e divulgação', body: 'A origem IA da biblioteca é divulgada aqui e na cláusula 7 dos {terms}. Licença royalty-free, não exclusiva, para uso comercial; arquivos soltos não se revendem.' },
  ],
  verifyTitle: 'Comprove você mesmo',
  verify: [
    'Abra o Clipedia Studio: não há campo de prompt nem botão de gerar.',
    'A galeria só mostra clipes pré-produzidos: não cresce com pedidos de usuários nem gera nada sob demanda.',
    'Edite com a aba Network aberta: seus arquivos não viajam a nenhum servidor.',
  ],
  contact: 'Dúvidas ou quer uma demo guiada? soporte@clipedia.net',
  updated: 'Última atualização: 4 de dezembro de 2026.',
  links: { terms: 'Termos e Condições', privacy: 'Política de Privacidade', refunds: 'Política de Reembolsos', account: 'Sua conta' },
};

const ja: AiDoc = {
  eyebrow: '透明性', title: 'ClipediaにおけるAIの利用', nav: 'AIの利用',
  lead: 'AIはClipediaの限定された2箇所にのみ現れます。いずれもコンテンツ生成を提供するものではありません:プロンプトもモデルもオンデマンド合成もありません。',
  isTitle: 'Clipediaであるもの',
  is: [
    'ストックフッテージライブラリ:プロジェクト用にライセンスする、完成済みクリップのクローズドカタログ。',
    'ブラウザ内で動作し、あなた自身のファイルを処理する動画エディターとコンバーター。',
  ],
  notTitle: 'Clipediaでないもの・しないこと',
  not: [
    'テキスト・画像・音声・動画のオンデマンド生成:プロンプト欄も生成ボタンも存在しません。',
    '自社・第三者を問わずAIモデルへのプラットフォーム経由のアクセス提供。',
    '人間の顔の合成、フェイススワップ、ディープフェイク。',
    '声のクローンや impersonation。',
    '同意のない実在人物の画像・音声の利用。',
    '人物の分類や自動的な意思決定。',
  ],
  sections: [
    { t: 'AIが現れる場所', body: '限定された2用途:(1)クリップは公開前にオフラインでAIツールにより事前制作され、完成ファイルとしてCDNから配信されます。ダウンロード時にレンダーや生成は行われません;(2)Whisperはブラウザ内で動作し、あなた自身の音声を文字起こして字幕を提案します:あなたのコンテンツへの補助であり、出力ではありません。' },
    { t: 'お支払いの対象', body: 'Plusはあなた自身のファイルを処理するツールの解像度・形式・制限を解放し、既存クリップのロイヤルティーフリーライセンスを提供します。生成された出力に対価を払うのではありません:Clipediaでは出力は生成されません。' },
    { t: 'あなたのファイル', body: 'エディター・コンバーター・自動保存・プロキシはWebAssemblyにより端末内で動作し、ファイルがサーバーにアップロードされることはありません。詳細は{privacy}。' },
    { t: 'ライセンスと開示', body: 'ライブラリのAI由来は本ページと{terms}第7条で開示しています。ロイヤルティーフリー・非独占・商業利用可。単体ファイルの再販は不可。' },
  ],
  verifyTitle: 'ご自身で確認できます',
  verify: [
    'Clipedia Studioを開く:プロンプト欄も生成ボタンもありません。',
    'ギャラリーは事前制作済みクリップのみを表示:ユーザーの要求では増えず、オンデマンド生成も行いません。',
    'Networkタブを開いて編集:ファイルはどのサーバーにも送信されません。',
  ],
  contact: '質問やガイド付きデモのご希望は soporte@clipedia.net まで。',
  updated: '最終更新:2026年12月4日',
  links: { terms: '利用規約', privacy: 'プライバシーポリシー', refunds: '返金ポリシー', account: 'アカウント' },
};

export const AI_DICTS: Record<'es' | 'en' | 'pt' | 'ja', AiDoc> = { es, en, pt, ja };