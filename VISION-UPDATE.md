---

# ═══════════════════════════════════════════════════════════════
# ACTUALIZACIÓN 03/12/2026 — ERA INTERNACIONAL + MONETIZACIÓN REAL
# ═══════════════════════════════════════════════════════════════

> **ESTE BLOQUE MANDA SOBRE EL RESTO.** Reemplaza las secciones de
> monetización, base de datos, rutas y estado del documento del 19/11.
> Todo lo del Studio (fases 6.x), FFmpeg.wasm, privacidad, Tailwind v3,
> Vercel/Cloudflare y las reglas de parcheo sigue vigente y no se repite acá.
> El registro histórico de decisiones se conserva a propósito: no se borra
> el pasado, se lo marca como superado.

## 1 · MODELO DE MONETIZACIÓN (reemplaza la sección 7 del VISION viejo)

⚠️ **El precio de US$ 7.99 y las "10 descargas/mes" del plan Free ya NO existen.**

### Clipedia Free — USD 0 (con cuenta)
- **720p ilimitado**, sin marca de agua, en clips y en export del Studio.
- **3 descargas de clips en 1080p por día.**
- **1 export del Studio en 1080p por día.**
- Conversor: MP4, MOV, MKV, GIF y MP3, hasta 720p, por lotes.
- Whisper: modelos **Tiny y Base**.
- **Todas las herramientas creativas**: chroma key, karaoke/Hormozi, 30+ transiciones,
  animaciones de entrada/salida, sombra esfumada, color grading manual, biblioteca
  de 1000+ SFX y stickers, generador de comentarios sociales.
- Publicidad en páginas públicas (no dentro del editor).

### Clipedia Plus — USD 4.99/mes · USD 39.99/año
- Descargas y exports **1080p y 4K ilimitados** (sin cuota diaria).
- **Subtitle Studio Plus**: 16 presets con identidad propia + efectos animados
  (rebote, flotación, parpadeo, máquina de escribir) + presets propios guardados.
- **Whisper: todos los modelos**, incluidos los grandes.
- Conversor: salida **1080p y 4K** + **WAV, FLAC y M4A**.
- **Cero publicidad** en todo el sitio.
- Soporte prioritario y acceso anticipado a packs nuevos.

### Matemática del pricing (verificada, no marketing)
- 4.99 × 12 = **59.88** · 59.88 − 39.99 = **19.89 de ahorro** · 39.99 ÷ 12 = **3.33/mes** · **−33%**.
- **Punto de equilibrio real: mes 9.** Ocho meses sueltos salen 39.92, siete centavos
  menos que el anual. La calculadora del pricing lo dice en vez de esconderlo.
- Sin trial y sin primer mes descontado (decisión oct 2026, sigue vigente): el valor
  es contenido descargable y los trials se explotan.

### REGLA DE ORO NUEVA — LA MATRIZ NO MIENTE
**La tabla comparativa de `/plus` sólo lista lo que el código realmente gatea.**
Nada de "archivos de varios GB = Plus" si el pipeline no lo limita. Lo que es gratis
para ambos planes figura como gratis en ambos. Cobramos por **escala**, no por
creatividad: mutilar el editor para vender el plan contradice el producto.

### Cuotas configurables sin redeploy
Los límites viven en la tabla `plan_limits`, no hardcodeados. Cambiar de 3 a 5
descargas diarias es un `UPDATE`, no un commit.

### Estado del gate
`BETA_PLUS_UNLOCK` sigue en **true**. Los CTA de `/plus` abren un mailto a
soporte@clipedia.net mientras `CHECKOUT.mensual` / `CHECKOUT.anual` estén vacíos.
**No hay callejones sin salida**: ningún botón queda muerto.

## 2 · BASE DE DATOS (reemplaza la sección de DB del VISION viejo)

- **`plan_limits`** — límites por plan y por tipo de cuota (`download`, `export`).
  Fuente única de verdad de los números que muestra la UI.
- **`consume_quota` (RPC)** — decrementa la cuota del día con `FOR UPDATE` sobre la
  fila, así **dos pestañas abiertas no gastan el mismo cupo**. Devuelve si quedó
  saldo; el cliente nunca decide si puede descargar.
- **Perfil / entitlement** — `usePlan()` expone `userId`, `email`, `name`, `avatar`,
  `plan` ('free' | 'plus'), `beta`, `used` por tipo, `remaining()`, `saveAvatar()`,
  `signOut()`. El avatar se reduce en el cliente (`shrinkAvatar`) antes de guardarse.
  ⚠️ **Antes de escribir el webhook de pagos, verificar en Supabase los nombres
  exactos de la tabla y las columnas de entitlement.** El webhook tiene que escribir
  donde `usePlan` lee, o cobramos y no desbloqueamos.
- **`clips`** — 50 filas publicadas (5 packs × 10). Mismas columnas que antes.
- **`downloads`** — auditoría de descargas.
- El **PENDIENTE TÉCNICO 1 (tabla `profiles`)** del VISION viejo está resuelto en la
  práctica por el sistema de perfiles + cuotas. El **PENDIENTE 2 (`projects`)** sigue abierto.

## 3 · CDN Y ENTREGA DE CLIPS (nuevo — reemplaza los 4 buckets de Supabase)

⚠️ **Los buckets `previews/free/hd/uhd` de Supabase Storage ya no son la ruta de entrega.**

- **`cdn.clipedia.net`** (Cloudflare R2, egreso gratis) → previews **480p** que alimenta
  la galería y el lightbox.
- **`clipedia-videos`** → los archivos de descarga **720p / 1080p / 4K**.
- **`sfx.clipedia.net`** (R2) → los 1004 MP3 de la biblioteca de medios.
- **Convención de paths:** el marcador de proveedor (`r2:pack5/x.mp4`) **no es parte de
  la key**. `cdnUrl()` lo strips antes de armar la URL. Un path sin normalizar da 404.
- **`scripts/audit-clips-cdn.mjs`** verifica los cuatro tiers de cada clip de una pasada.
  Correrlo después de subir un lote: un 404 se descubre ahí, no cuando un usuario
  aprieta descargar.
- **Las descargas se firman en el servidor** (`app/api/download/route.ts`), que consulta
  el plan y la cuota antes de devolver la URL. El cliente nunca elige el archivo.

## 4 · ARQUITECTURA i18n + SEO INTERNACIONAL (nuevo, lo más grande de esta era)

### Mapa de URLs
El **español vive en la raíz** (canónico). Las traducciones llevan prefijo:

| Idioma | Home | Plus | Studio | Conversor |
|---|---|---|---|---|
| Español | `/` | `/plus` | `/studio` | `/conversor` |
| English | `/en` | `/en/plus` | `/en/studio` | `/en/conversor` |
| Português | `/pt` | `/pt/plus` | `/pt/studio` | `/pt/conversor` |
| 日本語 | `/ja` | `/ja/plus` | `/ja/studio` | `/ja/conversor` |

`/es` y `/es/*` redirigen **308** a la ruta sin prefijo: una sola URL por contenido.

### Archivos
- **`lib/i18n/routes.ts`** — `LOCALES`, `PREFIXED`, `HTML_LANG`, `OG_LOCALE`, `PAGE_PATH`,
  `localeFromPath`, `stripLocale`, `localizedPath`, `absoluteUrl`, `alternatesFor`,
  el diccionario `SEO` (título/descripción/keywords por idioma y por página) y `buildMetadata`.
- **`lib/i18n.tsx`** — `I18nProvider` + `useI18n()` → `{ locale, setLocale, t, dict, locked }`.
  `t('a.b.c', vars)` interpola `{n}` y **cae al español si falta la clave** (nunca muestra la clave cruda).
- **`lib/i18n/dictionaries.ts`** + namespaces **`studio.ts`**, **`converter.ts`**, **`plus.ts`**.
- **`components/LocalePicker.tsx`** — banderas **SVG dibujadas** (los emoji de bandera
  salen como letras en Windows). Navega con `router.push(localizedPath(...))`, no sólo cambia cookie.
- **`proxy.ts`** — ⚠️ Next 16 **deprecó `middleware.ts`**; el archivo ahora se llama `proxy.ts`
  y la función exportada `proxy`. Setea el header `x-clipedia-locale` y hace el redirect de `/es`.
- **`app/[locale]/layout.tsx`** + las cuatro páginas, **`app/sitemap.ts`** (16 URLs con
  alternates) y **`app/robots.ts`**.

### REGLA DE ORO — EL IDIOMA SALE DE LA URL, NO DE UN ESTADO
`I18nProvider` deriva el idioma de **`usePathname()` en cada render**. No lo inicializa
desde cookie, `localStorage` ni `navigator.language`.

**Por qué:** el layout raíz **no se re-monta** en una navegación cliente. Un provider
alimentado por cookie se quedaba con el idioma viejo (contenido en inglés, banderita
en español hasta recargar). Y un initializer que lee `window` produce **hydration
mismatch** porque el servidor no ve la cookie. Derivar de la URL resuelve los dos.

### SEO
Cada página emite `generateMetadata` con título, descripción y keywords **en su idioma**,
más `alternates.languages` (los cuatro `hreflang`) y `x-default` apuntando al español.
`<html lang>` sale del header que inyecta `proxy.ts`, así el SSR ya entrega `ja` en `/ja`.
**Sin esto Google veía una sola página en español**: la traducción client-side no se indexa.

### Qué se traduce y qué NO (frontera sagrada)
- ✅ Textos de interfaz: botones, títulos, paneles, menús, FAQ, metadata.
- ❌ **Enums de estado**: `'queued'`, `'converting'`, `'done'`, `'error'`, `'stopped'`.
  Son valores que el código compara, no texto de pantalla.
- ❌ **Los `id` de presets** (`'fade'`, `'wipeleft'`, `'karaoke-box'`, `'cinematic'`).
  Sólo se traduce su `label`. El motor y `XFADE_VALID` leen el id.
- ❌ **El contenido del usuario**: nombres de clips, textos de subtítulos, nombres de
  proyecto. En el Studio en japonés, un subtítulo en español **sigue en español**: es
  del usuario, no de la interfaz.
- ❌ **Los emisores FFmpeg**: `buildTextChainFF`, `animExprFF`, `specToFF`, `specToCss`,
  `chromaFilterFF`, `escDrawtext`, `animOffsets`, `subtitleEffectOffsets`, `generateShapeMask`.
  Una llamada `t()` dentro de un `drawtext=` corrompe el grafo de filtros.
  **Verificado por script** (`verificar-motor-intacto.mjs`): los nueve limpios, y el
  export chunked de un clip de 3.7 GB salió bien después de meter i18n en 4000 líneas.

## 5 · COMPONENTES NUEVOS O REESCRITOS

- **`components/SiteHeader.tsx`** — header global en el layout (los headers locales de
  cada página se jubilaron). NAV con los SVG propios, píldora de cuota con anillo,
  panel de perfil con **portal a `document.body`** y posición medida en JS,
  **bottom sheet en móvil**, `LocalePicker`, menú hamburguesa, subida de avatar.
- **`components/Gallery.tsx`** — masonry por columnas, búsqueda, chips de pack, orden,
  y filtro de orientación: **desplegable con etiqueta en móvil**, segmentado en desktop
  (nadie descubre un scroll lateral en un celular).
- **`components/ClipLightbox.tsx`** — visor a pantalla completa en móvil con cabecera
  fija (la ✕ nunca queda fuera), reproductor propio con seekbar de tres capas alineadas,
  prev/next, compartir, keywords y descargas. Exporta `Clip`, `PACK_TITLES`, `previewUrl`,
  `orientationOf`, `aspectOf`, `fmtDur`, `cdnUrl`.
- **`components/DownloadButton.tsx`** — server-driven contra `/api/download`.
- **`components/Converter.tsx`** + **`ConverterFaq.tsx`** — el conversor vive en
  **`/conversor`**, con cola por lotes y FAQ propio en cuatro idiomas.
- **`components/PlusPricing.tsx`** — pricing completo: lockup de marca, tres tarjetas,
  panel de ahorro destacado, matriz honesta, banda de privacidad con escudo, FAQ.
- **`components/HomeClient.tsx`** — el home es **Server Component** (conserva su
  `metadata` para SEO) y todo lo interactivo vive acá.

## 6 · REGLAS NUEVAS DE ORO (bugs cazados en esta era)

**LAYOUT VIEWPORT EN MÓVIL.** Cuando la página tiene desborde horizontal, el layout
viewport **se ensancha** y `inset-x-0`, `vw` y los `%` se miden contra un lienzo más
ancho que la pantalla. Un panel `fixed right-2 w-[352px]` se sale por la derecha.
Cura: medir `document.documentElement.clientWidth` + `visualViewport.height` en JS,
posicionar con **estilos inline** (le ganan a cualquier clase), portal a `body`, y
`overflow:hidden` temporal en `html`/`body` mientras el panel está abierto.

**`overflow-x: clip`, NUNCA `hidden`.** `hidden` convierte al elemento en contenedor de
scroll y **rompe `position: sticky`** (se caen el header y la barra de filtros). `clip`
recorta sin crear scrollport. Los halos decorativos con `-right-16` estiraban el
documento: van dentro de una capa `absolute inset-0 overflow-hidden` acotada al header.

**STICKY DENTRO DE `overflow-x-auto`.** Ese contenedor se vuelve scrollport **vertical
también**, así que `top-[57px]` empuja la cabecera 57px hacia adentro de la tarjeta y
tapa la primera fila. Va `top-0` con **fondo opaco** (un fondo al 95% deja ver la fila
de abajo y parece "montada").

**`pointerdown`, NO `touchstart`, PARA CERRAR MENÚS.** En móvil `touchstart` dispara
antes del `click`: cerraba el menú, React desmontaba el `<Link>` y la navegación nunca
ocurría. Un solo `pointerdown` (cubre mouse/touch/lápiz) y **refs excluidos para los
cuatro elementos interactivos**: panel, botón, panel de nav y botón de nav.

**REACT PISA EL `classList` IMPERATIVO.** Un `IntersectionObserver` que hace
`classList.add('is-in')` pierde la clase en cuanto React reescribe un `className`
dinámico → la tarjeta se desvanecía al hacer hover. Cura: **`setAttribute('data-in','')`**
(React no gestiona atributos que no están en el JSX) y usar la propiedad **`translate`**
en vez de `transform` para no pelear con los levantamientos de hover.

**LLAVES JSX vs EXPRESIONES JS EN i18n.** `{t(...)}` va **sólo en nodos de texto JSX**.
Dentro de un ternario, un atributo o una llamada va **`t(...)` pelado**. Un parche que
mete `{t(...)}` dentro de comillas rompe el parseo (`Expected '</', got 'ident'`).
Cada reemplazo tiene que declarar su contexto.

**SHADOWING DE `t`.** Los `.map((t) => ...)` de `propsTabs` y `TRANSITION_TYPES` tapaban
la función de traducción → `t is not a function`. Renombrar el parámetro (`tab`, `tr`).

**`metadata` SÓLO EN SERVER COMPONENTS.** `'use client'` + `export const metadata` es
error de Next. La página se parte: `page.tsx` servidor con metadata + componente cliente.

**CLONAR UNA RUTA = COPIA FIEL DEL ARCHIVO.** Clonar sólo el cuerpo del `export default`
pierde las constantes de módulo (`const FAQ = [...]`) → `FAQ is not defined`. Se copia
el archivo entero y se cambia **únicamente** el bloque `metadata` por `generateMetadata`.
Verificar que toda constante y función de nivel de módulo del origen esté en el clon.

**IMPORTS PARCIALES.** Si el archivo ya importa de un módulo, el parche no agrega los
símbolos nuevos → `PREFIXED is not defined`. Normalizar el import completo, no agregar
uno paralelo.

**COMA HUÉRFANA EN MERGES.** Un regex que consume la comilla de cierre de un valor pero
no la coma siguiente deja `badge: 'x'` sin coma y `subB: 'y',,` con dos. Los generadores
de diccionario tienen que re-emitir la coma.

**IDENTIFICADORES ASCII EN LOS SCRIPTS.** `const残留` (sin espacio, con caracteres no
ASCII) se parsea como un identificador único → `ReferenceError`. Nombres en ASCII.

**DETECTAR TEMPLATE LITERALS CON TOKENIZER.** El regex `` `[^`]*texto[^`]*` `` cruza de
un backtick de cierre al siguiente de apertura y captura JSX entero. Recorrer carácter
por carácter respetando escapes y saltando los `${…}` completos.

**LA INTERFAZ NO MIENTE, TAMPOCO EN LOS PRECIOS.** Si el número está en la UI, está en
la base. Si el ahorro se muestra, la cuenta cierra. Si el anual no conviene hasta el
mes 9, se dice.

## 7 · ESTADO ACTUAL (reemplaza la sección 8 del VISION viejo)

### ✅ Completado y probado
- **50 clips publicados** (5 packs × 10), servidos por CDN, con los cuatro tiers verificados.
- Galería con masonry, búsqueda, filtros y lightbox **funcionando en celular y desktop**.
- **Conversor por lotes** en `/conversor`, con FAQ propio.
- **Studio completo** con Subtitle Studio Plus, chroma universal, karaoke, export chunked
  de archivos de gigas, biblioteca de medios sobre R2 y AnimPicker con glifos vivos.
- **Cuotas Free/Plus debitando de verdad** en el servidor, con `FOR UPDATE`.
- **Pricing en tres tiers** con la matemática verificada y la matriz honesta.
- **Sitio completo en cuatro idiomas** con rutas por idioma, metadata traducida,
  `hreflang`, `x-default`, sitemap de 16 URLs y selector de bandera que navega.
- **Motor del editor intacto tras el i18n**: audit de los nueve emisores limpio +
  export real de 3.7 GB cortado, verificado.
- Header global con panel de perfil, cuota visible y subida de avatar.

### ⏳ En progreso
- **Pagos reales.** Es lo único que separa a Clipedia de facturar.

### ⚠️ Limitaciones conocidas (siguen vigentes las del VISION viejo)
- Export 4K lento y exigente de RAM; 1080p es el sweet spot del navegador.
- WebM imposible como formato de export (libvpx aborta); sí funciona como input con alpha.
- Zoom de texto v2 pendiente (refactor ASS): `drawtext` no anima `fontsize` por frame.
- Capas de video residentes en MEMFS en el export chunked; ventana de audio ≤10 min.
- Autoguardado por navegador; proyectos en la nube = Fase B.

## 8 · PRÓXIMAS TAREAS (en orden)

1. **SESIÓN DE PAGOS — la prioridad.**
   - **Paddle primero.** Los precios están en **USD**; Mercado Pago Argentina cobra en
     **pesos**, así que MP exige o precios en ARS o MP de otro país. Paddle cobra en USD
     tal cual está la página y es **merchant of record**: liquida el VAT de cada país,
     que con cuatro idiomas publicados es un problema real que te saca de encima.
     MP queda como segundo carril para LatAm.
   - **El webhook necesita URL pública con HTTPS.** `192.168.1.10:3000` es sólo para
     testear: usar **clipedia.net** (Vercel) o un túnel para pruebas. Sin esto el pago se
     cobra y el usuario nunca queda Plus.
   - Verificar en Supabase dónde lee el entitlement `usePlan` y escribir ahí.
   - Recién con el circuito probado: `BETA_PLUS_UNLOCK = false` y pegar las URLs de
     checkout en `CHECKOUT` de `PlusPricing.tsx`.
   - **Test end-to-end obligatorio**: compra real → webhook → Plus activo → export 4K
     y descarga 4K desbloqueadas → cancelar → vuelve a Free al fin del período.
2. **Clips verticales 9:16** para el catálogo (el formato que pide TikTok/Reels).
   Al subirlos, completar el campo `orientation`: la tarjeta se autocorrige con
   `videoWidth/videoHeight`, pero **el filtro lee la base**.
3. **Studio Fase B**: tabla `projects` + guardado en la nube del JSON de edición +
   flujo de re-vincular medios.
4. `Product` JSON-LD por idioma en `/plus` (el FAQ en español no viaja a las versiones
   traducidas a propósito, para no desajustar el idioma de los datos estructurados).
5. Pulidos del Studio que siguen en deuda (ver abajo).

## 9 · DEUDA VIGENTE CONSOLIDADA

- Zoom de texto v2 → refactor "texto como capa transparente" (ASS): habilitaría
  itálica, subrayado y zoom real de subtítulos.
- Pulido estético de waveform (simétrica pro con silencios marcados).
- Edición a dos paneles en paisaje (v2 del modo visión).
- Emojis sueltos del panel Propiedades → SVG.
- Persistencia de filmstrips y limpieza de proxies huérfanos v1.
- Studio: quedan textos técnicos y toasts largos sin traducir (el camino de plata
  —cabecera, home, galería, lightbox, descarga, pricing, conversor, auth— ya está completo).

---

**Manifestado actualizado:** un editor de video profesional que vive en una pestaña,
no le cuenta nada a nadie, y ahora le habla al mundo en cuatro idiomas. 💜