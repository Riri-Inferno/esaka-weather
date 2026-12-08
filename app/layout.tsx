import type { Metadata } from 'next';
import { Noto_Sans_JP } from 'next/font/google';
import NextLink from 'next/link';
import { Attribution } from '@/components/weather/Attribution';
import { SiteIcon } from '@/components/weather/SiteIcon';
import './globals.css';

// デジタル庁デザインシステムの指定フォント
const notoSansJp = Noto_Sans_JP({ subsets: ['latin'], variable: '--font-noto-sans-jp' });

export const metadata: Metadata = {
  title: '江坂のお天気（と全国）',
  description: '気象庁の天気予報を表示する、AWS Amplify のデモページ',
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang='ja' className={`${notoSansJp.variable} h-full`}>
      <body className='min-h-full flex flex-col [font-family:var(--font-noto-sans-jp),sans-serif]'>
        <header className='border-b border-solid-gray-420 bg-white'>
          <div className='mx-auto max-w-5xl px-4 py-4'>
            <NextLink
              href='/'
              className='inline-flex items-center gap-3 text-std-24B-150 text-solid-gray-900 no-underline hover:underline'
            >
              <SiteIcon className='size-10 shrink-0' />
              江坂のお天気（と全国）
            </NextLink>
          </div>
        </header>
        <main className='mx-auto w-full max-w-5xl flex-1 px-4 py-8'>{children}</main>
        <footer className='border-t border-solid-gray-420 bg-white'>
          <div className='mx-auto grid max-w-5xl gap-1 px-4 py-4'>
            <Attribution />
            <p className='text-dns-14N-130 text-solid-gray-700'>
              ※気象庁が API として公開しているデータではないため、予告なく表示できなくなる場合があります。
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
