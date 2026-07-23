import type { Metadata } from 'next';
import { Space_Grotesk, Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { I18nProvider } from '@/lib/i18n';
import { AuthProvider } from '@/lib/auth';
import { SiteChrome } from '@/components/SiteChrome';

const displayFont = Space_Grotesk({ subsets: ['latin'], variable: '--font-display', weight: ['500', '600', '700'] });
const bodyFont = Inter({ subsets: ['latin'], variable: '--font-body' });
const monoFont = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono', weight: ['400', '500', '600'] });

export const metadata: Metadata = {
  title: {
    default: 'DAForGames — Discover, Download, Play',
    template: '%s | DAForGames',
  },
  description: 'DAForGames is a modern game publishing platform for discovering indie gems and studio hits — browse, download, wishlist, and review your next favorite game.',
  keywords: ['games', 'indie games', 'download games', 'game store', 'DAForGames'],
  openGraph: {
    title: 'DAForGames — Discover, Download, Play',
    description: 'Your next game is already loading.',
    type: 'website',
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${displayFont.variable} ${bodyFont.variable} ${monoFont.variable}`}>
      <body className="min-h-screen flex flex-col antialiased">
        <I18nProvider>
          <AuthProvider>
            <SiteChrome>{children}</SiteChrome>
          </AuthProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
