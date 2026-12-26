'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLang } from '@/lib/i18n';
import { IS_TECHNICAL } from '@/lib/variant';

const items = [
  { href: '/', key: 'overview', d: 'M4 13h6V4H4v9Zm10 7h6v-9h-6v9ZM4 20h6v-5H4v5Zm10-11h6V4h-6v5Z' },
  { href: '/sales/', key: 'sales', d: 'M4 19h16v2H2V3h2v16Zm3-3V9h3v7H7Zm5 0V5h3v11h-3Zm5 0v-4h3v4h-3Z' },
  { href: '/customers/', key: 'customers', d: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm0 2c-4 0-8 2-8 5v1h16v-1c0-3-4-5-8-5Z' },
  { href: '/products/', key: 'products', d: 'M12 2 3 7v10l9 5 9-5V7l-9-5Zm0 2.3 6.5 3.6L12 11.5 5.5 7.9 12 4.3Z' },
] as const;

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="currentColor" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

export default function Shell({ children }: { children: React.ReactNode }) {
  const { t, lang, setLang } = useLang();
  const path = usePathname() || '/';
  const active = (href: string) => (href === '/' ? path === '/' : path.startsWith(href.replace(/\/$/, '')));

  return (
    <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-[1240px] flex-col md:flex-row">
      {/* desktop sidebar */}
      <aside className="hidden md:flex md:w-[236px] md:flex-col md:gap-6 md:p-5">
        <div className="glass sticky top-5 flex flex-col gap-6 p-5">
          <div className="flex items-center gap-3">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-emerald/15 ring-1 ring-emerald/30">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald" />
            </div>
            <div className="leading-tight">
              <div className="text-[15px] font-semibold tracking-tight">{t('app')}</div>
              <div className="text-[11px] text-white/45">{IS_TECHNICAL ? t('tagline') : t('taglineClient')}</div>
            </div>
          </div>
          <nav className="flex flex-col gap-1">
            {items.map((it) => (
              <Link key={it.href} href={it.href}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] transition-colors duration-150 ${
                  active(it.href) ? 'bg-emerald/15 text-emerald ring-1 ring-emerald/25' : 'text-white/65 hover:bg-white/5 hover:text-white'
                }`}>
                <Icon d={it.d} />
                {t(it.key)}
              </Link>
            ))}
          </nav>
          <div className="hairline" />
          {!IS_TECHNICAL && (
            <div className="px-1 text-[11px] leading-relaxed text-white/40">{t('credit')}</div>
          )}
          <button
            onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
            className="glass-soft flex items-center justify-between px-3 py-2 text-[12px] text-white/70 transition-colors hover:text-white">
            <span>{lang === 'en' ? 'العربية' : 'English'}</span>
            <span className="text-[10px] uppercase tracking-widest text-white/40">{lang === 'en' ? 'AR' : 'EN'}</span>
          </button>
        </div>
      </aside>

      {/* mobile top bar */}
      <header className="flex items-center justify-between px-4 pb-1 pt-4 md:hidden">
        <div className="flex items-center gap-2.5">
          <div className="grid h-8 w-8 place-items-center rounded-lg bg-emerald/15 ring-1 ring-emerald/30">
            <span className="h-2 w-2 rounded-full bg-emerald" />
          </div>
          <div className="leading-tight">
            <div className="text-[14px] font-semibold">{t('app')}</div>
            <div className="text-[10px] text-white/45">{IS_TECHNICAL ? t('tagline') : t('taglineClient')}</div>
          </div>
        </div>
        <button onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
          className="glass-soft px-2.5 py-1.5 text-[11px] text-white/70">
          {lang === 'en' ? 'ع' : 'EN'}
        </button>
      </header>

      <main className="w-full flex-1 px-4 pb-[calc(9.5rem+env(safe-area-inset-bottom))] pt-4 md:px-2 md:pb-10 md:pt-5">
        {children}
        {!IS_TECHNICAL && (
          <p className="mt-6 text-center text-[11px] text-white/30 md:hidden">{t('credit')}</p>
        )}
      </main>

      {/* mobile bottom bar */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 h-28 bg-gradient-to-t from-ink via-ink/85 to-transparent md:hidden" />
      <nav className="fixed inset-x-0 bottom-0 z-30 px-3 pb-[max(10px,env(safe-area-inset-bottom))] md:hidden">
        <div className="glass flex items-center justify-around px-1 py-2">
          {items.map((it) => (
            <Link key={it.href} href={it.href}
              className={`flex flex-1 flex-col items-center gap-1 rounded-xl py-1.5 text-[10px] transition-colors ${
                active(it.href) ? 'text-emerald' : 'text-white/55'
              }`}>
              <Icon d={it.d} />
              {t(it.key)}
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}
