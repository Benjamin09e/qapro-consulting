import type { Metadata } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import { getLocale, getMessages, getTranslations } from 'next-intl/server';
import { COMPANY } from '@qapro/shared';
import { Providers } from '@/components/Providers';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { ConditionalFooter } from '@/components/ConditionalFooter';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('meta');
  return {
    title: {
      default: t('defaultTitle'),
      template: `%s | ${COMPANY.shortName}`,
    },
    description: t('defaultDescription'),
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [locale, messages, tCommon] = await Promise.all([
    getLocale(),
    getMessages(),
    getTranslations('common'),
  ]);

  return (
    <html lang={locale} className={plusJakarta.variable} suppressHydrationWarning>
      <body
        suppressHydrationWarning
        className="min-h-screen flex flex-col font-sans antialiased selection:bg-primary/20 selection:text-primary"
      >
        <Providers locale={locale} messages={messages}>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
          >
            {tCommon('skipToContent')}
          </a>
          <Navbar locale={locale} />
          <main id="main-content" className="flex-1">
            {children}
          </main>
          <ConditionalFooter>
            <Footer />
          </ConditionalFooter>
        </Providers>
      </body>
    </html>
  );
}
