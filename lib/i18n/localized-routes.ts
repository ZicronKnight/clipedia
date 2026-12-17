// Rutas que existen bajo app/[locale]. Generado desde el árbol real de app/.
// El proxy y el selector de idioma consultan esta lista para no mandar a un 404.
export const LOCALIZED_HEADS: string[] = ["","account","ai","conversor","login","plus","privacy","refunds","signup","studio","terms"];

export function isLocalizable(pathname: string): boolean {
  const head = (pathname || '/').split('/').filter(Boolean)[0] || '';
  return LOCALIZED_HEADS.includes(head);
}
