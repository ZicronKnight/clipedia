'use client';
import { useCallback, useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase';

/* ═══ POLÍTICA DE PLANES · única fuente de verdad ═══
   Beta privada: toda cuenta logueada es Plus. Al lanzar, poner false. */
export const BETA_PLUS_UNLOCK = false;

export const FREE_HD_DOWNLOADS_PER_DAY = 3;
export const FREE_HD_EXPORTS_PER_DAY = 1;
export const MAX_FREE_QUEUE = 3;

/** Resolución máxima sin cuenta. El 1080p requiere cuenta (aunque sea gratis). */
export const ANON_MAX_RESOLUTION = '720p';
export const PLUS_ONLY_RESOLUTIONS = ['4K'];
export const QUOTA_RESOLUTIONS = ['1080p'];
export const PLUS_AUDIO_FORMATS = ['wav', 'flac', 'm4a'];
export const PLUS_VIDEO_RESOLUTIONS = [1080, 2160];

export type PlanId = 'free' | 'plus';
export type QuotaKind = 'download' | 'export';
export type QuotaUse = { download: number; export: number };

export type GateReason = 'ok' | 'auth_required' | 'quota_exhausted' | 'plus_only';
export type Gate = { ok: boolean; reason: GateReason; message: string; left: number };

const EVT = 'clipedia:plan-changed';
const dayKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const storeKey = (uid: string) => `clipedia:quota:${uid}:${dayKey()}`;
const avatarKey = (uid: string) => `clipedia:avatar:${uid}`;

function readUse(uid: string): QuotaUse {
  try {
    const raw = localStorage.getItem(storeKey(uid));
    const p = raw ? JSON.parse(raw) : null;
    return { download: Math.max(0, Number(p?.download) || 0), export: Math.max(0, Number(p?.export) || 0) };
  } catch {
    return { download: 0, export: 0 };
  }
}
function writeUse(uid: string, u: QuotaUse) {
  try { localStorage.setItem(storeKey(uid), JSON.stringify(u)); } catch {}
  window.dispatchEvent(new CustomEvent(EVT));
}
export function msUntilReset() {
  const now = new Date();
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
  return next.getTime() - now.getTime();
}
export function fmtCountdown(ms: number) {
  const t = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  return h > 0 ? `${h}h ${String(m).padStart(2, '0')}m` : `${m}m`;
}
const LIVE_LIMITS: Record<QuotaKind, number> = {
  download: FREE_HD_DOWNLOADS_PER_DAY,
  export: FREE_HD_EXPORTS_PER_DAY,
};
export function limitFor(kind: QuotaKind) {
  return LIVE_LIMITS[kind];
}
export async function syncPlanLimits(supabase: any) {
  try {
    const { data, error } = await supabase.from('plan_limits').select('kind,quota');
    if (error || !Array.isArray(data)) return;
    let changed = false;
    for (const row of data) {
      const k = String(row?.kind);
      const q = Number(row?.quota);
      if ((k === 'download' || k === 'export') && Number.isFinite(q) && q >= 0 && LIVE_LIMITS[k as QuotaKind] !== q) {
        LIVE_LIMITS[k as QuotaKind] = q;
        changed = true;
      }
    }
    if (changed && typeof window !== 'undefined') window.dispatchEvent(new CustomEvent(EVT));
  } catch {}
}

export type PlanState = {
  ready: boolean;
  userId: string | null;
  email: string | null;
  name: string;
  avatar: string | null;
  plan: PlanId;
  beta: boolean;
  used: QuotaUse;
  serverBacked: boolean;
};

const EMPTY: PlanState = {
  ready: false, userId: null, email: null, name: 'Invitado',
  avatar: null, plan: 'free', beta: false, used: { download: 0, export: 0 }, serverBacked: false,
};

export function usePlan() {
  const [s, setS] = useState<PlanState>(EMPTY);

  const load = useCallback(async () => {
    const supabase = createClient();
    let user: any = null;
    try { user = (await supabase.auth.getUser()).data?.user ?? null; } catch {}
    if (!user) {
      setS({ ...EMPTY, ready: true, used: readUse('anon') });
      return;
    }
    const uid = String(user.id);
    await syncPlanLimits(supabase);
    let plan: PlanId = 'free';
    let beta = false;
    if (BETA_PLUS_UNLOCK) { plan = 'plus'; beta = true; }
    else {
      try {
        const { data: sub } = await supabase.from('subscriptions').select('plan,status').eq('user_id', uid).single();
        if (sub && sub.plan === 'plus' && sub.status === 'active') plan = 'plus';

      // Paddle · fuente de verdad actual. La lógica de estados (active/trialing/
      // past_due + current_period_end) vive en la función SQL billing_plan():
      // una sola verdad para el gate del editor y para el botón de checkout.
      if (plan !== 'plus') {
        const { data: bp } = await supabase.rpc('billing_plan');
        if (bp === 'plus') plan = 'plus';
      }

      // Freemius · tercera fuente. Independiente de Paddle: si cualquiera
      // de las dos dice Plus, la cuenta es Plus. Ninguna pisa a la otra.
      if (plan !== 'plus') {
        const { data: fp } = await supabase.rpc('freemius_plan');
        if (fp === 'plus') plan = 'plus';
      }
      } catch {}
    }

    // El servidor manda. Si la tabla aún no existe, caemos al contador local sin romper.
    let used = readUse(uid);
    let serverBacked = false;
    try {
      const { data: row, error } = await supabase
        .from('daily_usage').select('downloads,exports').eq('user_id', uid).eq('day', dayKey()).maybeSingle();
      if (!error && row) {
        used = { download: Number(row.downloads) || 0, export: Number(row.exports) || 0 };
        serverBacked = true;
        writeUse(uid, used);
      } else if (!error) {
        serverBacked = true;
      }
    } catch {}

    let avatar: string | null = null;
    try { avatar = localStorage.getItem(avatarKey(uid)); } catch {}
    const remoteAvatar = String(user.user_metadata?.avatar_url || '');
    if (remoteAvatar.startsWith('data:')) {
      void supabase.auth.updateUser({ data: { avatar_url: '' } }).then(() => supabase.auth.refreshSession()).catch(() => {});
    } else if (!avatar && remoteAvatar) {
      avatar = remoteAvatar;
    }
    const meta = user.user_metadata || {};
    const name = String(meta.full_name || meta.name || user.email?.split('@')[0] || 'Creador');
    setS({ ready: true, userId: uid, email: user.email ?? null, name, avatar, plan, beta, used, serverBacked });
  }, []);

  useEffect(() => {
    void load();
    const supabase = createClient();
    const { data: l } = supabase.auth.onAuthStateChange(() => { void load(); });
    const sync = () => setS((p) => ({ ...p, used: readUse(p.userId || 'anon') }));
    window.addEventListener(EVT, sync);
    window.addEventListener('storage', sync);
    const tick = window.setInterval(sync, 60_000);
    return () => {
      l.subscription.unsubscribe();
      window.removeEventListener(EVT, sync);
      window.removeEventListener('storage', sync);
      window.clearInterval(tick);
    };
  }, [load]);

  const remaining = useCallback((kind: QuotaKind) => {
    if (s.plan === 'plus') return Infinity;
    return Math.max(0, limitFor(kind) - s.used[kind]);
  }, [s.plan, s.used]);

  const canUse = useCallback((kind: QuotaKind) => remaining(kind) > 0, [remaining]);

  /** Decisión de exportación: una sola función para el botón, el modal y el render. */
  const gateExport = useCallback((resolution: string): Gate => {
    if (PLUS_ONLY_RESOLUTIONS.includes(resolution)) {
      return s.plan === 'plus'
        ? { ok: true, reason: 'ok', message: '', left: Infinity }
        : { ok: false, reason: 'plus_only', message: `${resolution} es exclusivo de Clipedia Plus.`, left: 0 };
    }
    if (!QUOTA_RESOLUTIONS.includes(resolution)) {
      return { ok: true, reason: 'ok', message: '', left: Infinity };
    }
    if (s.plan === 'plus') return { ok: true, reason: 'ok', message: '', left: Infinity };
    if (!s.userId) {
      return { ok: false, reason: 'auth_required', message: 'Creá una cuenta gratis para exportar en 1080p: 1 por día, sin tarjeta.', left: 0 };
    }
    const left = Math.max(0, FREE_HD_EXPORTS_PER_DAY - s.used.export);
    return left > 0
      ? { ok: true, reason: 'ok', message: '', left }
      : { ok: false, reason: 'quota_exhausted', message: 'Usaste tu export 1080p de hoy. Podés exportar en 720p ahora, volver mañana o pasar a Plus.', left: 0 };
  }, [s.plan, s.userId, s.used.export]);

  /** Consume cuota. El servidor es la autoridad; el local es respaldo offline. */
  const consume = useCallback(async (kind: QuotaKind, n = 1): Promise<boolean> => {
    if (s.plan === 'plus') return true;
    const uid = s.userId || 'anon';
    if (s.userId && s.serverBacked) {
      try {
        const { data, error } = await createClient().rpc('consume_quota', { p_kind: kind, p_amount: n });
        if (!error && data) {
          const d = data as any;
          if (d.allowed) {
            writeUse(uid, { ...readUse(uid), [kind]: Number(d.used) || readUse(uid)[kind] + n });
            return true;
          }
          return false;
        }
      } catch {}
    }
    const cur = readUse(uid);
    if (cur[kind] + n > limitFor(kind)) return false;
    writeUse(uid, { ...cur, [kind]: cur[kind] + n });
    return true;
  }, [s.userId, s.plan, s.serverBacked]);

  const resetQuota = useCallback(() => {
    writeUse(s.userId || 'anon', { download: 0, export: 0 });
  }, [s.userId]);

  const saveAvatar = useCallback(async (dataUrl: string | null) => {
    const uid = s.userId;
    if (!uid) return false;
    try {
      if (dataUrl) localStorage.setItem(avatarKey(uid), dataUrl);
      else localStorage.removeItem(avatarKey(uid));
    } catch {}
    setS((p) => ({ ...p, avatar: dataUrl }));
    const supabase = createClient();
    let publicUrl = '';
    if (dataUrl) {
      try {
        const blob = await (await fetch(dataUrl)).blob();
        const path = uid + '/avatar.jpg';
        const up = await supabase.storage.from('avatars').upload(path, blob, { upsert: true, contentType: 'image/jpeg', cacheControl: '3600' });
        if (!up.error) publicUrl = supabase.storage.from('avatars').getPublicUrl(path).data.publicUrl;
      } catch {}
    }
    try { await supabase.auth.updateUser({ data: { avatar_url: publicUrl } }); } catch {}
    window.dispatchEvent(new CustomEvent(EVT));
    return true;
  }, [s.userId]);

  const signOut = useCallback(async () => {
    try { await createClient().auth.signOut(); } catch {}
    setS({ ...EMPTY, ready: true, used: readUse('anon') });
    window.dispatchEvent(new CustomEvent(EVT));
  }, []);

  return { ...s, isPlus: s.plan === 'plus', remaining, canUse, consume, gateExport, resetQuota, saveAvatar, signOut, refresh: load };
}

export function shrinkAvatar(file: File, size = 256): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const im = new Image();
    im.onload = () => {
      const cv = document.createElement('canvas');
      cv.width = size; cv.height = size;
      const c = cv.getContext('2d');
      if (!c) { URL.revokeObjectURL(url); reject(new Error('sin canvas')); return; }
      const s = Math.min(im.naturalWidth, im.naturalHeight);
      c.drawImage(im, (im.naturalWidth - s) / 2, (im.naturalHeight - s) / 2, s, s, 0, 0, size, size);
      URL.revokeObjectURL(url);
      resolve(cv.toDataURL('image/jpeg', 0.86));
    };
    im.onerror = () => { URL.revokeObjectURL(url); reject(new Error('no se pudo leer la imagen')); };
    im.src = url;
  });
}