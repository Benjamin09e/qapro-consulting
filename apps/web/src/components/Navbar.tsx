'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTheme } from 'next-themes';
import { useTranslations } from 'next-intl';
import { LayoutDashboard, Menu, Moon, Sun, UserCog, X } from 'lucide-react';

const NAV_ITEMS = [
  { href: '/', key: 'home' },
  { href: '/entreprises', key: 'companies' },
  { href: '/emplois', key: 'jobs' },
  { href: '/qualiopi', key: 'qualiopi' },
  { href: '/contact', key: 'contact' },
] as const;

export function Navbar({ locale = 'fr' }: { locale?: string }) {
  const t = useTranslations('nav');
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();
  const [open, setOpen] = React.useState(false);
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => setMounted(true), []);

  const toggleLocale = () => {
    const next = locale === 'fr' ? 'en' : 'fr';
    document.cookie = `locale=${next}; path=/; max-age=31536000; SameSite=Lax`;
    window.location.reload();
  };

  if (pathname.startsWith('/admin')) {
    return (
      <header className="sticky top-0 z-50 border-b border-border/60 bg-background/75 backdrop-blur-xl supports-[backdrop-filter]:bg-background/65">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <Link href="/" className="group flex items-center gap-2.5 font-bold tracking-tight">
            <div className="relative overflow-hidden rounded-xl ring-1 ring-border/80 transition-transform duration-200 group-hover:scale-105">
              <Image
                src="/logo.jpeg"
                alt="QA Pro Consulting"
                width={36}
                height={36}
                className="h-9 w-9 object-cover"
                priority
              />
            </div>
            <span className="text-base font-extrabold tracking-tight sm:text-lg">
              QA Pro <span className="text-primary">Consulting</span>
            </span>
          </Link>

          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent('admin:tab', { detail: 'account' }))}
            className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-card/80 px-3.5 py-1.5 text-xs font-semibold text-foreground shadow-sm transition-all hover:border-primary/40 hover:bg-muted"
          >
            <UserCog className="h-4 w-4 text-primary" />
            <span>{locale === 'en' ? 'Account' : 'Compte'}</span>
          </button>
        </div>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/75 backdrop-blur-xl supports-[backdrop-filter]:bg-background/65">
      <nav
        aria-label={t('ariaMain')}
        className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8"
      >
        <Link href="/" className="group flex items-center gap-2.5 font-bold tracking-tight">
          <div className="relative overflow-hidden rounded-xl ring-1 ring-border/80 transition-transform duration-200 group-hover:scale-105">
            <Image
              src="/logo.jpeg"
              alt="QA Pro Consulting"
              width={36}
              height={36}
              className="h-9 w-9 object-cover"
              priority
            />
          </div>
          <span className="text-base font-extrabold tracking-tight sm:text-lg">
            QA Pro <span className="text-primary">Consulting</span>
          </span>
        </Link>

        <div className="hidden items-center gap-1 rounded-full border border-border/60 bg-muted/50 p-1 md:flex">
          {NAV_ITEMS.map((item) => {
            const active =
              pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-all ${
                  active
                    ? 'bg-background text-primary shadow-sm ring-1 ring-border/60'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {t(item.key)}
              </Link>
            );
          })}
        </div>

        <div className="hidden items-center gap-2 md:flex">
          <button
            type="button"
            onClick={toggleLocale}
            className="rounded-xl border border-border/80 bg-background/80 px-2.5 py-2 text-xs font-semibold uppercase text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            aria-label={t('ariaLanguage')}
          >
            {locale}
          </button>
          <button
            type="button"
            onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
            className="rounded-xl border border-border/80 bg-background/80 p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            aria-label={t('ariaTheme')}
          >
            {mounted && resolvedTheme === 'dark' ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground shadow-sm shadow-primary/20 transition-all hover:brightness-110 active:scale-[0.98]"
          >
            <LayoutDashboard className="h-3.5 w-3.5" />
            {t('admin')}
          </Link>
        </div>

        <button
          type="button"
          className="rounded-xl border border-border/80 bg-background/80 p-2 md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label={t('ariaMenu')}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {open && (
        <div className="border-t border-border/60 bg-background/95 px-4 py-4 backdrop-blur-xl md:hidden">
          <div className="flex flex-col gap-1.5">
            {NAV_ITEMS.map((item) => {
              const active =
                pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-primary/10 text-primary'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  }`}
                >
                  {t(item.key)}
                </Link>
              );
            })}
            <div className="mt-3 flex items-center gap-2 border-t border-border/60 pt-3">
              <button
                type="button"
                onClick={toggleLocale}
                className="rounded-xl border border-border/80 px-3 py-2 text-xs font-semibold uppercase"
              >
                {locale}
              </button>
              <button
                type="button"
                onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
                className="rounded-xl border border-border/80 p-2"
                aria-label={t('ariaTheme')}
              >
                {mounted && resolvedTheme === 'dark' ? (
                  <Sun className="h-4 w-4" />
                ) : (
                  <Moon className="h-4 w-4" />
                )}
              </button>
              <Link
                href="/admin"
                onClick={() => setOpen(false)}
                className="ml-auto inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground"
              >
                <LayoutDashboard className="h-3.5 w-3.5" />
                {t('admin')}
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
