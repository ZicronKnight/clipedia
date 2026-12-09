// cuenta-freemius-cancel.mjs — /account muestra "se cancela el…" y Mantener también con Freemius
import fs from 'node:fs';

const P = 'components/BillingContent.tsx';
if (!fs.existsSync(P)) { console.error('❌ No existe ' + P); process.exit(1); }
let s = fs.readFileSync(P, 'utf8');
if (s.includes('canceledActive')) { console.log('ℹ️ Ya estaba aplicado.'); process.exit(0); }

const bal = (x, a, b) => (x.match(new RegExp('\\' + a, 'g')) || []).length - (x.match(new RegExp('\\' + b, 'g')) || []).length;
const b0 = bal(s, '{', '}'), p0 = bal(s, '(', ')');
fs.writeFileSync(P + '.bak-fscancel', s);
const hechos = [];

const paso = (ancla, nuevo, nombre) => {
  if (!s.includes(ancla)) { console.error('❌ Ancla no encontrada: ' + nombre + '. NO se escribió nada.'); process.exit(1); }
  s = s.split(ancla).join(nuevo);
  hechos.push(nombre);
};

/* 1 · Tipo de FS_TEXT acepta la nota nueva */
paso(
  'working: string; portalError: string; expired: string; renewal: string; license: string;',
  'working: string; portalError: string; expired: string; renewal: string; license: string; maintainNote: string;',
  'tipo FS_TEXT'
);

/* 2 · Notas por idioma */
paso("manageBtn: 'Abrir portal de facturación', working: 'Abriendo…',",
     "manageBtn: 'Abrir portal de facturación', working: 'Abriendo…', maintainNote: 'La reactivación de la renovación se hace desde el portal de Freemius.',", 'nota es');
paso("manageBtn: 'Open billing portal', working: 'Opening…',",
     "manageBtn: 'Open billing portal', working: 'Opening…', maintainNote: 'Reactivation is done from the Freemius portal.',", 'nota en');
paso("manageBtn: 'Abrir portal de faturamento', working: 'Abrindo…',",
     "manageBtn: 'Abrir portal de faturamento', working: 'Abrindo…', maintainNote: 'A reativação é feita no portal da Freemius.',", 'nota pt');
paso("manageBtn: '請求ポータルを開く', working: '開いています…',",
     "manageBtn: '請求ポータルを開く', working: '開いています…', maintainNote: '再有効化はFreemiusポータルから行います。',", 'nota ja');

/* 3 · Sincronizar con Freemius al abrir la cuenta */
paso(
  'useEffect(() => { void load(); }, [load]);',
  `useEffect(() => { void load(); }, [load]);

  // Al abrir /account preguntamos a Freemius el estado real de la licencia:
  // cubre el caso en que un webhook (p. ej. license.cancelled) no llegó.
  useEffect(() => {
    let dead = false;
    (async () => {
      try {
        const supabase = createClient();
        const { data } = await supabase.auth.getSession();
        const token = data.session?.access_token;
        if (!token) return;
        const r = await fetch('/api/billing/fs-sync', { method: 'POST', headers: { Authorization: 'Bearer ' + token } });
        if (r.ok && !dead) await load();
      } catch {
        /* sin sync la página sigue mostrando lo que hay en la base */
      }
    })();
    return () => { dead = true; };
  }, [load]);`,
  'sync al abrir'
);

/* 4 · Estado "cancelada pero con acceso vigente" */
paso(
  "const status = ent.is_canceled ? 'canceled' : expired ? 'expired' : 'active';",
  `const canceledActive = ent.is_canceled && !expired;
    const status = canceledActive ? 'active' : ent.is_canceled ? 'canceled' : expired ? 'expired' : 'active';`,
  'canceledActive'
);
paso(
  "const hue = STATUS_HUE[status] || '#94a3b8';",
  "const hue = canceledActive ? '#fbbf24' : STATUS_HUE[status] || '#94a3b8';",
  'badge ámbar'
);

/* 5 · La fila de renovación avisa la cancelación programada */
paso(
  '<Row label={fsText.renewal} value={fmt(ent.expiration)} />',
  `<Row label={fsText.renewal} value={canceledActive ? <span className="text-amber-300">{t('account.scheduled', { date: fmt(ent.expiration) })}</span> : fmt(ent.expiration)} />`,
  'fila se cancela el…'
);

/* 6 · Botón Mantener (reactiva desde el portal de Freemius) */
paso(
  '<p className="mt-3 text-[11px] text-slate-500">{fsText.provider} · merchant of record</p>',
  `{canceledActive && (
          <>
            <button type="button" onClick={() => void openPortal()} disabled={busy !== null}
              className="mt-3 block text-[11px] font-medium text-cyan-300 underline-offset-4 hover:underline disabled:opacity-50">
              {busy === 'portal' ? fsText.working : t('account.maintain_btn')}
            </button>
            <p className="mt-1 text-[10px] text-slate-500">{fsText.maintainNote}</p>
          </>
        )}
        <p className="mt-3 text-[11px] text-slate-500">{fsText.provider} · merchant of record</p>`,
  'botón Mantener'
);

/* Verificación */
const problems = [];
if (bal(s, '{', '}') !== b0) problems.push('llaves desbalanceadas');
if (bal(s, '(', ')') !== p0) problems.push('paréntesis desbalanceados');
for (const k of ['canceledActive', 'fs-sync', 'maintainNote', "t('account.maintain_btn')"]) {
  if (!s.includes(k)) problems.push('falta ' + k);
}
if (problems.length) {
  console.error('❌ NO se escribió nada:'); problems.forEach((p) => console.error('   · ' + p));
  process.exit(1);
}
fs.writeFileSync(P, s);
console.log('✅ BillingContent actualizado:');
hechos.forEach((h) => console.log('   · ' + h));
console.log('\n   Cancelada con acceso vigente = badge ámbar + "se cancela el …" + Mantener.');
console.log('   Mantener abre el portal de Freemius, que es donde se reactiva la renovación.');
console.log('📦 Backup:', P + '.bak-fscancel');
console.log('\n▶️  npm run build');