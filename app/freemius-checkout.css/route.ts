import { NextResponse } from 'next/server';

const CSS = `/* Clipedia · tema del checkout de Freemius
   Servido por HTTPS desde clipedia.net con CORS abierto para que el checkout
   pueda inyectarlo. Sólo colores, bordes, radios y sombras: nunca layout. */

:root {
  --ck-ink: #04070f;
  --ck-bg: #060b16;
  --ck-surface: #0a1120;
  --ck-surface-2: #0d1729;
  --ck-overlay: #111f36;
  --ck-line: #1b2c48;
  --ck-line-2: #26405f;
  --ck-cyan: #22d3ee;
  --ck-sky: #38bdf8;
  --ck-violet: #8b5cf6;
  --ck-fuchsia: #d946ef;
  --ck-ok: #34d399;
  --ck-warn: #fbbf24;
  --ck-danger: #fb7185;
  --ck-info: #60a5fa;
  --ck-text: #e8eefb;
  --ck-text-2: #9fb2cd;
  --ck-text-3: #6b8199;
  --ck-grad: linear-gradient(90deg, #22d3ee 0%, #8b5cf6 55%, #d946ef 100%);
  --ck-radius: 14px;
  --ck-glow: 0 0 0 1px rgba(34,211,238,.35), 0 10px 34px rgba(34,211,238,.16);
  color-scheme: dark;
}

html, body {
  background: var(--ck-bg) !important;
  color: var(--ck-text) !important;
  font-family: "Segoe UI", system-ui, -apple-system, Roboto, Helvetica, Arial, sans-serif !important;
  -webkit-font-smoothing: antialiased;
}

body {
  background-image:
    radial-gradient(760px 420px at 12% -10%, rgba(34,211,238,.14), transparent 62%),
    radial-gradient(680px 460px at 92% 4%, rgba(139,92,246,.16), transparent 60%),
    linear-gradient(180deg, #060b16 0%, #050912 60%, #04070f 100%) !important;
  background-attachment: fixed !important;
}

/* ── Superficies: tarjetas, paneles, resumen, planes ── */
[class*="fs-"][class*="card"],
[class*="fs-"][class*="panel"],
[class*="fs-"][class*="box"],
[class*="fs-"][class*="plan"],
[class*="fs-"][class*="summary"],
[class*="fs-"][class*="order"],
[class*="fs-"][class*="section"],
[class*="fs-"][class*="container"],
[class*="fs-"][class*="wrapper"],
[class*="fs-"][class*="content"] {
  background-color: var(--ck-surface) !important;
  border-color: var(--ck-line) !important;
  color: var(--ck-text) !important;
  border-radius: var(--ck-radius) !important;
}

[class*="fs-"][class*="modal"],
[class*="fs-"][class*="dialog"],
[class*="fs-"][class*="popup"] {
  background-color: var(--ck-surface-2) !important;
  border: 1px solid var(--ck-line-2) !important;
  border-radius: 18px !important;
  box-shadow: 0 30px 90px rgba(0,0,0,.75) !important;
  color: var(--ck-text) !important;
}

[class*="fs-"][class*="overlay"],
[class*="fs-"][class*="backdrop"],
[class*="fs-"][class*="scrim"] {
  background-color: rgba(4,7,15,.86) !important;
  backdrop-filter: blur(6px);
}

/* ── Tipografía ── */
h1, h2, h3, h4, h5,
[class*="fs-"][class*="title"],
[class*="fs-"][class*="heading"] {
  color: var(--ck-text) !important;
  letter-spacing: -.01em;
}

label, legend,
[class*="fs-"][class*="label"] {
  color: var(--ck-text-2) !important;
  font-weight: 600 !important;
}

small, [class*="fs-"][class*="hint"], [class*="fs-"][class*="note"],
[class*="fs-"][class*="description"], [class*="fs-"][class*="muted"] {
  color: var(--ck-text-3) !important;
}

a { color: var(--ck-cyan) !important; text-decoration-color: rgba(34,211,238,.45) !important; }
a:hover { color: #67e8f9 !important; }

hr, [class*="fs-"][class*="divider"], [class*="fs-"][class*="separator"] {
  border-color: var(--ck-line) !important;
  background-color: var(--ck-line) !important;
}

/* ── Precio y total con el degradado de marca ── */
[class*="fs-"][class*="price"],
[class*="fs-"][class*="amount"],
[class*="fs-"][class*="total"] {
  background-image: var(--ck-grad) !important;
  -webkit-background-clip: text !important;
  background-clip: text !important;
  -webkit-text-fill-color: transparent !important;
  color: transparent !important;
  font-weight: 800 !important;
}

/* ── Campos ── */
input, select, textarea,
[class*="fs-"][class*="input"],
[class*="fs-"][class*="field"] input {
  background-color: #091527 !important;
  color: var(--ck-text) !important;
  border: 1px solid var(--ck-line-2) !important;
  border-radius: 10px !important;
  box-shadow: none !important;
  transition: border-color .16s ease, box-shadow .16s ease;
}

input::placeholder, textarea::placeholder { color: var(--ck-text-3) !important; }

input:hover, select:hover, textarea:hover { border-color: #33587f !important; }

input:focus, select:focus, textarea:focus,
input:focus-visible, select:focus-visible, textarea:focus-visible {
  border-color: var(--ck-cyan) !important;
  box-shadow: 0 0 0 3px rgba(34,211,238,.20) !important;
  outline: none !important;
}

input[aria-invalid="true"], input[class*="error"],
select[aria-invalid="true"], textarea[aria-invalid="true"] {
  border-color: var(--ck-danger) !important;
  box-shadow: 0 0 0 3px rgba(251,113,133,.18) !important;
}

input[type="checkbox"], input[type="radio"] { accent-color: var(--ck-cyan) !important; }

/* ── Botones ── */
button, [role="button"], [class*="fs-"][class*="btn"] {
  background-color: var(--ck-overlay) !important;
  color: var(--ck-text) !important;
  border: 1px solid var(--ck-line-2) !important;
  border-radius: 12px !important;
  font-weight: 700 !important;
  transition: filter .16s ease, border-color .16s ease, transform .12s ease;
}

button:hover, [role="button"]:hover, [class*="fs-"][class*="btn"]:hover {
  border-color: var(--ck-cyan) !important;
  filter: brightness(1.12);
}

button[type="submit"], input[type="submit"],
[class*="fs-"][class*="submit"],
[class*="fs-"][class*="primary"],
[class*="fs-"][class*="cta"],
[class*="fs-"][class*="pay"]:not([class*="paypal"]):not([class*="payment-method"]) {
  background-image: var(--ck-grad) !important;
  background-color: transparent !important;
  color: #04070f !important;
  border: none !important;
  font-weight: 900 !important;
  box-shadow: 0 10px 30px rgba(34,211,238,.28) !important;
}

button[type="submit"]:hover, input[type="submit"]:hover,
[class*="fs-"][class*="submit"]:hover,
[class*="fs-"][class*="primary"]:hover,
[class*="fs-"][class*="cta"]:hover {
  filter: brightness(1.1) saturate(1.05);
  transform: translateY(-1px);
}

button:disabled, [disabled], [aria-disabled="true"] {
  opacity: .45 !important;
  filter: none !important;
  transform: none !important;
}

/* ── Plan elegido / estados activos ── */
[class*="fs-"][class*="selected"],
[class*="fs-"][class*="active"],
[aria-checked="true"], [aria-selected="true"] {
  border-color: var(--ck-cyan) !important;
  box-shadow: var(--ck-glow) !important;
}

/* ── Semántica ── */
[class*="fs-"][class*="error"], [class*="fs-"][class*="invalid"],
[class*="fs-"][class*="alert-error"] { color: var(--ck-danger) !important; }

[class*="fs-"][class*="success"], [class*="fs-"][class*="valid"] { color: var(--ck-ok) !important; }
[class*="fs-"][class*="warning"] { color: var(--ck-warn) !important; }
[class*="fs-"][class*="info"] { color: var(--ck-info) !important; }

[class*="fs-"][class*="secure"], [class*="fs-"][class*="trust"],
[class*="fs-"][class*="badge"], [class*="fs-"][class*="guarantee"] {
  color: var(--ck-text-2) !important;
  border-color: var(--ck-line) !important;
}

/* ── Tablas de resumen ── */
table, th, td { border-color: var(--ck-line) !important; color: var(--ck-text) !important; }
th { color: var(--ck-text-2) !important; }
tr:nth-child(even) td { background-color: rgba(255,255,255,.02) !important; }

/* ── Scrollbars en la paleta del producto ── */
* { scrollbar-width: thin; scrollbar-color: var(--ck-violet) #0a1322; }
::-webkit-scrollbar { width: 10px; height: 10px; }
::-webkit-scrollbar-track { background: #0a1322; border-radius: 10px; }
::-webkit-scrollbar-thumb {
  background: linear-gradient(180deg, var(--ck-cyan), var(--ck-violet));
  border-radius: 10px; border: 2px solid #0a1322;
}
::-webkit-scrollbar-thumb:hover { background: linear-gradient(180deg, #67e8f9, #a78bfa); }

::selection { background: rgba(34,211,238,.30); color: #fff; }

*:focus-visible { outline: 2px solid var(--ck-cyan) !important; outline-offset: 2px; }
`;

export async function GET() {
  return new NextResponse(CSS, {
    status: 200,
    headers: {
      'Content-Type': 'text/css; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}