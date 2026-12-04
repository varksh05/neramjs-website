import { Inter } from 'next/font/google';
import type { Metadata } from 'next';
import { Provider } from '@/components/provider';
import { Analytics } from '@/components/analytics';
import { appName, ogImageVersion, siteUrl } from '@/lib/shared';
import './global.css';

const inter = Inter({
  subsets: ['latin'],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${appName}: dates, time zones and recurring events for JavaScript`,
    template: `%s | ${appName}`,
  },
  description:
    'A date library for JavaScript and TypeScript with real time zones, every language, and recurring events. Same API as Day.js.',
  openGraph: {
    siteName: appName,
    type: 'website',
    images: { url: `/og/home.png?v=${ogImageVersion}`, width: 1200, height: 630, alt: `${appName}: dates, time zones and recurring events for JavaScript` },
  },
  // A large image card on X; LinkedIn, Slack, WhatsApp and others read the Open Graph image.
  twitter: {
    card: 'summary_large_image',
  },
};

export default function Layout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={inter.className} suppressHydrationWarning>
      <body className="flex flex-col min-h-screen">
        <Provider>{children}</Provider>
        <Analytics />
      </body>
    </html>
  );
}
