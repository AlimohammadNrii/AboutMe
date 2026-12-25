import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import '@/styles/home.css';
import '@/styles/pages.css';

const estedad = localFont({
  src: './fonts/Estedad-Variable.woff2',
  variable: '--font-estedad',
  weight: '100 900',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: 'گروه ساختمانی مهندس صحیح‌النسب',
  description: 'طراحی و ساخت بناهای مسکونی باکیفیت؛ از ایده تا ساخت، آینده را بنا می‌کنیم.',
  icons: { icon: '/favicon.svg' },
};

export const viewport: Viewport = {
  themeColor: '#f5f1eb',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fa" dir="rtl" className={estedad.variable}>
      <body>{children}</body>
    </html>
  );
}
