import type { Metadata, Viewport } from 'next';
import { Inter, Cairo } from 'next/font/google';
import './globals.css';
import { LangProvider } from '@/lib/i18n';
import { ViewProvider } from '@/lib/view';
import Shell from '@/components/Shell';

const latin = Inter({ subsets: ['latin'], variable: '--font-latin', display: 'swap' });
const arabic = Cairo({ subsets: ['arabic', 'latin'], variable: '--font-arabic', display: 'swap' });

export const metadata: Metadata = {
  title: 'Data Warehouse · Gold layer dashboard',
  description: 'Glass dashboard over the CRM × ERP Medallion warehouse (Bronze → Silver → Gold).',
};

export const viewport: Viewport = { themeColor: '#0B0F14', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={`${latin.variable} ${arabic.variable}`}>
      <body className="min-h-screen antialiased">
        <LangProvider>
          <ViewProvider>
            <Shell>{children}</Shell>
          </ViewProvider>
        </LangProvider>
      </body>
    </html>
  );
}
