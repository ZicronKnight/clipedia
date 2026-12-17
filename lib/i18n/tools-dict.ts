// Diccionarios de las 3 herramientas del Studio (Comentarios · Medios · Opening)
// Formato compacto: claves + valores alineados por idioma, con verificación en runtime.
export type ToolsLocale = 'es' | 'en' | 'pt' | 'ja' | 'zh';

function zip(keys: string[], vals: string[]): Record<string, string> {
  if (keys.length !== vals.length) throw new Error('tools-dict: desalineación ' + keys.length + '/' + vals.length);
  const o: Record<string, string> = {};
  keys.forEach((k, i) => { o[k] = vals[i]; });
  return o;
}

/* ───────────────────────── COMENTARIOS ───────────────────────── */
const CK = ['title','sub','close','previewAlt','rendering','appearance','dark','light','rounded','pngBg','author','random','randomTip','uploadAvatar','removePhoto','displayNamePh','userPh','replyUserPh','verifiedTip','verified','message','restoreTip','restore','textPh','chars','metrics','liked','like','time','likes','replies','retweets','views','cancel','copied','copyPng','downloadPng','insert','defaultText'];
const CVK = ['insta-post','insta-reels','tiktok-reply','tiktok-video','tw-post','yt-video','yt-shorts'];

const commentEs = zip(CK, ['Estudio de Comentarios','Generador de stickers para redes sociales','Cerrar','Vista previa del comentario','Renderizando comentario…','Apariencia','Modo Oscuro','Modo Claro','Redondeado','Fondo PNG','Perfil del Autor','Al azar','Generar usuario y números al azar','Subir imagen de avatar','Quitar foto','Nombre visible','usuario','usuario_respondido','Insignia de cuenta verificada','Verificado','Mensaje del Comentario','Restaurar texto de ejemplo','Restaurar','Escribí el comentario acá...','caracteres','Métricas e Interacción','Con Like','Dar Like','Tiempo','Likes','Respuestas','Retweets','Visualizaciones','Cancelar','Copiado','Copiar PNG','Descargar PNG','Agregar a la timeline','Escribí cualquier comentario y mirá cómo queda']);
const commentEn = zip(CK, ['Comment Studio','Social media sticker generator','Close','Comment preview','Rendering comment…','Appearance','Dark Mode','Light Mode','Rounded','PNG Background','Author Profile','Randomize','Generate a random user and numbers','Upload avatar image','Remove photo','Display name','username','replied_username','Verified account badge','Verified','Comment Message','Restore sample text','Restore','Write the comment here...','characters','Metrics & Interaction','Liked','Like','Time','Likes','Replies','Retweets','Views','Cancel','Copied','Copy PNG','Download PNG','Add to timeline','Type any comment and see how it looks']);
const commentPt = zip(CK, ['Estúdio de Comentários','Gerador de stickers para redes sociais','Fechar','Prévia do comentário','Renderizando comentário…','Aparência','Modo Escuro','Modo Claro','Arredondado','Fundo PNG','Perfil do Autor','Aleatório','Gerar usuário e números aleatórios','Enviar imagem de avatar','Remover foto','Nome visível','usuário','usuário_respondido','Selo de conta verificada','Verificado','Mensagem do Comentário','Restaurar texto de exemplo','Restaurar','Escreva o comentário aqui...','caracteres','Métricas e Interação','Curtido','Curtir','Tempo','Curtidas','Respostas','Retweets','Visualizações','Cancelar','Copiado','Copiar PNG','Baixar PNG','Adicionar à timeline','Escreva qualquer comentário e veja como fica']);
const commentJa = zip(CK, ['コメントスタジオ','SNSスタンプ生成ツール','閉じる','コメントのプレビュー','コメントを描画中…','外観','ダークモード','ライトモード','角丸','PNG背景','投稿者プロフィール','ランダム','ユーザーと数値をランダム生成','アバター画像をアップロード','写真を削除','表示名','ユーザー名','返信先ユーザー','認証バッジ','認証済み','コメント本文','サンプル文に戻す','リセット','ここにコメントを入力...','文字','指標とリアクション','いいね済み','いいねする','時間','いいね','返信','リツイート','表示回数','キャンセル','コピー済み','PNGをコピー','PNGをダウンロード','タイムラインに追加','コメントを入力して見た目を確認']);

const commentZh = zip(CK, [
  "评论工作室",
  "社交媒体贴纸生成器",
  "关闭",
  "评论预览",
  "正在渲染评论…",
  "外观",
  "深色模式",
  "浅色模式",
  "圆角",
  "PNG 背景",
  "作者资料",
  "随机",
  "随机生成用户名与数据",
  "上传头像图片",
  "移除头像",
  "显示名称",
  "用户名",
  "被回复用户",
  "认证账号徽章",
  "已认证",
  "评论内容",
  "恢复示例文本",
  "重置",
  "在这里输入评论…",
  "字符",
  "互动数据",
  "已点赞",
  "点赞",
  "时间",
  "点赞数",
  "回复数",
  "转推数",
  "浏览量",
  "取消",
  "已复制",
  "复制 PNG",
  "下载 PNG",
  "添加到时间轴",
  "输入任意评论，实时查看效果",
]);
const varEs = zip(CVK, ['Comentario de Post','Respuesta en Reels','Sticker de Respuesta','Comentario de Video','Post / Respuesta','Comentario de Video','Sticker de Shorts']);
const varEn = zip(CVK, ['Post Comment','Reels Reply','Reply Sticker','Video Comment','Post / Reply','Video Comment','Shorts Sticker']);
const varPt = zip(CVK, ['Comentário de Post','Resposta em Reels','Sticker de Resposta','Comentário de Vídeo','Post / Resposta','Comentário de Vídeo','Sticker de Shorts']);
const varJa = zip(CVK, ['投稿コメント','リール返信','返信スタンプ','動画コメント','投稿 / 返信','動画コメント','ショートスタンプ']);

const varZh = zip(CVK, [
  "帖子评论",
  "Reels 回复",
  "回复贴纸",
  "视频评论",
  "帖子 / 回复",
  "视频评论",
  "Shorts 贴纸",
]);
/* ───────────────────────── MEDIOS ───────────────────────── */
const MK = ['title','tagline','tabStickers','tabSfx','close','muteTip','muted','audio','categories','filterCat','clearFilter','items','noCatMatch','favorites','recents','localTitle','localBody','preview','expand','collapse','pause','play','progress','loopOn','loopOnce','loopToggle','loop','listenSfx','customizeSticker','audioStudio','reset','volume','pitch','stickerText','secondText','mainColor','customColor','size','duration','posGrid','position','looping','once','fadeIn','fadeOut','random','rendering','addAudio','addImage','sfxNote','stickerNote','searchSfx','searchSticker','showing','filterByCat','catAll','sortItems','sort','sortAz','sortLong','sortShort','sortLoop','sortOnce','noStickers','favRemove','favAdd','favorite','animated','stop','listen','loadingLib','libError','retry','noSfx','emojiAdd','emojis','stickersLocal','sfxLocal','addNamedAudio','addNamedVideo','frames','canvas'];
const mediaEs = zip(MK, ['Generador de','Stickers TikTok & sfxLib HD · 100% local','✨ Stickers','🔊 Sonidos','Cerrar','Silenciar previsualización de audio','Silenciado','Audio','Categorías','Filtrar categoría…','Limpiar filtro','elementos','Ninguna categoría coincide con','Favoritos','Recientes','TUS ARCHIVOS, LOCAL','Stickers generados en tu navegador. Tus archivos nunca salen de esta pestaña.','Vista Previa','Ampliar vista previa','Reducir vista previa','Pausar','Reproducir','Progreso de animación','Bucle activado','Reproducir una sola vez','Alternar bucle','Bucle','Escuchar sonido','Personalizar Sticker','Estudio de Audio','Restablecer','Volumen','Tono','Texto del sticker','Segundo texto','Color principal','Color personalizado','Tamaño','Duración','Posición inicial','Posición','🔁 En bucle','➡️ Una vez','Fade in','Fade out','Al azar','Renderizando HD…','➕ Agregar a pista de audio','➕ Agregar a pista de imagen','Audio profesional royalty-free · Sin tono ni volumen se entrega el MP3 original','frames PNG alfa','Buscar sonido (ej. pop, whoosh, boing)...','Buscar sticker (ej. corazones, pov, fuego)...','Mostrando','Filtrar por categoría','Categoría · Todos','Ordenar elementos','Ordenar','Nombre A-Z','Más largos','Más cortos','Bucle primero','Animado primero','No hay stickers en esta vista.','Quitar de favoritos','Guardar en favoritos','Favorito','Animado','Detener','Escuchar','Cargando biblioteca de sonidos…','No se pudo cargar la biblioteca','↺ Reintentar','No hay sonidos en esta vista.','Agregar emoticon','Emoticones','Stickers','Sonidos','Agregar a audio','Agregar a video','frames','Lienzo']);
const mediaEn = zip(MK, ['Media','TikTok stickers & HD sfxLib · 100% local','✨ Stickers','🔊 Sounds','Close','Mute audio preview','Muted','Audio','Categories','Filter category…','Clear filter','items','No category matches','Favorites','Recent','YOUR FILES, LOCAL','Stickers generated in your browser. Your files never leave this tab.','Preview','Expand preview','Collapse preview','Pause','Play','Animation progress','Loop enabled','Play once','Toggle loop','Loop','Listen to sound','Customize Sticker','Audio Studio','Reset','Volume','Pitch','Sticker text','Second text','Main color','Custom color','Size','Duration','Initial position','Position','🔁 Looping','➡️ Once','Fade in','Fade out','Randomize','Rendering HD…','➕ Add to audio track','➕ Add to image track','Royalty-free pro audio · With no pitch or volume change the original MP3 is delivered','alpha PNG frames','Search sound (e.g. pop, whoosh, boing)...','Search sticker (e.g. hearts, pov, fire)...','Showing','Filter by category','Category · All','Sort items','Sort','Name A-Z','Longest','Shortest','Looping first','Animated first','No stickers in this view.','Remove from favorites','Save to favorites','Favorite','Animated','Stop','Listen','Loading sound library…','Could not load the library','↺ Retry','No sounds in this view.','Add emoji','Emojis','Stickers','Sounds','Add to audio','Add to video','frames','Canvas']);
const mediaPt = zip(MK, ['Gerador de','Stickers TikTok & sfxLib HD · 100% local','✨ Stickers','🔊 Sons','Fechar','Silenciar prévia de áudio','Silenciado','Áudio','Categorias','Filtrar categoria…','Limpar filtro','itens','Nenhuma categoria corresponde a','Favoritos','Recentes','SEUS ARQUIVOS, LOCAL','Stickers gerados no seu navegador. Seus arquivos nunca saem desta aba.','Prévia','Ampliar prévia','Reduzir prévia','Pausar','Reproduzir','Progresso da animação','Loop ativado','Reproduzir uma vez','Alternar loop','Loop','Ouvir som','Personalizar Sticker','Estúdio de Áudio','Restaurar','Volume','Tom','Texto do sticker','Segundo texto','Cor principal','Cor personalizada','Tamanho','Duração','Posição inicial','Posição','🔁 Em loop','➡️ Uma vez','Fade in','Fade out','Aleatório','Renderizando HD…','➕ Adicionar à pista de áudio','➕ Adicionar à pista de imagem','Áudio profissional royalty-free · Sem tom nem volume o MP3 original é entregue','frames PNG alfa','Buscar som (ex. pop, whoosh, boing)...','Buscar sticker (ex. corações, pov, fogo)...','Mostrando','Filtrar por categoria','Categoria · Todos','Ordenar itens','Ordenar','Nome A-Z','Mais longos','Mais curtos','Loop primeiro','Animado primeiro','Nenhum sticker nesta vista.','Remover dos favoritos','Salvar nos favoritos','Favorito','Animado','Parar','Ouvir','Carregando biblioteca de sons…','Não foi possível carregar a biblioteca','↺ Tentar novamente','Nenhum som nesta vista.','Adicionar emoji','Emojis','Stickers','Sons','Adicionar ao áudio','Adicionar ao vídeo','frames','Tela']);
const mediaJa = zip(MK, ['メディア','TikTokスタンプ & HD効果音 · 100%ローカル','✨ スタンプ','🔊 効果音','閉じる','音声プレビューをミュート','ミュート中','音声','カテゴリ','カテゴリを絞り込む…','絞り込みを解除','件','一致するカテゴリがありません','お気に入り','最近使用','ファイルはローカル','スタンプはブラウザ内で生成。ファイルはこのタブから出ません。','プレビュー','プレビューを拡大','プレビューを縮小','一時停止','再生','アニメーション進行','ループ有効','1回だけ再生','ループ切替','ループ','音を聴く','スタンプをカスタマイズ','音声スタジオ','リセット','音量','ピッチ','スタンプのテキスト','2つ目のテキスト','メインカラー','カスタムカラー','サイズ','長さ','初期位置','位置','🔁 ループ','➡️ 1回','フェードイン','フェードアウト','ランダム','HD描画中…','➕ 音声トラックに追加','➕ 画像トラックに追加','ロイヤルティーフリー音源 · ピッチと音量を変更しない場合は元のMP3を出力','アルファPNGフレーム','効果音を検索(例: pop, whoosh, boing)...','スタンプを検索(例: ハート, pov, 炎)...','表示中','カテゴリで絞り込む','カテゴリ · すべて','並べ替え','並べ替え','名前 A-Z','長い順','短い順','ループ優先','アニメ優先','このビューにスタンプはありません。','お気に入りから削除','お気に入りに保存','お気に入り','アニメ','停止','聴く','効果音ライブラリを読み込み中…','ライブラリを読み込めませんでした','↺ 再試行','このビューに効果音はありません。','絵文字を追加','絵文字','スタンプ','効果音','音声に追加','動画に追加','フレーム','キャンバス']);

const mediaZh = zip(MK, [
  "媒体",
  "TikTok 贴纸 & 高清音效 · 100% 本地",
  "✨ 贴纸",
  "🔊 音效",
  "关闭",
  "静音音频预览",
  "已静音",
  "音频",
  "分类",
  "筛选分类…",
  "清除筛选",
  "项",
  "没有匹配的分类",
  "收藏",
  "最近使用",
  "你的文件，本地处理",
  "贴纸在浏览器内生成，文件不会离开此标签页。",
  "预览",
  "放大预览",
  "缩小预览",
  "暂停",
  "播放",
  "动画进度",
  "循环已开启",
  "仅播放一次",
  "切换循环",
  "循环",
  "试听音效",
  "自定义贴纸",
  "音频工作室",
  "重置",
  "音量",
  "音调",
  "贴纸文字",
  "第二段文字",
  "主色",
  "自定义颜色",
  "大小",
  "时长",
  "初始位置",
  "位置",
  "🔁 循环",
  "➡️ 一次",
  "淡入",
  "淡出",
  "随机",
  "正在渲染高清…",
  "➕ 添加到音轨",
  "➕ 添加到图像轨",
  "免版税专业音频 · 不调整音调与音量时输出原始 MP3",
  "PNG 透明帧",
  "搜索音效（如 pop、whoosh、boing）…",
  "搜索贴纸（如爱心、pov、火焰）…",
  "显示",
  "按分类筛选",
  "分类 · 全部",
  "排序方式",
  "排序",
  "名称 A-Z",
  "时长最长",
  "时长最短",
  "循环优先",
  "动画优先",
  "此视图中没有贴纸。",
  "取消收藏",
  "加入收藏",
  "收藏",
  "动画",
  "停止",
  "试听",
  "正在加载音效库…",
  "无法加载音效库",
  "↺ 重试",
  "此视图中没有音效。",
  "添加表情",
  "表情",
  "贴纸",
  "音效",
  "添加到音频",
  "添加到视频",
  "帧",
  "画布",
]);
const CATK = ['Todos','TikTok','YouTube','Redes','UI','Interfaz','Favoritos','Recientes','Transiciones','Notificaciones','Impactos','Comedia'];
const catEs = zip(CATK, ['Todos','TikTok','YouTube','Redes','UI','Interfaz','Favoritos','Recientes','Transiciones','Notificaciones','Impactos','Comedia']);
const catEn = zip(CATK, ['All','TikTok','YouTube','Social','UI','Interface','Favorites','Recent','Transitions','Notifications','Impacts','Comedy']);
const catPt = zip(CATK, ['Todos','TikTok','YouTube','Redes','UI','Interface','Favoritos','Recentes','Transições','Notificações','Impactos','Comédia']);
const catJa = zip(CATK, ['すべて','TikTok','YouTube','SNS','UI','インターフェース','お気に入り','最近使用','トランジション','通知','インパクト','コメディ']);

const catZh = zip(CATK, [
  "全部",
  "TikTok",
  "YouTube",
  "社交",
  "UI",
  "界面",
  "收藏",
  "最近使用",
  "转场",
  "通知",
  "冲击",
  "搞笑",
]);
const POSK = ['tl','tc','tr','ml','mc','mr','bl','bc','br'];
const posEs = zip(POSK, ['Sup. Izq','Arriba','Sup. Der','Izquierda','Centro','Derecha','Inf. Izq','Abajo','Inf. Der']);
const posEn = zip(POSK, ['Top Left','Top','Top Right','Left','Center','Right','Bottom Left','Bottom','Bottom Right']);
const posPt = zip(POSK, ['Sup. Esq','Topo','Sup. Dir','Esquerda','Centro','Direita','Inf. Esq','Base','Inf. Dir']);
const posJa = zip(POSK, ['左上','上','右上','左','中央','右','左下','下','右下']);

const posZh = zip(POSK, [
  "左上",
  "上",
  "右上",
  "左",
  "居中",
  "右",
  "左下",
  "下",
  "右下",
]);
// Stickers: [nombre, texto1, texto2, etiqueta1, etiqueta2]
type StkTuple = [string, string?, string?, string?, string?];
const SK = ['tiktok-hearts','double-tap','tiktok-follow','point-down','fire-streak','pov-badge','poll-box','share-arrow','alert-ojo','subscribe','bell','like','heart','stars','counter','check','badge','spinner'];
const stkEs: StkTuple[] = [['Lluvia Corazones'],['Doble Tap ❤️'],['¡Sígueme! +','SÍGUEME','SIGUIENDO','Texto inicial','Texto al tocar'],['Mira abajo 👇'],['Fuego Viral 🔥'],['Etiqueta POV','POV: ES REAL',undefined,'Texto de etiqueta'],['Caja Pregunta','PREGUNTA RÁPIDA','¿QUÉ OPINAS? 👇','Encabezado','Pregunta'],['Compartir ↗'],['¡OJO! Alerta','¡ESPERA! 🚨',undefined,'Texto de alerta'],['Suscribirse','SUSCRIBIRSE','SUSCRIPTO','Texto inicial','Texto al tocar'],['Campanita'],['Me gusta 👍'],['Corazón latido'],['5 Estrellas ⭐'],['Contador Likes',undefined,undefined,'Cantidad objetivo'],['Check Verificado'],['Badge NUEVO','NUEVO VIDEO 🔥',undefined,'Texto del badge'],['Cargando']];
const stkEn: StkTuple[] = [['Heart Rain'],['Double Tap ❤️'],['Follow Me +','FOLLOW','FOLLOWING','Initial text','Text after tap'],['Look Below 👇'],['Viral Fire 🔥'],['POV Label',"POV: IT'S REAL",undefined,'Label text'],['Question Box','QUICK QUESTION','WHAT DO YOU THINK? 👇','Header','Question'],['Share ↗'],['WATCH OUT! Alert','WAIT! 🚨',undefined,'Alert text'],['Subscribe','SUBSCRIBE','SUBSCRIBED','Initial text','Text after tap'],['Bell'],['Like 👍'],['Beating Heart'],['5 Stars ⭐'],['Like Counter',undefined,undefined,'Target amount'],['Verified Check'],['NEW Badge','NEW VIDEO 🔥',undefined,'Badge text'],['Loading']];
const stkPt: StkTuple[] = [['Chuva de Corações'],['Duplo Toque ❤️'],['Siga-me +','SEGUIR','SEGUINDO','Texto inicial','Texto ao tocar'],['Olhe abaixo 👇'],['Fogo Viral 🔥'],['Etiqueta POV','POV: É REAL',undefined,'Texto da etiqueta'],['Caixa de Pergunta','PERGUNTA RÁPIDA','O QUE VOCÊ ACHA? 👇','Cabeçalho','Pergunta'],['Compartilhar ↗'],['ATENÇÃO! Alerta','ESPERE! 🚨',undefined,'Texto de alerta'],['Inscrever-se','INSCREVER-SE','INSCRITO','Texto inicial','Texto ao tocar'],['Sininho'],['Curtir 👍'],['Coração pulsante'],['5 Estrelas ⭐'],['Contador de Curtidas',undefined,undefined,'Quantidade alvo'],['Check Verificado'],['Badge NOVO','NOVO VÍDEO 🔥',undefined,'Texto do badge'],['Carregando']];
const stkJa: StkTuple[] = [['ハートの雨'],['ダブルタップ ❤️'],['フォローして +','フォロー','フォロー中','最初のテキスト','タップ後のテキスト'],['下を見て 👇'],['バイラルファイア 🔥'],['POVラベル','POV:本物です',undefined,'ラベルのテキスト'],['質問ボックス','クイック質問','どう思う? 👇','見出し','質問'],['シェア ↗'],['注意! アラート','待って! 🚨',undefined,'アラートのテキスト'],['登録する','登録する','登録済み','最初のテキスト','タップ後のテキスト'],['ベル'],['いいね 👍'],['鼓動するハート'],['星5つ ⭐'],['いいねカウンター',undefined,undefined,'目標値'],['認証チェック'],['NEWバッジ','新着動画 🔥',undefined,'バッジのテキスト'],['読み込み中']];

const stkZh: StkTuple[] = [
  [
    "爱心雨"
  ],
  [
    "双击 ❤️"
  ],
  [
    "关注我 +",
    "关注",
    "已关注",
    "初始文字",
    "点击后文字"
  ],
  [
    "看下面 👇"
  ],
  [
    "爆火火焰 🔥"
  ],
  [
    "POV 标签",
    "POV：这是真的",
    undefined,
    "标签文字"
  ],
  [
    "提问框",
    "快速提问",
    "你怎么看？👇",
    "标题",
    "问题"
  ],
  [
    "分享 ↗"
  ],
  [
    "注意！提醒",
    "等一下！🚨",
    undefined,
    "提醒文字"
  ],
  [
    "订阅",
    "订阅",
    "已订阅",
    "初始文字",
    "点击后文字"
  ],
  [
    "小铃铛"
  ],
  [
    "点赞 👍"
  ],
  [
    "跳动爱心"
  ],
  [
    "五星 ⭐"
  ],
  [
    "点赞计数器",
    undefined,
    undefined,
    "目标数量"
  ],
  [
    "认证对勾"
  ],
  [
    "NEW 徽章",
    "新视频 🔥",
    undefined,
    "徽章文字"
  ],
  [
    "加载中"
  ]
];
function stkMap(rows: StkTuple[]) {
  const o: Record<string, { n: string; t1?: string; t2?: string; l1?: string; l2?: string }> = {};
  SK.forEach((id, i) => { const r = rows[i]; o[id] = { n: r[0], t1: r[1], t2: r[2], l1: r[3], l2: r[4] }; });
  return o;
}

/* ───────────────────────── OPENING ───────────────────────── */
const OK = ['brand','by','headline','sub','close','preview','formatGroup','popular','presetsTitle','cfgTitle','cfgLogo','cfgCta','reset','mainText','subtitle','mainTextPh','subtitlePh','neonColors','primaryColor','secondaryColor','background','bgTop','bgBottom','alpha','titleColor','subtitleColor','preset','composition','stClassic','stTop','stUnderline','stBadge','stMinimal','stSplit','position','horiz','vert','textSize','skew','spacing','lineSpacing','subSpacing','glow','font','animation','duration','sec4','sec6','sec8','anPop','anZoom','anFade','anSlideUp','anSlideLeft','anRise','anBounce','anWave','anType','anGlitch','crownDefault','alphaDetected','uploadHint','changeLogo','uploadLogo','useCrown','shadowGlow','noEffect','neonGlow','shadow','shadowColor','glowIntensity','shadowBlur','glowLine','glowVisible','glowOff','logoSize','rotation','entryAnim','anElastic','anSpin','anFloat','btnText','btnTextPh','bell','btnGradient','gradStart','gradEnd','btnFont','btnSize','storyboard','editing','editingText','editingLogo','editingCta','scene1','scene2','scene3','disabled','mainTextFallback','logoFallback','yourLogo','ctaFallback','generate','generating','cancel','errSupport','errCodec','errRender','errEmpty','errCancelled','errHidden','errFormat','errLogo','errExport','logoAlt','fontImpact','fontCondensed','fontTech','fontSerif','fontMono'];
const openEs = zip(OK, ['Opening Studio','by Clipedia','Crea intros increíbles para tus videos','Elegí un preset y activá solo las escenas que quieras incluir.','Cerrar','Vista Previa','Formato de vista previa','★ Popular','✦ Presets Destacados','⚙ Configuración · Texto Principal','⚙ Configuración · Logo / Emblema','⚙ Configuración · Botón Suscríbete','Restablecer ↺','Texto Principal','Subtítulo','YOUR CHANNEL','Suscríbete y activa la campanita','Colores Neón','Color primario','Color secundario','Fondo','Fondo superior','Fondo inferior','Alpha','Color del título','Color del subtítulo','Preset','Estilo de composición','Clásico · título + destello','Subtítulo arriba','Subrayado neón','Etiqueta superior','Minimalista','Separación amplia','Posición','Horizontal (X)','Vertical (Y)','Tamaño Texto','Inclinación','Espaciado','Espaciado vertical del título','Separación título / subtítulo','Brillo Neón','Fuente','Animación','Duración','4 seg','6 seg','8 seg','Zoom Pop','Zoom progresivo','Fundido','Deslizar arriba','Deslizar lateral','Aparición con enfoque','Rebote','Onda de letras','Máquina de escribir','Glitch','Emblema Corona (Por defecto)','Canal alfa PNG detectado automáticamente.','Subí un PNG transparente o SVG para aplicar glow/sombra.','Cambiar Logo','⬆ Subir PNG / SVG','Usar Corona','Sombra / Glow de fondo','Sin efecto','Glow Neón','Sombra','Color de sombra o glow','Intensidad Glow','Difuminado Sombra','Línea Glow','Visible detrás del logo','Desactivada','Tamaño Logo','Rotación','Animación de entrada','Rebote Elástico','Giro 180°','Flotación Suave','Texto del botón','¡Suscríbete!','🔔 Campanita','Degradé Botón (2 colores)','Color inicio degradé','Color fin degradé','Fuente de Texto','Tamaño Botón','🎞 Línea de Tiempo (Seleccioná un bloque para editarlo)','Editando:','Texto','Logo','Suscríbete','Escena 1','Escena 2','Escena 3','Desactivada','Texto principal','Logo / Emblema','Tu Logo','¡Suscríbete!','Generar Intro','Generando','Cancelar','Tu navegador no soporta exportación directa. Probá con Chrome o Edge.','No se encontró un códec WebM compatible.','Error al renderizar la intro.','El video exportado quedó vacío.','Exportación cancelada.','La pestaña pasó a segundo plano y el render se detuvo. Volvé a generar la intro con esta pestaña visible.','Formato no soportado. Usá PNG, JPG, WebP o SVG.','No se pudo cargar el logo.','No se pudo exportar el video.','Logo PNG','Impact Bold','Condensed','Tech Sans','Serif','Pixel Mono']);
const openEn = zip(OK, ['Opening Studio','by Clipedia','Create stunning intros for your videos','Pick a preset and enable only the scenes you want.','Close','Preview','Preview format','★ Popular','✦ Featured Presets','⚙ Settings · Main Title','⚙ Settings · Logo / Emblem','⚙ Settings · Subscribe Button','Reset ↺','Main Text','Subtitle','YOUR CHANNEL','Subscribe and hit the bell','Neon Colors','Primary color','Secondary color','Background','Top background','Bottom background','Alpha','Title color','Subtitle color','Preset','Composition style','Classic · title + flare','Subtitle above','Neon underline','Top badge','Minimal','Wide separation','Position','Horizontal (X)','Vertical (Y)','Text Size','Skew','Letter spacing','Title line spacing','Title / subtitle gap','Neon Glow','Font','Animation','Duration','4 sec','6 sec','8 sec','Zoom Pop','Progressive zoom','Fade','Slide up','Slide sideways','Focus reveal','Bounce','Letter wave','Typewriter','Glitch','Crown Emblem (Default)','PNG alpha channel detected automatically.','Upload a transparent PNG or SVG to apply glow/shadow.','Change Logo','⬆ Upload PNG / SVG','Use Crown','Background shadow / glow','No effect','Neon Glow','Shadow','Shadow or glow color','Glow Intensity','Shadow Blur','Glow Line','Visible behind the logo','Disabled','Logo Size','Rotation','Entry animation','Elastic Bounce','180° Spin','Soft Float','Button text','Subscribe!','🔔 Bell','Button Gradient (2 colors)','Gradient start color','Gradient end color','Text Font','Button Size','🎞 Storyboard (Select a block to edit it)','Editing:','Text','Logo','Subscribe','Scene 1','Scene 2','Scene 3','Disabled','Main text','Logo / Emblem','Your Logo','Subscribe!','Generate Intro','Generating','Cancel','Your browser does not support direct export. Try Chrome or Edge.','No compatible WebM codec found.','Error rendering the intro.','The exported video came out empty.','Export cancelled.','The tab went to the background and rendering stopped. Generate the intro again with this tab visible.','Unsupported format. Use PNG, JPG, WebP or SVG.','Could not load the logo.','Could not export the video.','Logo PNG','Impact Bold','Condensed','Tech Sans','Serif','Pixel Mono']);
const openPt = zip(OK, ['Opening Studio','by Clipedia','Crie intros incríveis para seus vídeos','Escolha um preset e ative só as cenas que quiser.','Fechar','Prévia','Formato da prévia','★ Popular','✦ Presets em Destaque','⚙ Configuração · Texto Principal','⚙ Configuração · Logo / Emblema','⚙ Configuração · Botão Inscrever-se','Restaurar ↺','Texto Principal','Subtítulo','YOUR CHANNEL','Inscreva-se e ative o sininho','Cores Neon','Cor primária','Cor secundária','Fundo','Fundo superior','Fundo inferior','Alpha','Cor do título','Cor do subtítulo','Preset','Estilo de composição','Clássico · título + brilho','Subtítulo acima','Sublinhado neon','Etiqueta superior','Minimalista','Separação ampla','Posição','Horizontal (X)','Vertical (Y)','Tamanho do Texto','Inclinação','Espaçamento','Espaçamento vertical do título','Separação título / subtítulo','Brilho Neon','Fonte','Animação','Duração','4 seg','6 seg','8 seg','Zoom Pop','Zoom progressivo','Fundido','Deslizar para cima','Deslizar lateral','Aparição com foco','Rebote','Onda de letras','Máquina de escrever','Glitch','Emblema Coroa (Padrão)','Canal alfa PNG detectado automaticamente.','Envie um PNG transparente ou SVG para aplicar glow/sombra.','Trocar Logo','⬆ Enviar PNG / SVG','Usar Coroa','Sombra / Glow de fundo','Sem efeito','Glow Neon','Sombra','Cor da sombra ou glow','Intensidade do Glow','Desfoque da Sombra','Linha Glow','Visível atrás do logo','Desativada','Tamanho do Logo','Rotação','Animação de entrada','Rebote Elástico','Giro 180°','Flutuação Suave','Texto do botão','Inscreva-se!','🔔 Sininho','Gradiente do Botão (2 cores)','Cor inicial do gradiente','Cor final do gradiente','Fonte do Texto','Tamanho do Botão','🎞 Linha do Tempo (Selecione um bloco para editar)','Editando:','Texto','Logo','Inscrever-se','Cena 1','Cena 2','Cena 3','Desativada','Texto principal','Logo / Emblema','Seu Logo','Inscreva-se!','Gerar Intro','Gerando','Cancelar','Seu navegador não suporta exportação direta. Tente Chrome ou Edge.','Nenhum codec WebM compatível encontrado.','Erro ao renderizar a intro.','O vídeo exportado ficou vazio.','Exportação cancelada.','A aba foi para segundo plano e a renderização parou. Gere a intro novamente com esta aba visível.','Formato não suportado. Use PNG, JPG, WebP ou SVG.','Não foi possível carregar o logo.','Não foi possível exportar o vídeo.','Logo PNG','Impact Bold','Condensed','Tech Sans','Serif','Pixel Mono']);
const openJa = zip(OK, ['Opening Studio','by Clipedia','動画の魅力を引き出すイントロを作成','プリセットを選び、必要なシーンだけ有効にします。','閉じる','プレビュー','プレビュー形式','★ 人気','✦ 注目プリセット','⚙ 設定 · メインタイトル','⚙ 設定 · ロゴ / エンブレム','⚙ 設定 · 登録ボタン','リセット ↺','メインテキスト','サブタイトル','YOUR CHANNEL','登録してベルをオン','ネオンカラー','プライマリ色','セカンダリ色','背景','上部背景','下部背景','アルファ','タイトル色','サブタイトル色','プリセット','構成スタイル','クラシック · タイトル+フレア','サブタイトルを上','ネオン下線','上部バッジ','ミニマル','広い間隔','位置','水平 (X)','垂直 (Y)','文字サイズ','傾き','字間','タイトルの行間','タイトル / サブタイトル間隔','ネオングロー','フォント','アニメーション','長さ','4秒','6秒','8秒','ズームポップ',' gradually ズーム','フェード','上へスライド','横へスライド','フォーカス出現','バウンス','文字の波','タイプライター','グリッチ','クラウンエンブレム(既定)','PNGアルファチャンネルを自動検出。','透明PNGまたはSVGをアップロードしてグロー/影を適用。','ロゴを変更','⬆ PNG / SVGをアップロード','クラウンを使う','背景の影 / グロー','効果なし','ネオングロー','影','影またはグローの色','グロー強度','影のぼかし','グローライン','ロゴの背面に表示','無効','ロゴサイズ','回転','登場アニメーション','エラスティックバウンス','180°スピン','ソフトフロート','ボタンのテキスト','登録して!','🔔 ベル','ボタンのグラデーション(2色)','グラデーション開始色','グラデーション終了色','テキストフォント','ボタンサイズ','🎞 ストーリーボード(ブロックを選択して編集)','編集中:','テキスト','ロゴ','登録','シーン1','シーン2','シーン3','無効','メインテキスト','ロゴ / エンブレム','自分のロゴ','登録して!','イントロを生成','生成中','キャンセル','このブラウザは直接書き出しに対応していません。ChromeまたはEdgeをお試しください。','互換性のあるWebMコーデックが見つかりません。','イントロの描画エラー。','書き出した動画が空でした。','書き出しをキャンセルしました。','タブがバックグラウンドに移動したため描画を停止しました。このタブを表示した状態で再度生成してください。','未対応の形式です。PNG・JPG・WebP・SVGを使用してください。','ロゴを読み込めませんでした。','動画を書き出せませんでした。','ロゴPNG','Impact Bold','Condensed','Tech Sans','Serif','Pixel Mono']);

const openZh = zip(OK, [
  "Opening Studio",
  "by Clipedia",
  "为你的视频制作精彩片头",
  "选择预设，只启用你想要的场景。",
  "关闭",
  "预览",
  "预览比例",
  "★ 热门",
  "✦ 精选预设",
  "⚙ 设置 · 主标题",
  "⚙ 设置 · 标志 / 徽章",
  "⚙ 设置 · 订阅按钮",
  "重置 ↺",
  "主标题",
  "副标题",
  "YOUR CHANNEL",
  "订阅并打开小铃铛",
  "霓虹配色",
  "主色",
  "辅色",
  "背景",
  "顶部背景",
  "底部背景",
  "透明",
  "标题颜色",
  "副标题颜色",
  "预设",
  "排版样式",
  "经典 · 标题 + 光晕",
  "副标题在上",
  "霓虹下划线",
  "顶部标签",
  "极简",
  "宽间距",
  "位置",
  "水平 (X)",
  "垂直 (Y)",
  "文字大小",
  "倾斜",
  "字间距",
  "标题行距",
  "标题 / 副标题间距",
  "霓虹辉光",
  "字体",
  "动画",
  "时长",
  "4 秒",
  "6 秒",
  "8 秒",
  "弹跳缩放",
  "渐进缩放",
  "淡入",
  "向上滑入",
  "侧向滑入",
  "聚焦浮现",
  "弹跳",
  "文字波浪",
  "打字机",
  "故障",
  "皇冠徽章（默认）",
  "已自动检测 PNG 透明通道。",
  "上传透明 PNG 或 SVG 以应用辉光/阴影。",
  "更换标志",
  "⬆ 上传 PNG / SVG",
  "使用皇冠",
  "背景阴影 / 辉光",
  "无效果",
  "霓虹辉光",
  "阴影",
  "阴影或辉光颜色",
  "辉光强度",
  "阴影模糊",
  "辉光线条",
  "显示在标志后方",
  "已关闭",
  "标志大小",
  "旋转",
  "入场动画",
  "弹性回弹",
  "180° 旋转",
  "轻柔漂浮",
  "按钮文字",
  "订阅！",
  "🔔 小铃铛",
  "按钮渐变（双色）",
  "渐变起始色",
  "渐变结束色",
  "文字字体",
  "按钮大小",
  "🎞 分镜（选择一段进行编辑）",
  "正在编辑：",
  "文字",
  "标志",
  "订阅",
  "场景 1",
  "场景 2",
  "场景 3",
  "已停用",
  "主标题",
  "标志 / 徽章",
  "你的标志",
  "订阅！",
  "生成片头",
  "生成中",
  "取消",
  "当前浏览器不支持直接导出，请使用 Chrome 或 Edge。",
  "未找到兼容的 WebM 编解码器。",
  "渲染片头时出错。",
  "导出的视频为空。",
  "已取消导出。",
  "标签页切到后台，渲染已停止。请保持此标签页可见后重新生成。",
  "不支持的格式，请使用 PNG、JPG、WebP 或 SVG。",
  "无法加载标志。",
  "无法导出视频。",
  "PNG 标志",
  "Impact 粗体",
  "窄体",
  "科技无衬线",
  "衬线",
  "像素等宽",
]);
const PK = ['neon-gaming','tech-circle','cyber-vibes','pixel-power','anime-style','royal-intro','smoke-reveal','glitch-effect','neon-triangle','futuristic-hud','cinematic-film','gradient-flow','geometric','paint-splash','retro-wave','metal-tech','elegant-flow','hexagon','dynamic-split','manga-burst','space-journey','liquid-style','digital-scan','minimal-circle','color-burst'];
const subEs = zip(PK, ['Intro moderna con efectos neón','Intro futurista con círculos','Estilo cyberpunk moderno','Intro con estilo pixel art','Intro estilo anime','Intro elegante y premium','Efecto humo dinámico','Intro con efecto glitch','Intro con triángulos neón','Intro tecnológica avanzada','Intro estilo cine','Intro con degradados suaves','Intro con formas geométricas','Intro con salpicaduras','Intro estilo retro 80s','Intro metálica futurista','Intro elegante y minimalista','Intro con hexágonos','Intro con cortes dinámicos','Intro estilo manga','Intro espacial épica','Intro con formas líquidas','Intro con efecto de escaneo','Intro minimalista moderna','Intro con explosión de color']);
const subEn = zip(PK, ['Modern intro with neon effects','Futuristic intro with circles','Modern cyberpunk style','Pixel art style intro','Anime style intro','Elegant premium intro','Dynamic smoke effect','Intro with glitch effect','Intro with neon triangles','Advanced tech intro','Cinematic style intro','Intro with soft gradients','Intro with geometric shapes','Intro with paint splashes','80s retro style intro','Futuristic metallic intro','Elegant minimal intro','Intro with hexagons','Intro with dynamic cuts','Manga style intro','Epic space intro','Intro with liquid shapes','Intro with scanning effect','Modern minimal intro','Intro with a color burst']);
const subPt = zip(PK, ['Intro moderna com efeitos neon','Intro futurista com círculos','Estilo cyberpunk moderno','Intro em estilo pixel art','Intro em estilo anime','Intro elegante e premium','Efeito de fumaça dinâmico','Intro com efeito glitch','Intro com triângulos neon','Intro tecnológica avançada','Intro em estilo cinema','Intro com gradientes suaves','Intro com formas geométricas','Intro com respingos de tinta','Intro estilo retrô anos 80','Intro metálica futurista','Intro elegante e minimalista','Intro com hexágonos','Intro com cortes dinâmicos','Intro em estilo mangá','Intro espacial épica','Intro com formas líquidas','Intro com efeito de varredura','Intro minimalista moderna','Intro com explosão de cores']);
const subJa = zip(PK, ['ネオン効果のモダンなイントロ','円を使う未来的イントロ','モダンなサイバーパンク','ピクセルアート風イントロ','アニメ風イントロ','上品でプレミアムなイントロ','ダイナミックなスモーク効果','グリッチ効果のイントロ','ネオン三角形のイントロ','高度なテック系イントロ','映画風イントロ','ソフトなグラデーション','幾何学シェイプのイントロ','ペイントスプラッシュ','80年代レトロ風イントロ','未来的なメタルイントロ','上品でミニマルなイントロ','六角形のイントロ','ダイナミックなカット','マンガ風イントロ','壮大な宇宙イントロ','リキッドシェイプのイントロ','スキャン効果のイントロ','モダンでミニマルなイントロ','カラーバーストのイントロ']);

const subZh = zip(PK, [
  "霓虹光效现代片头",
  "圆形未来感片头",
  "现代赛博朋克风格",
  "像素艺术风格片头",
  "动漫风格片头",
  "优雅高级片头",
  "动态烟雾效果",
  "故障效果片头",
  "霓虹三角片头",
  "高级科技片头",
  "电影感片头",
  "柔和渐变片头",
  "几何图形片头",
  "颜料飞溅片头",
  "80 年代复古片头",
  "未来金属片头",
  "优雅极简片头",
  "六边形片头",
  "动态切割片头",
  "漫画风格片头",
  "史诗太空片头",
  "流体形状片头",
  "扫描效果片头",
  "现代极简片头",
  "色彩爆发片头",
]);
const build = (c: Record<string, string>, cv: Record<string, string>, m: Record<string, string>, cats: Record<string, string>, pos: Record<string, string>, stk: StkTuple[], o: Record<string, string>, subs: Record<string, string>) => ({
  comment: { ...c, variants: cv },
  media: { ...m, cats, pos, stickers: stkMap(stk) },
  opening: { ...o, subs },
});

export const TOOLS_DICTS = {
  es: build(commentEs, varEs, mediaEs, catEs, posEs, stkEs, openEs, subEs),
  en: build(commentEn, varEn, mediaEn, catEn, posEn, stkEn, openEn, subEn),
  pt: build(commentPt, varPt, mediaPt, catPt, posPt, stkPt, openPt, subPt),
  ja: build(commentJa, varJa, mediaJa, catJa, posJa, stkJa, openJa, subJa),
  zh: build(commentZh, varZh, mediaZh, catZh, posZh, stkZh, openZh, subZh),
};

export type ToolsDict = typeof TOOLS_DICTS.es;
export function toolsDict(locale: string): ToolsDict {
  return (TOOLS_DICTS as Record<string, ToolsDict>)[locale] ?? TOOLS_DICTS.es;
}