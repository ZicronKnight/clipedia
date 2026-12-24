// Textos de la ventana de presentación de los Studios (gate de Plus).
// Cinco idiomas, mismos campos que el español. Se usa desde StudioPlusGate.
export type StudioGateKey = 'subtitle' | 'title' | 'opening';
export type StudioGateCopy = { a: string; b: string; lead: string; body: string; punch: string; f: string[] };
export type StudioGateUI = { brand: string; plus: string; later: string; discover: string; close: string; play: string; pause: string; mute: string; unmute: string; fullscreen: string; tag: string; fallback: string; loading: string; free: string };

export const STUDIO_GATE_UI: Record<string, StudioGateUI> = {
  "es": {
    "brand": "Clipedia Plus",
    "plus": "PLUS",
    "later": "Ahora no",
    "discover": "Descubrir Clipedia Plus",
    "close": "Cerrar",
    "play": "Reproducir",
    "pause": "Pausar",
    "mute": "Silenciar",
    "unmute": "Activar sonido",
    "fullscreen": "Pantalla completa",
    "tag": "Vista previa",
    "fallback": "Vista previa no disponible",
    "loading": "Cargando vista previa…",
    "free": "Seguir con el plan Free"
  },
  "en": {
    "brand": "Clipedia Plus",
    "plus": "PLUS",
    "later": "Not now",
    "discover": "Discover Clipedia Plus",
    "close": "Close",
    "play": "Play",
    "pause": "Pause",
    "mute": "Mute",
    "unmute": "Unmute",
    "fullscreen": "Fullscreen",
    "tag": "Preview",
    "fallback": "Preview unavailable",
    "loading": "Loading preview…",
    "free": "Keep the Free plan"
  },
  "pt": {
    "brand": "Clipedia Plus",
    "plus": "PLUS",
    "later": "Agora não",
    "discover": "Descobrir Clipedia Plus",
    "close": "Fechar",
    "play": "Reproduzir",
    "pause": "Pausar",
    "mute": "Silenciar",
    "unmute": "Ativar som",
    "fullscreen": "Tela cheia",
    "tag": "Prévia",
    "fallback": "Prévia indisponível",
    "loading": "Carregando prévia…",
    "free": "Continuar com o plano Free"
  },
  "ja": {
    "brand": "Clipedia Plus",
    "plus": "PLUS",
    "later": "今はしない",
    "discover": "Clipedia Plus を見る",
    "close": "閉じる",
    "play": "再生",
    "pause": "一時停止",
    "mute": "ミュート",
    "unmute": "音声オン",
    "fullscreen": "全画面",
    "tag": "プレビュー",
    "fallback": "プレビューを表示できません",
    "loading": "プレビューを読み込み中…",
    "free": "Free プランを続ける"
  },
  "zh": {
    "brand": "Clipedia Plus",
    "plus": "PLUS",
    "later": "暂不",
    "discover": "了解 Clipedia Plus",
    "close": "关闭",
    "play": "播放",
    "pause": "暂停",
    "mute": "静音",
    "unmute": "开启声音",
    "fullscreen": "全屏",
    "tag": "预览",
    "fallback": "预览不可用",
    "loading": "正在加载预览…",
    "free": "继续使用免费套餐"
  }
};

export const STUDIO_GATE_COPY: Record<StudioGateKey, Record<string, StudioGateCopy>> = {
  "subtitle": {
    "es": {
      "a": "Subtitle",
      "b": "Studio",
      "lead": "Desbloqueá Subtitle Studio con",
      "body": "Llevá tus subtítulos al siguiente nivel. Personalizá fuentes, colores, efectos y animaciones, explorá estilos prediseñados o creá los tuyos desde cero.",
      "punch": "¡Dale a tus videos un estilo único!",
      "f": [
        "Estilos prediseñados",
        "Fuentes y colores",
        "Efectos y animaciones",
        "Karaoke palabra por palabra"
      ]
    },
    "en": {
      "a": "Subtitle",
      "b": "Studio",
      "lead": "Unlock Subtitle Studio with",
      "body": "Take your subtitles to the next level. Customize fonts, colors, effects and animations, explore ready-made styles or build your own from scratch.",
      "punch": "Give your videos a signature style!",
      "f": [
        "Ready-made styles",
        "Fonts and colors",
        "Effects and animations",
        "Word-by-word karaoke"
      ]
    },
    "pt": {
      "a": "Subtitle",
      "b": "Studio",
      "lead": "Desbloqueie o Subtitle Studio com",
      "body": "Leve suas legendas ao próximo nível. Personalize fontes, cores, efeitos e animações, explore estilos prontos ou crie os seus do zero.",
      "punch": "Dê aos seus vídeos um estilo único!",
      "f": [
        "Estilos prontos",
        "Fontes e cores",
        "Efeitos e animações",
        "Karaokê palavra por palavra"
      ]
    },
    "ja": {
      "a": "Subtitle",
      "b": "Studio",
      "lead": "Clipedia Plus で Subtitle Studio を解放",
      "body": "字幕を次のレベルへ。フォント、色、エフェクト、アニメーションを自由に調整。既存スタイルを使うことも、ゼロから作ることもできます。",
      "punch": "動画にあなただけのスタイルを！",
      "f": [
        "すぐ使えるスタイル",
        "フォントと配色",
        "エフェクトとアニメ",
        "単語ごとカラオケ"
      ]
    },
    "zh": {
      "a": "Subtitle",
      "b": "Studio",
      "lead": "用 Clipedia Plus 解锁 Subtitle Studio",
      "body": "让字幕更上一层楼。自定义字体、颜色、特效与动画，使用预设样式，或从零打造属于你的风格。",
      "punch": "让视频拥有独特风格！",
      "f": [
        "预设样式",
        "字体与配色",
        "特效与动画",
        "逐字卡拉OK"
      ]
    }
  },
  "title": {
    "es": {
      "a": "Title",
      "b": "Studio",
      "lead": "Desbloqueá Title Studio con",
      "body": "Transformá tus ideas en títulos espectaculares. Combiná tipografías, colores, animaciones y efectos cinematográficos.",
      "punch": "¡Creá títulos que capturen todas las miradas!",
      "f": [
        "Plantillas listas para usar",
        "Tipografías personalizables",
        "Efectos y animaciones",
        "Colores y texturas"
      ]
    },
    "en": {
      "a": "Title",
      "b": "Studio",
      "lead": "Unlock Title Studio with",
      "body": "Turn your ideas into striking titles. Mix typefaces, colors, animations and cinematic effects.",
      "punch": "Create titles that turn every head!",
      "f": [
        "Ready-to-use templates",
        "Custom typography",
        "Effects and animations",
        "Colors and textures"
      ]
    },
    "pt": {
      "a": "Title",
      "b": "Studio",
      "lead": "Desbloqueie o Title Studio com",
      "body": "Transforme suas ideias em títulos espetaculares. Combine tipografias, cores, animações e efeitos cinematográficos.",
      "punch": "Crie títulos que roubam a cena!",
      "f": [
        "Modelos prontos para usar",
        "Tipografia personalizável",
        "Efeitos e animações",
        "Cores e texturas"
      ]
    },
    "ja": {
      "a": "Title",
      "b": "Studio",
      "lead": "Clipedia Plus で Title Studio を解放",
      "body": "アイデアを印象的なタイトルに。書体、色、アニメーション、シネマティックなエフェクトを組み合わせられます。",
      "punch": "視線を集めるタイトルを作ろう！",
      "f": [
        "すぐ使えるテンプレート",
        "書体をカスタマイズ",
        "エフェクトとアニメ",
        "色とテクスチャ"
      ]
    },
    "zh": {
      "a": "Title",
      "b": "Studio",
      "lead": "用 Clipedia Plus 解锁 Title Studio",
      "body": "把想法变成惊艳的标题。自由组合字体、颜色、动画与电影级特效。",
      "punch": "打造夺人眼球的标题！",
      "f": [
        "即用模板",
        "自定义字体",
        "特效与动画",
        "颜色与质感"
      ]
    }
  },
  "opening": {
    "es": {
      "a": "Opening",
      "b": "Studio",
      "lead": "Desbloqueá Opening Studio con",
      "body": "Creá intros increíbles para tus videos. Explorá estilos prediseñados y personalizá textos, colores y animaciones.",
      "punch": "¡Sorprendé a tu audiencia con una presentación única!",
      "f": [
        "Estilos prediseñados",
        "Textos personalizables",
        "Animaciones de entrada",
        "Colores y fondos"
      ]
    },
    "en": {
      "a": "Opening",
      "b": "Studio",
      "lead": "Unlock Opening Studio with",
      "body": "Build incredible intros for your videos. Explore ready-made styles and customize text, colors and animations.",
      "punch": "Wow your audience with a one-of-a-kind opening!",
      "f": [
        "Ready-made styles",
        "Custom text",
        "Entrance animations",
        "Colors and backgrounds"
      ]
    },
    "pt": {
      "a": "Opening",
      "b": "Studio",
      "lead": "Desbloqueie o Opening Studio com",
      "body": "Crie aberturas incríveis para os seus vídeos. Explore estilos prontos e personalize textos, cores e animações.",
      "punch": "Surpreenda o público com uma abertura única!",
      "f": [
        "Estilos prontos",
        "Textos personalizáveis",
        "Animações de entrada",
        "Cores e fundos"
      ]
    },
    "ja": {
      "a": "Opening",
      "b": "Studio",
      "lead": "Clipedia Plus で Opening Studio を解放",
      "body": "動画のための魅力的なオープニングを作成。既存スタイルを選び、テキスト、色、アニメーションを調整できます。",
      "punch": "唯一無二の登場で視聴者をつかもう！",
      "f": [
        "すぐ使えるスタイル",
        "テキストをカスタマイズ",
        "入場アニメーション",
        "色と背景"
      ]
    },
    "zh": {
      "a": "Opening",
      "b": "Studio",
      "lead": "用 Clipedia Plus 解锁 Opening Studio",
      "body": "为视频打造精彩片头。挑选预设样式，自定义文字、颜色与动画。",
      "punch": "用独一无二的开场惊艳观众！",
      "f": [
        "预设样式",
        "自定义文字",
        "入场动画",
        "颜色与背景"
      ]
    }
  }
};
