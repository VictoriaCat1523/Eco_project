import './globals.css';
import type { Metadata, Viewport } from 'next';
import { Manrope } from 'next/font/google';
import { ThemeProvider } from 'next-themes';
import { Toaster } from '@/components/ui/toaster';
import { ProfileProvider } from '@/components/TrioProfileProvider';
import { SiteHeader } from '@/components/SiteHeader';
import { OllamaChat } from '@/components/OllamaChat';
import { SiteFooter } from '@/components/SiteFooter';
import { siteUrl } from '@/lib/site';

const manrope = Manrope({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-manrope',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Trio — Сокращай. Используй. Перерабатывай.',
    template: '%s | Trio',
  },
  description:
    'Trio — Помощник по экологии: определяйте отходы по описанию, сокращайте лишние покупки, дарите вещам вторую жизнь и играйте в эко-игры.',
  keywords: ['экология', 'переработка', 'сортировка отходов', 'zero waste', 'Trio'],
  openGraph: {
    type: 'website',
    locale: 'ru_RU',
    siteName: 'Trio',
    title: 'Trio — Сокращай. Используй. Перерабатывай.',
    description: 'Помощник по экологии: сортировка по описанию, эко-аудит, DIY-идеи и игры.',
  },
  twitter: {
    card: 'summary_large_image',
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#E8F5E9' },
    { media: '(prefers-color-scheme: dark)', color: '#10160f' },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <body className={`${manrope.variable} font-sans antialiased`}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <ProfileProvider>
            <div className="flex min-h-screen flex-col">
              <SiteHeader />
              <main className="flex-1">{children}</main>
              <SiteFooter />
            </div>
            <OllamaChat />
            <Toaster />
          </ProfileProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
