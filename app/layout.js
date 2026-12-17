import './globals.css';
import Script from 'next/script';
import { Inter, Merriweather } from 'next/font/google';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const merriweather = Merriweather({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-merriweather',
  display: 'swap',
});

export const metadata = {
  metadataBase: new URL('https://infopesantren.online'),
  title: {
    default: 'InfoPesantren.online — Portal Informasi Pesantren Indonesia',
    template: '%s — InfoPesantren.online',
  },
  description:
    'Portal Berita dan Informasi Pesantren Indonesia. Sajian lengkap berita terkini, khazanah Islam, profil ulama, agenda, dan program pesantren.',
  icons: {
    icon: '/favicon.png',
    shortcut: '/favicon.png',
    apple: '/favicon.png',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="id" className={inter.variable + ' ' + merriweather.variable}>
      <body className="font-sans">
        {children}

        <Script
          id="cf-web-analytics"
          strategy="afterInteractive"
          src="https://static.cloudflareinsights.com/beacon.min.js"
          data-cf-beacon='{"token": "ec5d2b23bb20419798c6d779faf70dd3"}'
        />
      </body>
    </html>
  );
}
