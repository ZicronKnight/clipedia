// Nombres y características de los modelos de Whisper en los cinco idiomas.
// Los id (tiny/base/small) son internos: lo que se traduce es la etiqueta
// comercial y la frase que la persona lee debajo del nombre.
export type AsrModelCopy = { label: string; tag: string; desc: string };
export type AsrUiCopy = { cached: string; download: string };
type Pack = { models: Record<string, AsrModelCopy>; ui: AsrUiCopy };

const ES: Pack = {
  models: {
    tiny: { label: 'Veloz', tag: 'Liviano, ideal para smartphones', desc: 'Liviano y suficiente para la mayoría de los trabajos · ideal para smartphones' },
    base: { label: 'Equilibrado', tag: 'Buen resultado, puede tardar más', desc: 'Un resultado más preciso, aunque algo más lento' },
    small: { label: 'Pro', tag: 'El mejor, recomendado para PCs gama alta', desc: 'El mejor resultado · puede requerir una PC de gama alta para funcionar bien' },
    medium: { label: 'Pro', tag: 'El mejor, recomendado para PCs gama alta', desc: 'Máxima calidad · pide mucha RAM' },
  },
  ui: { cached: 'Ya en tu equipo', download: 'Descarga aprox.' },
};
const EN: Pack = {
  models: {
    tiny: { label: 'Fast', tag: 'Light, ideal for smartphones', desc: 'Light and good enough for most jobs · ideal on phones' },
    base: { label: 'Balanced', tag: 'Good results, may take longer', desc: 'A more accurate result, though a little slower' },
    small: { label: 'Pro', tag: 'The best, recommended for high-end PCs', desc: 'The best result · may need a high-end PC to run smoothly' },
    medium: { label: 'Pro', tag: 'The best, recommended for high-end PCs', desc: 'Top quality · needs a lot of RAM' },
  },
  ui: { cached: 'Already on your device', download: 'Approx. download' },
};
const PT: Pack = {
  models: {
    tiny: { label: 'Veloz', tag: 'Leve, ideal para celulares', desc: 'Leve e suficiente para a maioria dos trabalhos · ideal para celulares' },
    base: { label: 'Equilibrado', tag: 'Bom resultado, pode demorar mais', desc: 'Um resultado mais preciso, embora um pouco mais lento' },
    small: { label: 'Pro', tag: 'O melhor, recomendado para PCs topo de linha', desc: 'O melhor resultado · pode exigir um PC topo de linha para rodar bem' },
    medium: { label: 'Pro', tag: 'O melhor, recomendado para PCs topo de linha', desc: 'Qualidade máxima · exige muita RAM' },
  },
  ui: { cached: 'Já no seu dispositivo', download: 'Download aprox.' },
};
const JA: Pack = {
  models: {
    tiny: { label: '高速', tag: '軽量、スマホに最適', desc: '軽量でほとんどの作業に十分 · スマホに最適' },
    base: { label: 'バランス', tag: '良い結果、少し時間がかかります', desc: 'より正確な結果。ただし少し遅くなります' },
    small: { label: 'Pro', tag: '最高品質、高性能PC向け', desc: '最高の結果 · 快適に動かすには高性能なPCが必要な場合があります' },
    medium: { label: 'Pro', tag: '最高品質、高性能PC向け', desc: '最高品質 · 大容量メモリが必要です' },
  },
  ui: { cached: '端末に保存済み', download: 'ダウンロード目安' },
};
const ZH: Pack = {
  models: {
    tiny: { label: '极速', tag: '轻量，适合手机', desc: '轻量，足以应付大多数工作 · 手机上的理想选择' },
    base: { label: '均衡', tag: '效果不错，耗时稍长', desc: '结果更准确，但速度稍慢' },
    small: { label: 'Pro', tag: '效果最佳，推荐高端电脑', desc: '效果最佳 · 可能需要高端电脑才能流畅运行' },
    medium: { label: 'Pro', tag: '效果最佳，推荐高端电脑', desc: '最高质量 · 需要大量内存' },
  },
  ui: { cached: '已在本机', download: '预计下载' },
};

const PACKS: Record<string, Pack> = { es: ES, en: EN, pt: PT, ja: JA, zh: ZH };

export function asrModelsDict(locale?: string): Pack {
  const key = String(locale || 'es').split('-')[0].toLowerCase();
  return PACKS[key] || ES;
}
