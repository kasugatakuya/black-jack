import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ブラックジャック | 無料カジノゲーム",
  description:
    "ブラウザで遊べる無料ブラックジャックゲーム。ベーシックストラテジー表示機能付きで戦略を学びながらプレイできます。スプリット、ダブルダウン、インシュランスなど本格的なルールに対応。",
  keywords:
    "ブラックジャック, カジノ, カードゲーム, トランプ, 無料ゲーム, オンラインゲーム, ベーシックストラテジー, 21, blackjack, casino",
  applicationName: "ブラックジャック",
  authors: [{ name: "ブラックジャック" }],
  creator: "ブラックジャック",
  publisher: "ブラックジャック",

  metadataBase: new URL("https://black-jack-game.vercel.app"),

  openGraph: {
    title: "ブラックジャック | 無料カジノゲーム",
    description:
      "ブラウザで遊べる無料ブラックジャックゲーム。ベーシックストラテジー表示機能付きで戦略を学びながらプレイできます。",
    type: "website",
    siteName: "ブラックジャック",
    url: "https://black-jack-game.vercel.app",
  },

  alternates: {
    canonical: "https://black-jack-game.vercel.app",
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },

  icons: {
    icon: "/favicon.svg",
  },

  // Google Search Console の設定→所有権の確認→HTMLタグのコードのcontent属性の値を指定
  // verification: {
  //   google: 'YOUR_GOOGLE_VERIFICATION_CODE',
  // },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([
              {
                "@context": "https://schema.org",
                "@type": "WebSite",
                name: "ブラックジャック",
                url: "https://black-jack-game.vercel.app",
              },
              {
                "@context": "https://schema.org",
                "@type": "Game",
                name: "ブラックジャック",
                description:
                  "ブラウザで遊べる無料ブラックジャックゲーム。ベーシックストラテジー表示機能付きで戦略を学びながらプレイできます。",
                url: "https://black-jack-game.vercel.app",
                genre: "カジノゲーム",
                gamePlatform: "Web Browser",
                applicationCategory: "Game",
                publisher: {
                  "@type": "Organization",
                  name: "ブラックジャック",
                },
              },
            ]),
          }}
        />
      </head>
      <meta
        name="google-site-verification"
        content="r4vs5K6kyRpFbT2eQ3xlFxlQbUmRrk_8z6irkNv4HmM"
      />
      <body>{children}</body>
    </html>
  );
}
