import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'BLACK JACK',
  description: 'ブラックジャックゲーム',
  icons: {
    icon: '/favicon.svg',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
