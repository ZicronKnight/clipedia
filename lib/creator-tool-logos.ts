// Logos de Clipedia Creator Tools — registro único de la familia.
export const CREATOR_TOOL_LOGOS = {
  comment: '/logo/Comment_Studio_Logo.png',
  media: '/logo/Media_Studio_Logo.png',
  opening: '/logo/Opening_Studio_Logo.png',
  title: '/logo/Title_Studio_Logo.png',
} as const;

export type CreatorToolId = keyof typeof CREATOR_TOOL_LOGOS;

export const CREATOR_TOOLS: { id: CreatorToolId; labelKey: string; plus: boolean }[] = [
  { id: 'comment', labelKey: 'studio.tools.comments', plus: false },
  { id: 'media', labelKey: 'studio.tools.media', plus: false },
  { id: 'opening', labelKey: 'studio.tools.opening', plus: true },
  { id: 'title', labelKey: 'studio.tools.title', plus: true },
];

export const SUBTITLE_STUDIO_LOGO = '/logo/Subtitle_Studio_Logo.png';
export const TITLE_STUDIO_LOGO = '/logo/Title_Studio_Logo.png';
