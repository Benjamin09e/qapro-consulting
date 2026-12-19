'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTheme } from 'next-themes';
import { useTranslations } from 'next-intl';
import { Menu, Moon, Sun, X } from 'lucide-react';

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

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/85 backdrop-blur-md">
      <nav
        aria-label={t('ariaMain')}
        className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8"
      >
        <Link href="/" className="flex items-center gap-2 font-bold tracking-tight">
          <Image
            src="/logo.jpeg"
            alt="QA Pro Consulting"
            width={36}
            height={36}
            className="h-9 w-9 rounded-xl object-cover"
            priority
          />
          <span className="text-base sm:text-lg">QA Pro Consulting</span>
        </Link>

        <div className="hidden items-center gap-6 md:flex">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`text-sm font-medium transition-colors hover:text-primary ${
                  active ? 'text-primary' : 'text-muted-foreground'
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
            className="rounded-lg border border-border px-2.5 py-1.5 text-xs font-semibold uppercase hover:bg-muted"
            aria-label={t('ariaLanguage')}
          >
            {locale}
          </button>
          <button
            type="button"
            onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
            className="rounded-lg border border-border p-2 hover:bg-muted"
            aria-label={t('ariaTheme')}
          >
            {mounted && resolvedTheme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <Link
            href="/admin"
            className="rounded-lg bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground hover:opacity-90"
          >
            {t('admin')}
          </Link>
        </div>

        <button
          type="button"
          className="rounded-lg border border-border p-2 md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label={t('ariaMenu')}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {open && (
        <div className="border-t border-border bg-background px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-muted"
              >
                {t(item.key)}
              </Link>
            ))}
            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={toggleLocale}
                className="rounded-lg border border-border px-3 py-1.5 text-xs font-semibold uppercase"
              >
                {locale}
              </button>
              <button
                type="button"
                onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
                className="rounded-lg border border-border p-2"
                aria-label={t('ariaTheme')}
              >
                {mounted && resolvedTheme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
              <Link
                href="/admin"
                onClick={() => setOpen(false)}
                className="ml-auto rounded-lg bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground"
              >
                {t('admin')}
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
