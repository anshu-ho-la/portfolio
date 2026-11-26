import type { Metadata } from 'next';
import '@fontsource-variable/hanken-grotesk';
import '@fontsource-variable/hanken-grotesk/wght-italic.css';
import '@fontsource-variable/jetbrains-mono';
import './globals.css';
import { SITE } from '@/lib/data';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
const description =
  'Portfolio of Anshu Bhandari — Computer Engineering student building cross-platform tools, multiplayer web games, and privacy-focused social software.';

export const metadata: Metadata = {
  ...(siteUrl ? { metadataBase: new URL(siteUrl) } : {}),
  icons: { icon: '/favicon.svg' },
  title: {
    default: `${SITE.name} — Software Portfolio`,
    template: `%s — ${SITE.name}`,
  },
  description,
  openGraph: {
    title: `${SITE.name} — Software Portfolio`,
    description,
    siteName: SITE.name,
    type: 'website',
    locale: 'en_US',
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="bg-background font-body text-on-surface antialiased selection:bg-primary-container selection:text-on-primary min-h-screen relative overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
