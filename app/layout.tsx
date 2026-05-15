import type { Metadata } from 'next';
import { Cormorant_Garamond, DM_Sans } from 'next/font/google';
import { AuthProvider } from '@/lib/firebase/auth';
import Navbar from '@/components/shared/Navbar';
import Footer from '@/components/shared/Footer';
import '@/styles/globals.css';

const dmSans = DM_Sans({
  subsets: ['latin'], variable: '--font-dm-sans', display: 'swap',
});
const cormorant = Cormorant_Garamond({
  subsets: ['latin'], weight: ['400', '500', '600', '700'],
  variable: '--font-cormorant', display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default:  'Handmade Royale — Curated Handmade Marketplace',
    template: '%s | Handmade Royale',
  },
  description: 'Discover authentic makers, own something truly one-of-a-kind, and support the art of handmade.',
  keywords:    ['handmade', 'artisan', 'marketplace', 'crafts', 'independent makers'],
  openGraph: {
    type:        'website',
    siteName:    'Handmade Royale',
    title:       'Handmade Royale — Curated Handmade Marketplace',
    description: 'Discover authentic makers, own something truly one-of-a-kind.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${dmSans.variable} ${cormorant.variable}`}>
      <body>
        <AuthProvider>
          <Navbar />
          <main>{children}</main>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
