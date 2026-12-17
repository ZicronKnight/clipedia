export type TSFontCat = "script" | "block" | "text";
export type TSFontDef = { key: string; family: string; cat: TSFontCat; serif: boolean; weights: number[] };
export const TS_FONTS: TSFontDef[] = [
  { key: "allura", family: "Allura", cat: "script", serif: false, weights: [400] },
  { key: "greatvibes", family: "Great Vibes", cat: "script", serif: false, weights: [400] },
  { key: "caveat", family: "Caveat", cat: "script", serif: false, weights: [400] },
  { key: "dancingscript", family: "Dancing Script", cat: "script", serif: false, weights: [400] },
  { key: "satisfy", family: "Satisfy", cat: "script", serif: false, weights: [400] },
  { key: "bebasneue", family: "Bebas Neue", cat: "block", serif: false, weights: [400] },
  { key: "anton", family: "Anton", cat: "block", serif: false, weights: [400] },
  { key: "oswald", family: "Oswald", cat: "block", serif: false, weights: [400] },
  { key: "archivoblack", family: "Archivo Black", cat: "block", serif: false, weights: [400] },
  { key: "barlowcondensed", family: "Barlow Condensed", cat: "block", serif: false, weights: [400, 500, 600, 700, 800, 900] },
  { key: "leaguespartan", family: "League Spartan", cat: "block", serif: false, weights: [400] },
  { key: "abrilfatface", family: "Abril Fatface", cat: "block", serif: true, weights: [400] },
  { key: "alfaslabone", family: "Alfa Slab One", cat: "block", serif: true, weights: [400] },
  { key: "cinzel", family: "Cinzel", cat: "block", serif: true, weights: [400] },
  { key: "cormorantgaramond", family: "Cormorant Garamond", cat: "block", serif: true, weights: [400] },
  { key: "playfairdisplay", family: "Playfair Display", cat: "block", serif: true, weights: [400] },
  { key: "bodonimoda", family: "Bodoni Moda", cat: "block", serif: true, weights: [400] },
  { key: "dmserifdisplay", family: "DM Serif Display", cat: "block", serif: true, weights: [400] },
  { key: "marcellus", family: "Marcellus", cat: "block", serif: true, weights: [400] },
  { key: "spacegrotesk", family: "Space Grotesk", cat: "block", serif: false, weights: [400] },
  { key: "sora", family: "Sora", cat: "block", serif: false, weights: [400] },
  { key: "unbounded", family: "Unbounded", cat: "block", serif: false, weights: [400] },
  { key: "rajdhani", family: "Rajdhani", cat: "block", serif: false, weights: [400, 500, 600, 700] },
  { key: "exo2", family: "Exo 2", cat: "block", serif: false, weights: [400] },
  { key: "outfit", family: "Outfit", cat: "block", serif: false, weights: [400] },
  { key: "manrope", family: "Manrope", cat: "text", serif: false, weights: [400] },
  { key: "inter", family: "Inter", cat: "text", serif: false, weights: [400] },
  { key: "montserrat", family: "Montserrat", cat: "text", serif: false, weights: [400] },
  { key: "poppins", family: "Poppins", cat: "text", serif: false, weights: [400, 500, 600, 700, 800, 900] },
  { key: "roboto", family: "Roboto", cat: "text", serif: false, weights: [400] },
  { key: "lato", family: "Lato", cat: "text", serif: false, weights: [400, 700, 900] },
  { key: "raleway", family: "Raleway", cat: "text", serif: false, weights: [400] },
  { key: "nunito", family: "Nunito", cat: "text", serif: false, weights: [400] },
  { key: "barlow", family: "Barlow", cat: "text", serif: false, weights: [400, 500, 600, 700, 800, 900] },
  { key: "merriweather", family: "Merriweather", cat: "text", serif: true, weights: [400] },
  { key: "librebaskerville", family: "Libre Baskerville", cat: "text", serif: true, weights: [400] },
  { key: "ibmplexmono", family: "IBM Plex Mono", cat: "text", serif: false, weights: [400, 500, 600, 700] },
  { key: "spacemono", family: "Space Mono", cat: "text", serif: false, weights: [400, 700] },
  { key: "sourcecodepro", family: "Source Code Pro", cat: "text", serif: false, weights: [400] },
  { key: "specialelite", family: "Special Elite", cat: "text", serif: false, weights: [400] },
];
const BY_KEY = new Map(TS_FONTS.map((f) => [f.key, f]));
const LEGACY: Record<string, string> = {
  "Mr Dafoe": "greatvibes", Yellowtail: "dancingscript", "Kaushan Script": "caveat", "Great Vibes": "greatvibes",
  Allura: "allura", "Dancing Script": "dancingscript", Caveat: "caveat", Satisfy: "satisfy", Pacifico: "dancingscript",
  Anton: "anton", "Bebas Neue": "bebasneue", Oswald: "oswald", "Archivo Black": "archivoblack",
  "Barlow Condensed": "barlowcondensed", "League Spartan": "leaguespartan", Unbounded: "unbounded",
  "Space Grotesk": "spacegrotesk", "Playfair Display": "playfairdisplay", Cinzel: "cinzel",
  "Cormorant Garamond": "cormorantgaramond", "Bodoni Moda": "bodonimoda", Marcellus: "marcellus",
  "DM Serif Display": "dmserifdisplay", "Abril Fatface": "abrilfatface", Montserrat: "montserrat",
  Manrope: "manrope", "Space Mono": "spacemono", "IBM Plex Mono": "ibmplexmono", Inter: "inter", Barlow: "barlow",
};
export function normalizeTsFont(v: string | undefined, fallback = "anton"): string {
  if (!v) return fallback;
  if (BY_KEY.has(v)) return v;
  if (LEGACY[v]) return LEGACY[v];
  const hit = TS_FONTS.find((f) => f.family.toLowerCase() === String(v).toLowerCase());
  return hit ? hit.key : fallback;
}
export function tsFont(key: string): TSFontDef { return BY_KEY.get(normalizeTsFont(key)) ?? BY_KEY.get("anton")!; }
export function tsFamily(key: string): string { return tsFont(key).family; }
export function tsSerif(key: string): boolean { return tsFont(key).serif; }
export function tsPickWeight(key: string, want: number): number {
  const ws = tsFont(key).weights;
  return ws.reduce((b, w) => (Math.abs(w - want) < Math.abs(b - want) ? w : b), ws[0]);
}
export function tsBlockWeight(key: string): number { const ws = tsFont(key).weights; return ws[ws.length - 1]; }
export function tsFontStr(key: string, want: number, size: number): string {
  const f = tsFont(key); const w = tsPickWeight(key, want);
  const generic = f.cat === "script" ? "cursive" : f.serif ? "serif" : "sans-serif";
  return `${w} ${size}px "${f.family}", ${generic}`;
}
export function tsBlockFontStr(key: string, size: number): string { return tsFontStr(key, tsBlockWeight(key), size); }
export const TS_SCRIPT_KEYS = TS_FONTS.filter((f) => f.cat === "script").map((f) => f.key);
export const TS_BLOCK_KEYS = TS_FONTS.filter((f) => f.cat === "block").map((f) => f.key);
export const TS_TEXT_KEYS = TS_FONTS.filter((f) => f.cat === "text").map((f) => f.key);
export const TS_FONT_FACE_CSS = TS_FONTS.map((f) =>
  f.weights.map((w, i) => `@font-face{font-family:"${f.family}";src:url("/fonts/clipedia/${f.key}/${f.key}-${w}-${i + 1}.woff2") format("woff2");font-weight:${w};font-style:normal;font-display:swap;}`).join("")
).join("");
