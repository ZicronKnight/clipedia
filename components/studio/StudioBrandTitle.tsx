import React from 'react';

/**
 * Título de marca de las Creator Tools.
 * Primera palabra en blanco, "Studio" en degradado cian → violeta.
 * Mantiene el flujo de texto para que el truncate del contenedor siga funcionando.
 */
export function StudioBrandTitle({ name, className = '' }: { name: string; className?: string }) {
  return (
    <span className={className}>
      <span className="text-white">{name}</span>{' '}
      <span className="bg-gradient-to-r from-cyan-300 via-sky-300 to-violet-400 bg-clip-text text-transparent drop-shadow-[0_0_12px_rgba(34,211,238,0.25)]">
        Studio
      </span>
    </span>
  );
}

export default StudioBrandTitle;
