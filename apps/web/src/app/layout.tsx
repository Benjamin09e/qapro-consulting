import type { Metadata } from 'next';
import { getLocale, getMessages } from 'next-intl/server';
import { COMPANY } from '@qapro/shared';
import { Providers } from '@/components/Providers';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: `${COMPANY.name} | Conseil QA Logicielle & Audit Qualiopi V10`,
    template: `%s | ${COMPANY.shortName}`,
  },
  description:
    'Renfort en test et qualité logicielle pour entreprises IT, missions pour consultants QA/Test, et accompagnement Qualiopi V10 avec relevé gratuit sous 48 h.',
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [locale, messages] = await Promise.all([getLocale(), getMessages()]);

  return (
    <html lang={locale} suppressHydrationWarning>
      <body className="min-h-screen flex flex-col font-sans antialiased">
        <Providers locale={locale} messages={messages}>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
          >
            Aller au contenu principal
          </a>
          <Navbar locale={locale} />
          <main id="main-content" className="flex-1">
            {children}
          </main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
