// Textos de los botones y flujos de proyecto .cpedia (Guardar / Abrir / re-vínculo).
// Packs por idioma. Las claves con {n}, {m}, {k} se reemplazan al vuelo en Studio.
type Pack = {
  save: string; open: string; saveTip: string; openTip: string;
  relinkTitle: string; relinkHint: string; relinkPick: string; relinkLoad: string; relinkCancel: string;
  badgeOffline: string;
  toastSaved: string; toastRead: string; toastRelinked: string; toastRelinkWarn: string; toastNoMatch: string;
  toastLoaded: string; toastOffline: string; toastCancel: string;
};
const es: Pack = {
  save: 'Guardar', open: 'Abrir',
  saveTip: 'Guarda la arquitectura del proyecto en un archivo .cpedia (sin copiar los medios)',
  openTip: 'Abre un proyecto .cpedia y re-vincula los medios que falten',
  relinkTitle: '📂 Medios faltantes del .cpedia',
  relinkHint: 'El proyecto guarda la arquitectura, no los medios originales. Estos no están en el caché de este navegador: elegí los archivos que coincidan (nombre y peso) o cargá igual sin ellos. Los marcados con 🧬 nacieron dentro de Clipedia (títulos, openings, stickers, SFX): si el .cpedia los traía embebidos ya quedaron restaurados; si no, podés regenerarlos desde su Studio.',
  relinkPick: '📎 Elegir archivos…', relinkLoad: 'Cargar proyecto', relinkCancel: 'Cancelar',
  badgeOffline: 'SIN ARCHIVO',
  toastSaved: '💾 Proyecto guardado como .cpedia · {n} medios referenciados (sin copiar archivos)',
  toastRead: '📂 .cpedia leído: {n} medio(s) no están en este navegador',
  toastRelinked: '🔗 {n} medio(s) re-vinculado(s)', toastRelinkWarn: 'por nombre con peso distinto',
  toastNoMatch: '⚠️ Ningún archivo coincidió con los medios faltantes (nombre + peso)',
  toastLoaded: '📂 Proyecto .cpedia cargado · {n} elementos · {m} medios del caché',
  toastOffline: ' · ⚠️ {k} sin archivo (marcados en la timeline)',
  toastCancel: '⊘ Carga de .cpedia cancelada',
};
const en: Pack = {
  save: 'Save', open: 'Open',
  saveTip: 'Save the project architecture to a .cpedia file (media files are not copied)',
  openTip: 'Open a .cpedia project and relink any missing media',
  relinkTitle: '📂 Missing media from the .cpedia',
  relinkHint: 'The file stores the architecture, not the source media. These are not in this browser cache: pick the matching files (name and size) or load without them. 🧬 items were born inside Clipedia (titles, openings, stickers, SFX): if the .cpedia carried them embedded they are already restored; otherwise regenerate them from their Studio.',
  relinkPick: '📎 Choose files…', relinkLoad: 'Load project', relinkCancel: 'Cancel',
  badgeOffline: 'MISSING FILE',
  toastSaved: '💾 Project saved as .cpedia · {n} media referenced (files not copied)',
  toastRead: '📂 .cpedia read: {n} media item(s) not in this browser',
  toastRelinked: '🔗 {n} media item(s) relinked', toastRelinkWarn: 'by name with different size',
  toastNoMatch: '⚠️ No file matched the missing media (name + size)',
  toastLoaded: '📂 .cpedia project loaded · {n} items · {m} media from cache',
  toastOffline: ' · ⚠️ {k} without file (badged in timeline)',
  toastCancel: '⊘ .cpedia load cancelled',
};
const pt: Pack = {
  save: 'Salvar', open: 'Abrir',
  saveTip: 'Salva a arquitetura do projeto em um arquivo .cpedia (sem copiar as mídias)',
  openTip: 'Abre um projeto .cpedia e reconecta as mídias que faltarem',
  relinkTitle: '📂 Mídias faltantes do .cpedia',
  relinkHint: 'O arquivo guarda a arquitetura, não as mídias originais. Elas não estão no cache deste navegador: escolha os arquivos correspondentes (nome e tamanho) ou carregue sem eles. Os itens 🧬 nasceram dentro do Clipedia (títulos, openings, stickers, SFX): se o .cpedia os trazia embutidos, já foram restaurados; caso contrário, regenere-os no seu Studio.',
  relinkPick: '📎 Escolher arquivos…', relinkLoad: 'Carregar projeto', relinkCancel: 'Cancelar',
  badgeOffline: 'SEM ARQUIVO',
  toastSaved: '💾 Projeto salvo como .cpedia · {n} mídias referenciadas (sem copiar arquivos)',
  toastRead: '📂 .cpedia lido: {n} mídia(s) fora deste navegador',
  toastRelinked: '🔗 {n} mídia(s) reconectada(s)', toastRelinkWarn: 'por nome com tamanho diferente',
  toastNoMatch: '⚠️ Nenhum arquivo correspondeu às mídias faltantes (nome + tamanho)',
  toastLoaded: '📂 Projeto .cpedia carregado · {n} elementos · {m} mídias do cache',
  toastOffline: ' · ⚠️ {k} sem arquivo (marcados na timeline)',
  toastCancel: '⊘ Carregamento do .cpedia cancelado',
};
const ja: Pack = {
  save: '保存', open: '開く',
  saveTip: 'プロジェクトの構成を .cpedia ファイルに保存します（メディアはコピーしません）',
  openTip: '.cpedia プロジェクトを開き、不足するメディアを再リンクします',
  relinkTitle: '📂 .cpedia の不足メディア',
  relinkHint: 'ファイルは構成のみを保存し、元メディアは保存しません。これらはこのブラウザのキャッシュにありません: 一致するファイル（名前とサイズ）を選ぶか、なしで読み込んでください。🧬 は Clipedia 内部で生成されたもの（タイトル、オープニング、ステッカー、SFX）です: .cpedia に埋め込みがあれば復元済み、なければ各 Studio から再生成できます。',
  relinkPick: '📎 ファイルを選択…', relinkLoad: 'プロジェクトを読み込む', relinkCancel: 'キャンセル',
  badgeOffline: 'ファイルなし',
  toastSaved: '💾 プロジェクトを .cpedia として保存 · メディア {n} 件を参照（ファイルはコピーしません）',
  toastRead: '📂 .cpedia を読み込み: {n} 件がこのブラウザにありません',
  toastRelinked: '🔗 {n} 件を再リンク', toastRelinkWarn: '名前が一致（サイズ違い）',
  toastNoMatch: '⚠️ 不足メディアに一致するファイルがありません（名前+サイズ）',
  toastLoaded: '📂 .cpedia プロジェクトを読み込み · {n} 要素 · キャッシュから {m} メディア',
  toastOffline: ' · ⚠️ {k} 件ファイルなし（timeline に表示）',
  toastCancel: '⊘ .cpedia の読み込みをキャンセル',
};
const zh: Pack = {
  save: "保存",
  open: "打开",
  saveTip: "将项目结构保存为 .cpedia 文件（不复制媒体文件）",
  openTip: "打开 .cpedia 项目并重新链接缺失的媒体",
  relinkTitle: "📂 .cpedia 中缺失的媒体",
  relinkHint: "文件只保存结构，不保存原始媒体。它们不在此浏览器的缓存中：请选择匹配的文件（名称与大小），或直接不加载它们。标记为 🧬 的项目是在 Clipedia 内部生成的（标题、片头、贴纸、音效）：如果 .cpedia 内嵌了它们，则已恢复；否则可在对应的 Studio 中重新生成。",
  relinkPick: "📎 选择文件…",
  relinkLoad: "加载项目",
  relinkCancel: "取消",
  badgeOffline: "缺少文件",
  toastSaved: "💾 项目已保存为 .cpedia · 引用 {n} 个媒体（未复制文件）",
  toastRead: "📂 已读取 .cpedia：{n} 个媒体不在此浏览器中",
  toastRelinked: "🔗 已重新链接 {n} 个媒体",
  toastRelinkWarn: "名称匹配（大小不同）",
  toastNoMatch: "⚠️ 没有文件与缺失媒体匹配（名称 + 大小）",
  toastLoaded: "📂 已加载 .cpedia 项目 · {n} 个元素 · 缓存中 {m} 个媒体",
  toastOffline: " · ⚠️ {k} 个缺少文件（已在时间轴标记）",
  toastCancel: "⊘ 已取消加载 .cpedia",
};
const PACKS: Record<string, Pack> = { es, en, pt, ja, zh };
export function studioProjectDict(locale: string): Pack {
  return PACKS[(locale || 'es').split('-')[0]] ?? es;
}
