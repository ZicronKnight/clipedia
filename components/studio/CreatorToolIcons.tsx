import React from 'react';

type IconProps = { className?: string };

const base = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.7,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
};

/** Burbuja de comentario con líneas de texto y cola inferior izquierda. */
export function IconCommentStudio({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M20 12.4a2.4 2.4 0 0 1-2.4 2.4H9.9l-4.3 3.5v-3.5h-.2A2.4 2.4 0 0 1 3 12.4V6.4A2.4 2.4 0 0 1 5.4 4h12.2A2.4 2.4 0 0 1 20 6.4z" />
      <path d="M7.6 8.2h8.8M7.6 11.2h5.4" />
    </svg>
  );
}

/** Marco de reproducción con onda de audio: capas de medios. */
export function IconMediaStudio({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M3 7.2A2.2 2.2 0 0 1 5.2 5h8.6A2.2 2.2 0 0 1 16 7.2v6.6a2.2 2.2 0 0 1-2.2 2.2H5.2A2.2 2.2 0 0 1 3 13.8z" />
      <path d="M8.4 8.6l3.6 2.1-3.6 2.1z" fill="currentColor" stroke="none" />
      <path d="M18.9 8.4v7.2M21.3 10.6v2.8" />
      <path d="M6.6 19h8.9a2.2 2.2 0 0 0 2.2-2.2" opacity=".55" />
    </svg>
  );
}

/** Claqueta con destello: escena de apertura. */
export function IconOpeningStudio({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M3.4 8.2h17.2v9.1a2.2 2.2 0 0 1-2.2 2.2H5.6a2.2 2.2 0 0 1-2.2-2.2z" />
      <path d="M3.4 4.5h17.2v3.7H3.4z" />
      <path d="M8.2 4.5L6.3 8.2M13.2 4.5l-1.9 3.7M18.2 4.5l-1.9 3.7" />
      <path d="M12 10.6l.95 2.2 2.2.95-2.2.95-.95 2.2-.95-2.2-2.2-.95 2.2-.95z" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** T de título sobre línea de base: composición tipográfica. */
export function IconTitleStudio({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M4.6 6.4V4.6h14.8v1.8" />
      <path d="M12 4.6v12.2" />
      <path d="M9.2 16.8h5.6" />
      <path d="M3.4 20.4h17.2" opacity=".55" />
    </svg>
  );
}

export function IconToolLock({ className }: IconProps) {
  return (
    <svg {...base} strokeWidth={2} className={className}>
      <path d="M6.5 10.5h11v9h-11z" />
      <path d="M9 10.5V7.8a3 3 0 0 1 6 0v2.7" />
    </svg>
  );
}

export type CreatorToolId = 'comment' | 'media' | 'opening' | 'title';

export const CREATOR_TOOLS: {
  id: CreatorToolId;
  plus: boolean;
  Icon: (p: IconProps) => React.ReactElement;
  frame: string;
  tile: string;
  title: string;
}[] = [
  {
    id: 'comment',
    plus: false,
    Icon: IconCommentStudio,
    frame:
      'border-fuchsia-500/35 bg-fuchsia-500/[0.07] hover:border-fuchsia-400/70 hover:bg-fuchsia-500/15',
    tile:
      'border-fuchsia-400/30 bg-fuchsia-500/15 text-fuchsia-300 group-hover:border-fuchsia-300/60',
    title: 'text-fuchsia-100',
  },
  {
    id: 'media',
    plus: false,
    Icon: IconMediaStudio,
    frame:
      'border-cyan-500/35 bg-cyan-500/[0.07] hover:border-cyan-400/70 hover:bg-cyan-500/15',
    tile:
      'border-cyan-400/30 bg-cyan-500/15 text-cyan-300 group-hover:border-cyan-300/60',
    title: 'text-cyan-100',
  },
  {
    id: 'opening',
    plus: true,
    Icon: IconOpeningStudio,
    frame:
      'border-violet-500/35 bg-violet-500/[0.07] hover:border-violet-400/70 hover:bg-violet-500/15',
    tile:
      'border-violet-400/30 bg-violet-500/15 text-violet-300 group-hover:border-violet-300/60',
    title: 'text-violet-100',
  },
  {
    id: 'title',
    plus: true,
    Icon: IconTitleStudio,
    frame:
      'border-amber-500/35 bg-amber-500/[0.07] hover:border-amber-400/70 hover:bg-amber-500/15',
    tile:
      'border-amber-400/30 bg-amber-500/15 text-amber-300 group-hover:border-amber-300/60',
    title: 'text-amber-100',
  },
];
