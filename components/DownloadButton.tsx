'use client';
import { useState } from 'react';
import { createClient } from '@/lib/supabase';
import { useI18n } from '@/lib/i18n';
import { FREE_HD_DOWNLOADS_PER_DAY } from '@/lib/plan';

type Props = {
  clipId: string;
  clipTitle: string;
  freePath?: string | null;
  hdPath?: string | null;
  uhdPath?: string | null;
};

const cx = (...p: (string | false | null | undefined)[]) => p.filter(Boolean).join(' ');

export default function DownloadButton({ clipId, clipTitle }: Props) {
  const supabase = createClient();
  const { t } = useI18n();
  const [working, setWorking] = useState<'720p' | '1080p' | '4k' | null>(null);
  const [msg, setMsg] = useState('');
  const MAX = FREE_HD_DOWNLOADS_PER_DAY;

  function resFromPath(p?: string | null): string {
    if (!p) return '';
    const s = String(p).toLowerCase();
    if (/-4k[.-]|-2160p[.-]/.test(s)) return '4K';
    const m = s.match(/-(\d{3,4})p[.-]/);
    return m ? m[1] + 'p' : '';
  }

  async function handle(quality: '720p' | '1080p' | '4k') {
    setWorking(quality);
    setMsg('');
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      window.dispatchEvent(new Event('clipedia:login'));
      setMsg(t('download.needAccount', { n: MAX }));
      setWorking(null);
      return;
    }
    try {
      const res = await fetch('/api/download', {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${session.access_token}` },
        body: JSON.stringify({ clipId, quality }),
      });
      const body = await res.json();
      if (!res.ok || !body.url) {
        const code = String(body?.error || '');
        const map: Record<string, string> = {
          auth: t('download.needAccount', { n: MAX }),
          plus: t('download.plusOnly'),
          quota: t('download.quotaSpent'),
          missing: t('download.noAsset'),
          'not-found': t('download.noAsset'),
          'bad-quality': t('download.noAsset'),
        };
        setMsg(map[code] || t('gallery.supabaseError') + ' ' + (code || 'server'));
        setWorking(null);
        return;
      }
      const a = document.createElement('a');
      a.href = body.url;
      a.download = `${clipTitle}-${quality}.mp4`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setMsg(t('download.started'));
    } catch {
      setMsg(t('download.openedTab'));
    }
    setWorking(null);
  }

  const freeRes = resFromPath(arguments[0]?.freePath) || '720p';

  return (
    <div className="space-y-2">
      <button
        onClick={() => handle('720p')}
        disabled={working !== null}
        className="w-full rounded-lg bg-gradient-to-r from-cyan-500 to-violet-500 py-2 text-[13px] font-black text-[#04101f] transition hover:brightness-110 active:scale-[0.99] disabled:opacity-50"
      >
        {working === '720p' ? t('download.preparing') : t('download.free', { res: freeRes })}
      </button>
      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={() => handle('1080p')}
          disabled={working !== null}
          title={t('download.tipHd')}
          className="rounded-lg border border-cyan-400/40 bg-cyan-500/10 py-1.5 text-[11px] font-black text-cyan-200 transition hover:bg-cyan-500/20 disabled:opacity-50"
        >
          {working === '1080p' ? '…' : t('download.hd')}
        </button>
        <button
          onClick={() => handle('4k')}
          disabled={working !== null}
          title={t('download.tipUhd')}
          className="rounded-lg border border-violet-400/40 bg-violet-500/10 py-1.5 text-[11px] font-black text-violet-200 transition hover:bg-violet-500/20 disabled:opacity-50"
        >
          {working === '4k' ? '…' : t('download.uhd')}
        </button>
      </div>
      <p className="text-center text-[10px] leading-relaxed text-slate-500">
        {t('download.policy', { n: MAX })}
      </p>
      {msg && (
        <p className={cx('text-center text-[11px] font-semibold', msg.startsWith('✓') ? 'text-emerald-300' : 'text-amber-300')}>
          {msg}
        </p>
      )}
    </div>
  );
}