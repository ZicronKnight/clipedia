import type { CreatorToolId } from '@/components/studio/CreatorToolIcons';

type Entry = { name: string; desc: string; locked: string };
type Pack = Record<CreatorToolId, Entry>;

// La marca NO se traduce (igual que "Clipedia Studio").
// Lo que se traduce es la función de cada herramienta.
const es: Pack = {
  comment: { name: 'Comment Studio', desc: 'Comentarios de redes sociales', locked: 'Exclusivo de Clipedia Plus' },
  media: { name: 'Media Studio', desc: 'Stickers y efectos de sonido', locked: 'Exclusivo de Clipedia Plus' },
  opening: { name: 'Opening Studio', desc: 'Intros animadas para tu canal', locked: 'Opening Studio es exclusivo de Clipedia Plus' },
};
const en: Pack = {
  comment: { name: 'Comment Studio', desc: 'Social media comments', locked: 'Clipedia Plus only' },
  media: { name: 'Media Studio', desc: 'Stickers & sound effects', locked: 'Clipedia Plus only' },
  opening: { name: 'Opening Studio', desc: 'Animated intros for your channel', locked: 'Opening Studio is Clipedia Plus only' },
};
const pt: Pack = {
  comment: { name: 'Comment Studio', desc: 'Comentários de redes sociais', locked: 'Exclusivo do Clipedia Plus' },
  media: { name: 'Media Studio', desc: 'Stickers e efeitos sonoros', locked: 'Exclusivo do Clipedia Plus' },
  opening: { name: 'Opening Studio', desc: 'Intros animadas para o seu canal', locked: 'Opening Studio é exclusivo do Clipedia Plus' },
};
const ja: Pack = {
  comment: { name: 'Comment Studio', desc: 'SNSコメントを作成', locked: 'Clipedia Plus 限定' },
  media: { name: 'Media Studio', desc: 'スタンプと効果音', locked: 'Clipedia Plus 限定' },
  opening: { name: 'Opening Studio', desc: 'チャンネル用のアニメイントロ', locked: 'Opening Studio は Clipedia Plus 限定です' },
};

const PACKS: Record<string, Pack> = { es, en, pt, ja };
export function creatorToolsDict(locale: string): Pack {
  return PACKS[locale] ?? es;
}