/* Clipedia · archivo de proyecto portable (.cpedia)
   Guarda la ARQUITECTURA completa del proyecto (timeline, edits, pistas, carriles,
   settings) y un manifiesto de medios (id / tipo / nombre / peso / duración)
   SIN incrustar los blobs. Al abrir, cada medio se resuelve en 3 capas:
   1) caché del navegador (IndexedDB) · 2) re-vínculo manual por nombre+peso
   3) modo sin archivo (placeholder visible) para abrir igual la estructura. */
export type CpediaAssetKind = 'video' | 'image' | 'audio' | 'layer';
export type CpediaAsset = { id: string; kind: CpediaAssetKind; name: string; size: number | null; duration: number | null; generated?: boolean; embed?: string };
export type CpediaDoc = {
  magic: 'CLIPEDIA-PROJECT';
  version: 1;
  savedAt: string;
  app: string;
  name: string;
  settings: any;
  lanes: { timelineLanes: any[]; activeLaneIds: Record<string, string>; mainLaneVolume: number };
  project: { clips: any[]; imageOverlays: any[]; textOverlays: any[]; audioTracks: any[]; videoOverlays: any[] };
  assets: CpediaAsset[];
};
export const CPEDIA_MAGIC = 'CLIPEDIA-PROJECT';
export const CPEDIA_VERSION = 1;
export function stripUrl(x: any): any { const c = Object.assign({}, x); delete c.url; return c; }
export const OFFLINE_IMAGE = 'data:image/svg+xml;utf8,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360">' +
  '<rect width="100%" height="100%" fill="#1e293b"/>' +
  '<rect x="8" y="8" width="624" height="344" fill="none" stroke="#475569" stroke-dasharray="10 8" stroke-width="3"/>' +
  '<text x="50%" y="47%" fill="#94a3b8" font-family="sans-serif" font-size="26" font-weight="700" text-anchor="middle">SIN ARCHIVO</text>' +
  '<text x="50%" y="60%" fill="#64748b" font-family="sans-serif" font-size="15" text-anchor="middle">re-vinculá el medio al abrir el proyecto</text>' +
  '</svg>'
);
export function buildCpediaDoc(opts: { name: string; settings: any; lanes: CpediaDoc['lanes']; project: { clips: any[]; imageOverlays: any[]; textOverlays: any[]; audioTracks: any[]; videoOverlays: any[] }; assets: CpediaAsset[] }): CpediaDoc {
  const p = opts.project;
  return {
    magic: CPEDIA_MAGIC, version: CPEDIA_VERSION, savedAt: new Date().toISOString(), app: 'Clipedia Studio',
    name: opts.name, settings: opts.settings, lanes: opts.lanes, assets: opts.assets,
    project: {
      clips: p.clips.map(stripUrl),
      imageOverlays: p.imageOverlays.map(stripUrl),
      textOverlays: p.textOverlays.map(stripUrl),
      audioTracks: p.audioTracks.map(stripUrl),
      videoOverlays: p.videoOverlays.map(stripUrl),
    },
  };
}
export function serializeCpedia(doc: CpediaDoc): string { return JSON.stringify(doc); }
export function parseCpedia(text: string): { ok: true; doc: CpediaDoc } | { ok: false; error: string } {
  let raw: any;
  try { raw = JSON.parse(text); } catch { return { ok: false, error: 'El archivo no es un JSON válido.' }; }
  if (!raw || raw.magic !== CPEDIA_MAGIC) return { ok: false, error: 'No es un proyecto .cpedia de Clipedia (falta la firma).' };
  if (typeof raw.version !== 'number' || raw.version > CPEDIA_VERSION) return { ok: false, error: 'Versión de proyecto no soportada (v' + raw.version + ').' };
  if (!raw.project || !Array.isArray(raw.project.clips)) return { ok: false, error: 'El archivo está corrupto: falta la timeline.' };
  const p = raw.project;
  if (!Array.isArray(p.imageOverlays)) p.imageOverlays = [];
  if (!Array.isArray(p.textOverlays)) p.textOverlays = [];
  if (!Array.isArray(p.audioTracks)) p.audioTracks = [];
  if (!Array.isArray(p.videoOverlays)) p.videoOverlays = [];
  if (!Array.isArray(raw.assets)) raw.assets = [];
  return { ok: true, doc: raw as CpediaDoc };
}
export function downloadCpedia(filename: string, json: string) {
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename.endsWith('.cpedia') ? filename : filename + '.cpedia';
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
export function fileMatchesAsset(f: { name: string; size: number }, a: CpediaAsset): 'exact' | 'name' | null {
  const norm = (x: string) => x.toLowerCase().replace(/\s+/g, ' ').trim();
  // Las pistas liberadas/vinculadas cuyo clip ya no existe se llaman
  // "Audio de X.mp4", pero el archivo en disco se llama X.mp4: probamos ambos alias.
  const candidates = [a.name, a.name.replace(/^Audio de /i, '')];
  for (const cand of candidates) {
    if (norm(cand) === norm(f.name)) {
      if (a.size == null || a.size === f.size) return 'exact';
      return 'name';
    }
  }
  return null;
}
