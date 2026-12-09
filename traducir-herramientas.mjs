// traducir-herramientas.mjs — i18n de commentStudio / mediaLibrary / OpeningStudio
// Reglas tolerantes a espacios, idempotentes, con respaldo y verificación estructural.
import fs from 'node:fs';

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const bal = (x, a, b) => (x.match(new RegExp('\\' + a, 'g')) || []).length - (x.match(new RegExp('\\' + b, 'g')) || []).length;

function engine(src, T) {
  const miss = [];
  let hits = 0;
  const run = (re, to, label) => {
    const before = src;
    src = src.replace(re, to);
    if (src !== before) hits++; else miss.push(label);
  };
  // texto JSX:  >texto<  →  >{expr}<
  const text = (es, key) => run(new RegExp('>\\s*' + esc(es) + '\\s*<', 'g'), '>{' + T + '.' + key + '}<', 'text:' + es);
  // atributo:  attr="texto"  →  attr={expr}
  const attr = (a, es, key) => run(new RegExp(a + '=\\s*"\\s*' + esc(es) + '\\s*"', 'g'), a + '={' + T + '.' + key + '}', a + ':' + es);
  // literal en expresión:  "texto" / 'texto'  →  expr
  const lit = (es, key) => run(new RegExp('(["\'])\\s*' + esc(es) + '\\s*\\1', 'g'), T + '.' + key, 'lit:' + es);
  const raw = (re, to, label) => run(re, to, label);
  return { text, attr, lit, raw, done: () => ({ src, hits, miss }) };
}

const files = [
  /* ══════════════ commentStudio.tsx ══════════════ */
  {
    path: 'components/studio/commentStudio.tsx',
    guard: 'toolsDict',
    imports: "import { useI18n } from '@/lib/i18n';\nimport { toolsDict } from '@/lib/i18n/tools-dict';",
    importAnchor: /import \{ UiIcon \} from '\.\/uiIcons';/,
    hooks: [
      { anchor: /const \[cfg, setCfg\] = useState<CommentConfig>\(\{/, code: "const { locale } = useI18n();\n  const T = toolsDict(locale);\n  " },
    ],
    apply(e) {
      const { text, attr, lit, raw } = e;
      text('Estudio de Comentarios', 'comment.title');
      text('Generador de stickers para redes sociales', 'comment.sub');
      text('Renderizando comentario…', 'comment.rendering');
      text('Apariencia', 'comment.appearance');
      text('Redondeado', 'comment.rounded');
      text('Fondo PNG', 'comment.pngBg');
      text('Perfil del Autor', 'comment.author');
      text('Al azar', 'comment.random');
      text('Verificado', 'comment.verified');
      text('Mensaje del Comentario', 'comment.message');
      text('Restaurar', 'comment.restore');
      text('Métricas e Interacción', 'comment.metrics');
      text('Tiempo', 'comment.time');
      text('Likes', 'comment.likes');
      text('Respuestas', 'comment.replies');
      text('Retweets', 'comment.retweets');
      text('Visualizaciones', 'comment.views');
      text('Cancelar', 'comment.cancel');
      text('Descargar PNG', 'comment.downloadPng');
      text('Agregar a la timeline', 'comment.insert');
      attr('title', 'Cerrar', 'comment.close');
      attr('title', 'Generar usuario y números al azar', 'comment.randomTip');
      attr('title', 'Subir imagen de avatar', 'comment.uploadAvatar');
      attr('title', 'Quitar foto', 'comment.removePhoto');
      attr('title', 'Insignia de cuenta verificada', 'comment.verifiedTip');
      attr('title', 'Restaurar texto de ejemplo', 'comment.restoreTip');
      attr('alt', 'Vista previa del comentario', 'comment.previewAlt');
      attr('placeholder', 'Nombre visible', 'comment.displayNamePh');
      attr('placeholder', 'Escribí el comentario acá...', 'comment.textPh');
      raw(/\{cfg\.text\.length\} caracteres/, '{cfg.text.length} {T.comment.chars}', 'chars');
      raw(/\{copied \? 'Copiado' : 'Copiar PNG'\}/, '{copied ? T.comment.copied : T.comment.copyPng}', 'copied');
      raw(/\{cfg\.liked \? 'Con Like' : 'Dar Like'\}/, '{cfg.liked ? T.comment.liked : T.comment.like}', 'liked');
      raw(/\{cfg\.theme === 'dark' \? 'Modo Oscuro' : 'Modo Claro'\}/, "{cfg.theme === 'dark' ? T.comment.dark : T.comment.light}", 'theme');
      raw(/\? 'usuario_respondido'\s*:\s*'usuario'/, '? T.comment.replyUserPh : T.comment.userPh', 'userPh');
      raw(/\{VARIANT_LABEL\[v\]\}/, '{T.comment.variants[v] ?? VARIANT_LABEL[v]}', 'variants');
      raw(/const DEFAULT_TEXT = 'Escribí cualquier comentario y mirá cómo queda ';/, "const DEFAULT_TEXT_ES = 'Escribí cualquier comentario y mirá cómo queda';", 'defaultConst');
      raw(/text: DEFAULT_TEXT,/, 'text: T.comment.defaultText,', 'defaultInit');
      raw(/set\(\{ text: DEFAULT_TEXT \}\)/, 'set({ text: T.comment.defaultText })', 'defaultReset');
    },
  },

  /* ══════════════ mediaLibrary.tsx ══════════════ */
  {
    path: 'components/studio/mediaLibrary.tsx',
    guard: 'toolsDict',
    imports: "import { useI18n } from '@/lib/i18n';\nimport { toolsDict } from '@/lib/i18n/tools-dict';",
    importAnchor: /from '\.\/sfxLibrary';/,
    hooks: [
      { anchor: /const \[open, setOpen\] = useState\(false\);/, code: "const { locale } = useI18n();\n  const T = toolsDict(locale);\n  " },
      { anchor: /const \[tab, setTab\] = useState<'sfx' \| 'sticker'>\('sticker'\);/, code: "const { locale } = useI18n();\n  const T = toolsDict(locale);\n  const SN = (s: { id: string; name: string }) => T.media.stickers[s.id]?.n ?? s.name;\n  const SD = (s: { id: string }) => T.media.stickers[s.id] ?? {};\n  " },
    ],
    apply(e) {
      const { text, attr, lit, raw } = e;
      text('Stickers TikTok & sfxLib HD · 100% local', 'media.tagline');
      text('✨ Stickers', 'media.tabStickers');
      text('🔊 Sonidos', 'media.tabSfx');
      text('Categorías', 'media.categories');
      text('Favoritos', 'media.favorites');
      text('Recientes', 'media.recents');
      text('TUS ARCHIVOS, LOCAL', 'media.localTitle');
      text('Stickers generados en tu navegador. Tus archivos nunca salen de esta pestaña.', 'media.localBody');
      text('Vista Previa', 'media.preview');
      text('Bucle', 'media.loop');
      text('Personalizar Sticker', 'media.customizeSticker');
      text('Restablecer', 'media.reset');
      text('Color principal', 'media.mainColor');
      text('Al azar', 'media.random');
      text('No hay stickers en esta vista.', 'media.noStickers');
      text('Cargando biblioteca de sonidos…', 'media.loadingLib');
      text('No se pudo cargar la biblioteca', 'media.libError');
      text('↺ Reintentar', 'media.retry');
      text('No hay sonidos en esta vista.', 'media.noSfx');
      text('Emoticones', 'media.emojis');
      attr('placeholder', 'Filtrar categoría…', 'media.filterCat');
      attr('title', 'Limpiar filtro', 'media.clearFilter');
      attr('title', 'Silenciar previsualización de audio', 'media.muteTip');
      attr('aria-label', 'Cerrar', 'media.close');
      attr('title', 'Escuchar sonido', 'media.listenSfx');
      attr('aria-label', 'Progreso de animación', 'media.progress');
      attr('aria-label', 'Alternar bucle', 'media.loopToggle');
      attr('aria-label', 'Posición inicial', 'media.posGrid');
      attr('aria-label', 'Filtrar por categoría', 'media.filterByCat');
      attr('aria-label', 'Ordenar elementos', 'media.sortItems');
      attr('aria-label', 'Favorito', 'media.favorite');
      attr('title', 'Color personalizado', 'media.customColor');
      attr('title', 'Agregar emoticon', 'media.emojiAdd');
      attr('aria-label', 'Agregar emoticon', 'media.emojiAdd');
      raw(/\{muted \? 'Silenciado' : 'Audio'\}/, "{muted ? T.media.muted : T.media.audio}", 'muted');
      raw(/\{expandedPrev \? '🗗' : '⛶'\}/, "{expandedPrev ? '🗗' : '⛶'}", 'expandGlyph');
      raw(/title=\{expandedPrev \? 'Reducir vista previa' : 'Ampliar vista previa'\}/g, 'title={expandedPrev ? T.media.collapse : T.media.expand}', 'expandTitle');
      raw(/aria-label=\{expandedPrev \? 'Reducir vista previa' : 'Ampliar vista previa'\}/g, 'aria-label={expandedPrev ? T.media.collapse : T.media.expand}', 'expandAria');
      raw(/title=\{isPlaying \? 'Pausar' : 'Reproducir'\}/g, 'title={isPlaying ? T.media.pause : T.media.play}', 'playTitle');
      raw(/aria-label=\{isPlaying \? 'Pausar' : 'Reproducir'\}/g, 'aria-label={isPlaying ? T.media.pause : T.media.play}', 'playAria');
      raw(/title=\{effectiveLoop \? 'Bucle activado' : 'Reproducir una sola vez'\}/g, 'title={effectiveLoop ? T.media.loopOn : T.media.loopOnce}', 'loopTitle');
      raw(/\{effectiveLoop \? '🔁 En bucle' : '➡️ Una vez'\}/, "{effectiveLoop ? T.media.looping : T.media.once}", 'loopBtn');
      raw(/\{tab === 'sfx' \? 'Estudio de Audio' : 'Personalizar Sticker'\}/, "{tab === 'sfx' ? T.media.audioStudio : T.media.customizeSticker}", 'customize');
      raw(/<span>Volumen<\/span>/, '<span>{T.media.volume}</span>', 'volume');
      raw(/<span>Tono<\/span>/, '<span>{T.media.pitch}</span>', 'pitch');
      raw(/<span>Tamaño<\/span>/, '<span>{T.media.size}</span>', 'size');
      raw(/<span>Duración<\/span>/, '<span>{T.media.duration}</span>', 'duration');
      raw(/<span>Fade in<\/span>/g, '<span>{T.media.fadeIn}</span>', 'fadeIn');
      raw(/<span>Fade out<\/span>/g, '<span>{T.media.fadeOut}</span>', 'fadeOut');
      raw(/<span className="block text-\[9px\] font-bold uppercase tracking-wider text-slate-400">Posición<\/span>/, '<span className="block text-[9px] font-bold uppercase tracking-wider text-slate-400">{T.media.position}</span>', 'position');
      raw(/\{busy \? 'Renderizando HD…' : tab === 'sfx' \? '➕ Agregar a pista de audio' : '➕ Agregar a pista de imagen'\}/, "{busy ? T.media.rendering : tab === 'sfx' ? T.media.addAudio : T.media.addImage}", 'addDesktop');
      raw(/'Audio profesional royalty-free · Sin tono ni volumen se entrega el MP3 original'/, 'T.media.sfxNote', 'sfxNote');
      raw(/frames PNG alfa \(\$\{Math\.round\(stk\.fw \* HD_SCALE\)\}×\$\{Math\.round\(stk\.fh \* HD_SCALE\)\}px\) · Lienzo/, '{T.media.frames} (${Math.round(stk.fw * HD_SCALE)}×${Math.round(stk.fh * HD_SCALE)}px) · {T.media.canvas}', 'stickerNote');
      raw(/placeholder=\{tab === 'sfx' \? 'Buscar sonido \(ej\. pop, whoosh, boing\)\.\.\.' : 'Buscar sticker \(ej\. corazones, pov, fuego\)\.\.\.'\}/, "placeholder={tab === 'sfx' ? T.media.searchSfx : T.media.searchSticker}", 'search');
      raw(/title=\{'Mostrando ' \+ Math\.min\(sfxLimit, sfxList\.length\) \+ ' de ' \+ sfxList\.length\}/, "title={T.media.showing + ' ' + Math.min(sfxLimit, sfxList.length) + ' / ' + sfxList.length}", 'showing');
      raw(/<option value="default">Ordenar<\/option>/, '<option value="default">{T.media.sort}</option>', 'sort');
      raw(/<option value="az">Nombre A-Z<\/option>/, '<option value="az">{T.media.sortAz}</option>', 'sortAz');
      raw(/\{tab === 'sfx' \? 'Más largos' : 'Bucle primero'\}/, "{tab === 'sfx' ? T.media.sortLong : T.media.sortLoop}", 'sortLong');
      raw(/\{tab === 'sfx' \? 'Más cortos' : 'Animado primero'\}/, "{tab === 'sfx' ? T.media.sortShort : T.media.sortOnce}", 'sortShort');
      raw(/\{c === 'Todos' \? 'Categoría · Todos' : c\}/, "{c === 'Todos' ? T.media.catAll : (T.media.cats[c] ?? c)}", 'catAll');
      raw(/<span className="truncate">\{cat\}<\/span>/, '<span className="truncate">{T.media.cats[cat] ?? cat}</span>', 'catLabel');
      raw(/<span className="truncate">\{special\}<\/span>/, '<span className="truncate">{T.media.cats[special] ?? special}</span>', 'specialLabel');
      raw(/title=\{special\}/, 'title={T.media.cats[special] ?? special}', 'specialTitle');
      raw(/title=\{cat \+ ' · ' \+ \(catCounts\[cat\] \?\? 0\) \+ ' elementos'\}/, "title={(T.media.cats[cat] ?? cat) + ' · ' + (catCounts[cat] ?? 0) + ' ' + T.media.items}", 'catTitle');
      raw(/Ninguna categoría coincide con "\{catQuery\}"\./, '{T.media.noCatMatch} "{catQuery}".', 'noCat');
      raw(/title=\{pt\.label\}/, 'title={T.media.pos[pt.id] ?? pt.label}', 'posTitle');
      raw(/title=\{isFav \? 'Quitar de favoritos' : 'Guardar en favoritos'\}/g, 'title={isFav ? T.media.favRemove : T.media.favAdd}', 'favTitle');
      raw(/\{s\.loop \? 'Bucle' : 'Animado'\}/, "{s.loop ? T.media.loop : T.media.animated}", 'loopBadge');
      raw(/<p className="truncate text-\[12px\] font-extrabold text-slate-100">\{s\.name\}<\/p>/g, '<p className="truncate text-[12px] font-extrabold text-slate-100">{SN(s)}</p>', 'stickerName');
      raw(/<p className="mt-0\.5 truncate font-mono text-\[10px\] text-slate-400">\{s\.cat\}<\/p>/g, '<p className="mt-0.5 truncate font-mono text-[10px] text-slate-400">{T.media.cats[s.cat] ?? s.cat}</p>', 'stickerCat');
      raw(/title=\{isPlay \? 'Detener' : 'Escuchar ' \+ s\.name\}/, "title={isPlay ? T.media.stop : T.media.listen + ' ' + SN(s)}", 'listenTitle');
      raw(/aria-label=\{isPlay \? 'Detener' : 'Escuchar'\}/, 'aria-label={isPlay ? T.media.stop : T.media.listen}', 'listenAria');
      raw(/label=\{stk\.textLabel1 \|\| 'Texto del sticker'\}/, 'label={SD(stk).l1 || T.media.stickerText}', 'label1');
      raw(/label=\{stk\.textLabel2 \|\| 'Segundo texto'\}/, 'label={SD(stk).l2 || T.media.secondText}', 'label2');
      raw(/value=\{customText\}\s*onChange=\{setCustomText\}\s*placeholder=\{stk\.defaultText\}/, 'value={customText}\n                       onChange={setCustomText}\n                       placeholder={SD(stk).t1}', 'ph1');
      raw(/value=\{customText2\}\s*onChange=\{setCustomText2\}\s*placeholder=\{stk\.defaultText2\}/, 'value={customText2}\n                         onChange={setCustomText2}\n                         placeholder={SD(stk).t2}', 'ph2');
      raw(/setCustomText\(stk\.defaultText \?\? ''\);/g, "setCustomText(SD(stk).t1 ?? '');", 'defText1');
      raw(/setCustomText2\(stk\.defaultText2 \?\? ''\);/g, "setCustomText2(SD(stk).t2 ?? '');", 'defText2');
      raw(/name: customText\.trim\(\) \? `\$\{stk\.name\} \(\$\{customText\.trim\(\)\}\)` : stk\.name,/, 'name: customText.trim() ? `${SN(stk)} (${customText.trim()})` : SN(stk),', 'insertName');
      raw(/`➕ Agregar "\$\{stk\.name\}" a video`/, '`➕ ${SN(stk)} · ${T.media.addNamedVideo}`', 'mobileVideo');
      raw(/`➕ Agregar "\$\{sfx\.name\}" a audio`/, '`➕ ${sfx.name} · ${T.media.addNamedAudio}`', 'mobileAudio');
      raw(/<h2 className="truncate text-\[16px\] font-black tracking-tight text-white sm:text-\[18px\]">\s*Generador de\s*<span/, '<h2 className="truncate text-[16px] font-black tracking-tight text-white sm:text-[18px]">\n             {T.media.title} <span', 'mediaTitle');
    },
  },

  /* ══════════════ OpeningStudio.tsx ══════════════ */
  {
    path: 'components/studio/OpeningStudio.tsx',
    guard: 'toolsDict',
    imports: 'import { useI18n } from "@/lib/i18n";\nimport { toolsDict } from "@/lib/i18n/tools-dict";',
    importAnchor: /import \{ createPortal \} from "react-dom";/,
    hooks: [
      { anchor: /const \[svgTick, setSvgTick\] = useState\(0\);/, code: "const { locale } = useI18n();\n  const T = toolsDict(locale);\n  " },
      { anchor: /onChange: \(nx: number, ny: number\) => void;\s*\}\) \{/, code: "\n  const { locale } = useI18n();\n  const T = toolsDict(locale);", after: true },
      { anchor: /const canvasRef = useRef<HTMLCanvasElement>\(null\);/, code: "const { locale } = useI18n();\n  const T = toolsDict(locale);\n  " },
    ],
    apply(e) {
      const { text, attr, lit, raw } = e;
      text('by Clipedia', 'opening.by');
      text('Crea intros increíbles para tus videos', 'opening.headline');
      text('Elegí un preset y activá solo las escenas que quieras incluir.', 'opening.sub');
      text('Vista Previa', 'opening.preview');
      text('★ Popular', 'opening.popular');
      text('Restablecer ↺', 'opening.reset');
      text('Texto Principal', 'opening.mainText');
      text('Subtítulo', 'opening.subtitle');
      text('Colores Neón', 'opening.neonColors');
      text('Fondo', 'opening.background');
      text('Alpha', 'opening.alpha');
      text('Color del título', 'opening.titleColor');
      text('Color del subtítulo', 'opening.subtitleColor');
      text('Estilo de composición', 'opening.composition');
      text('Clásico · título + destello', 'opening.stClassic');
      text('Subtítulo arriba', 'opening.stTop');
      text('Subrayado neón', 'opening.stUnderline');
      text('Etiqueta superior', 'opening.stBadge');
      text('Minimalista', 'opening.stMinimal');
      text('Separación amplia', 'opening.stSplit');
      text('Posición', 'opening.position');
      text('Horizontal (X)', 'opening.horiz');
      text('Vertical (Y)', 'opening.vert');
      text('Tamaño Texto', 'opening.textSize');
      text('Inclinación', 'opening.skew');
      text('Espaciado', 'opening.spacing');
      text('Espaciado vertical del título', 'opening.lineSpacing');
      text('Separación título / subtítulo', 'opening.subSpacing');
      text('Brillo Neón', 'opening.glow');
      text('Fuente', 'opening.font');
      text('Animación', 'opening.animation');
      text('Duración', 'opening.duration');
      text('4 seg', 'opening.sec4');
      text('6 seg', 'opening.sec6');
      text('8 seg', 'opening.sec8');
      text('Zoom Pop', 'opening.anPop');
      text('Zoom progresivo', 'opening.anZoom');
      text('Fundido', 'opening.anFade');
      text('Deslizar arriba', 'opening.anSlideUp');
      text('Deslizar lateral', 'opening.anSlideLeft');
      text('Aparición con enfoque', 'opening.anRise');
      text('Rebote', 'opening.anBounce');
      text('Onda de letras', 'opening.anWave');
      text('Máquina de escribir', 'opening.anType');
      text('Glitch', 'opening.anGlitch');
      text('Impact Bold', 'opening.fontImpact');
      text('Condensed', 'opening.fontCondensed');
      text('Tech Sans', 'opening.fontTech');
      text('Serif', 'opening.fontSerif');
      text('Pixel Mono', 'opening.fontMono');
      text('Canal alfa PNG detectado automáticamente.', 'opening.alphaDetected');
      text('Subí un PNG transparente o SVG para aplicar glow/sombra.', 'opening.uploadHint');
      text('Usar Corona', 'opening.useCrown');
      text('Sombra / Glow de fondo', 'opening.shadowGlow');
      text('Sin efecto', 'opening.noEffect');
      text('Glow Neón', 'opening.neonGlow');
      text('Sombra', 'opening.shadow');
      text('Línea Glow', 'opening.glowLine');
      text('Tamaño Logo', 'opening.logoSize');
      text('Rotación', 'opening.rotation');
      text('Animación de entrada', 'opening.entryAnim');
      text('Rebote Elástico', 'opening.anElastic');
      text('Giro 180°', 'opening.anSpin');
      text('Flotación Suave', 'opening.anFloat');
      text('Texto del botón', 'opening.btnText');
      text('🔔 Campanita', 'opening.bell');
      text('Degradé Botón (2 colores)', 'opening.btnGradient');
      text('Fuente de Texto', 'opening.btnFont');
      text('Tamaño Botón', 'opening.btnSize');
      text('🎞 Línea de Tiempo (Seleccioná un bloque para editarlo)', 'opening.storyboard');
      text('Generar Intro', 'opening.generate');
      text('Cancelar', 'opening.cancel');
      attr('placeholder', 'YOUR CHANNEL', 'opening.mainTextPh');
      attr('placeholder', 'Suscríbete y activa la campanita', 'opening.subtitlePh');
      attr('placeholder', '¡Suscríbete!', 'opening.btnTextPh');
      attr('title', 'Color primario', 'opening.primaryColor');
      attr('title', 'Color secundario', 'opening.secondaryColor');
      attr('title', 'Fondo superior', 'opening.bgTop');
      attr('title', 'Fondo inferior', 'opening.bgBottom');
      attr('title', 'Color de sombra o glow', 'opening.shadowColor');
      attr('title', 'Color inicio degradé', 'opening.gradStart');
      attr('title', 'Color fin degradé', 'opening.gradEnd');
      attr('alt', 'Logo PNG', 'opening.logoAlt');
      attr('aria-label', 'Formato de vista previa', 'opening.formatGroup');
      raw(/\{logoName \? 'Cambiar Logo' : '⬆ Subir PNG \/ SVG'\}/, "{logoName ? T.opening.changeLogo : T.opening.uploadLogo}", 'uploadBtn');
      raw(/\{logoName \? logoName : 'Emblema Corona \(Por defecto\)'\}/, "{logoName ? logoName : T.opening.crownDefault}", 'crown');
      raw(/\{logoLineGlow \? 'Visible detrás del logo' : 'Desactivada'\}/, "{logoLineGlow ? T.opening.glowVisible : T.opening.glowOff}", 'glowLineState');
      raw(/\{logoEffect === "glow" \? "Intensidad Glow" : "Difuminado Sombra"\}/, "{logoEffect === 'glow' ? T.opening.glowIntensity : T.opening.shadowBlur}", 'glowIntensity');
      raw(/\{titleColorMode === "preset" \? "Preset" : titleColor\}/, "{titleColorMode === 'preset' ? T.opening.preset : titleColor}", 'presetTitle');
      raw(/\{subtitleColorMode === "preset" \? "Preset" : subtitleColor\}/, "{subtitleColorMode === 'preset' ? T.opening.preset : subtitleColor}", 'presetSub');
      raw(/✦ Presets Destacados \(\{PRESETS\.length\}\)/, '{T.opening.presetsTitle} ({PRESETS.length})', 'presetsTitle');
      raw(/<div className="truncate px-0\.5 text-\[8px\] text-slate-500">\{p\.subtitle\}<\/div>/, '<div className="truncate px-0.5 text-[8px] text-slate-500">{T.opening.subs[p.id] ?? p.subtitle}</div>', 'presetSub');
      raw(/⚙ \{stageTitleLabel\}/, '{stageTitleLabel}', 'cfgIcon');
      raw(/const stageTitleLabel =\s*activeStage === "title"\s*\? "Configuración · Texto Principal"\s*: activeStage === "logo"\s*\? "Configuración · Logo \/ Emblema"\s*: "Configuración · Botón Suscríbete";/, 'const stageTitleLabel =\n    activeStage === "title" ? T.opening.cfgTitle : activeStage === "logo" ? T.opening.cfgLogo : T.opening.cfgCta;', 'cfgLabels');
      raw(/Editando: \{activeStage === "title" \? "Texto" : activeStage === "logo" \? "Logo" : "Suscríbete"\}/, '{T.opening.editing} {activeStage === "title" ? T.opening.editingText : activeStage === "logo" ? T.opening.editingLogo : T.opening.editingCta}', 'editing');
      raw(/Escena 1 · 0:00 – \{showTitle \? fmtTime\(duration \* titleSceneEnd\) : "Desactivada"\}/, '{T.opening.scene1} · 0:00 – {showTitle ? fmtTime(duration * titleSceneEnd) : T.opening.disabled}', 'scene1');
      raw(/Escena 2 · \{showLogo \? `\$\{fmtTime\(duration \* titleSceneEnd\)\} – \$\{fmtTime\(duration \* logoSceneEnd\)\}` : "Desactivada"\}/, '{T.opening.scene2} · {showLogo ? `${fmtTime(duration * titleSceneEnd)} – ${fmtTime(duration * logoSceneEnd)}` : T.opening.disabled}', 'scene2');
      raw(/Escena 3 · \{includeOutro \? `\$\{fmtTime\(duration \* logoSceneEnd\)\} – \$\{fmtTime\(duration\)\}` : "Desactivada"\}/, '{T.opening.scene3} · {includeOutro ? `${fmtTime(duration * logoSceneEnd)} – ${fmtTime(duration)}` : T.opening.disabled}', 'scene3');
      raw(/\{title \|\| "Texto principal"\}/, '{title || T.opening.mainTextFallback}', 'titleFallback');
      raw(/\{logoImg \? "Tu Logo" : "Logo \/ Emblema"\}/, "{logoImg ? T.opening.yourLogo : T.opening.logoFallback}", 'logoFallback');
      raw(/\{ctaText \|\| "¡Suscríbete!"\}/g, '{ctaText || T.opening.ctaFallback}', 'ctaFallback');
      raw(/\{busy \? `Generando \$\{progress\}%` : "Generar Intro"\}/, '{busy ? `${T.opening.generating} ${progress}%` : T.opening.generate}', 'generating');
      raw(/setError\("Tu navegador no soporta exportación directa\. Probá con Chrome o Edge\."\)/, 'setError(T.opening.errSupport)', 'errSupport');
      raw(/setError\("No se encontró un códec WebM compatible\."\)/, 'setError(T.opening.errCodec)', 'errCodec');
      raw(/"Error al renderizar la intro\."/g, 'T.opening.errRender', 'errRender');
      raw(/"El video exportado quedó vacío\."/g, 'T.opening.errEmpty', 'errEmpty');
      raw(/"Exportación cancelada\."/g, 'T.opening.errCancelled', 'errCancelled');
      raw(/setError\("La pestaña pasó a segundo plano y el render se detuvo\. Volvé a generar la intro con esta pestaña visible\."\)/, 'setError(T.opening.errHidden)', 'errHidden');
      raw(/setError\("Formato no soportado\. Usá PNG, JPG, WebP o SVG\."\)/, 'setError(T.opening.errFormat)', 'errFormat');
      raw(/setError\("No se pudo cargar el logo\."\)/, 'setError(T.opening.errLogo)', 'errLogo');
      raw(/"No se pudo exportar el video\."/g, 'T.opening.errExport', 'errExport');
      raw(/useState\("Suscríbete y activa la campanita"\)/, 'useState(T.opening.subtitlePh)', 'defSubtitle');
      raw(/setSubtitle\("Suscríbete y activa la campanita"\)/, 'setSubtitle(T.opening.subtitlePh)', 'resetSubtitle');
      raw(/useState\("¡Suscríbete!"\)/, 'useState(T.opening.btnTextPh)', 'defCta');
      raw(/setCtaText\("¡Suscríbete!"\)/, 'setCtaText(T.opening.btnTextPh)', 'resetCta');
      raw(/ctaText \|\| "¡Suscríbete!"/g, 'ctaText || T.opening.ctaFallback', 'ctaCanvas');
    },
  },
];

let totalHits = 0;
const report = [];

for (const f of files) {
  if (!fs.existsSync(f.path)) { console.error('❌ No existe ' + f.path); process.exit(1); }
  let s = fs.readFileSync(f.path, 'utf8');
  if (s.includes(f.guard)) { console.log('ℹ️  ' + f.path + ' ya estaba traducido.'); continue; }

  const b0 = bal(s, '{', '}'), p0 = bal(s, '(', ')');
  fs.writeFileSync(f.path + '.bak-i18n', s);

  // imports
  s = s.replace(f.importAnchor, (m) => m + '\n' + f.imports);

  // hooks
  for (const h of f.hooks) {
    if (!h.anchor.test(s)) { report.push(f.path + ' · ancla de hook no encontrada: ' + h.anchor); continue; }
    s = s.replace(h.anchor, (m) => (h.after ? m + h.code : h.code + m));
  }

  const e = engine(s, 'T');
  f.apply(e);
  const r = e.done();
  s = r.src;

  if (bal(s, '{', '}') !== b0 || bal(s, '(', ')') !== p0) {
    console.error('❌ ' + f.path + ': balance estructural alterado. NO se escribió (backup intacto).');
    process.exit(1);
  }
  fs.writeFileSync(f.path, s);
  totalHits += r.hits;
  console.log('✅ ' + f.path + ' · ' + r.hits + ' reemplazos');
  if (r.miss.length) report.push(f.path + ' · sin coincidencia (' + r.miss.length + '):\n     ' + r.miss.join('\n     '));
}

console.log('\n═══ TOTAL: ' + totalHits + ' reemplazos ═══');
if (report.length) { console.log('\n═══ PENDIENTES (pegamelos y los cierro) ═══'); report.forEach((r) => console.log('  · ' + r)); }
console.log('\n▶️  npm run build');