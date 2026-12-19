import type { Metadata } from "next";
import { Nunito, Noto_Sans_JP } from "next/font/google";
import Header from "@/components/header";
import { ThemeProvider } from "@/components/theme-provider";
import { LanguageProvider } from "@/components/language-provider";
import { BackgroundProvider } from "@/components/background-provider";
import BackgroundVideo from "@/components/background-video";
import BackgroundSelector from "@/components/background-selector";
import "./globals.css";

const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700", "800", "900"],
  display: "swap",
});

const notoSansJP = Noto_Sans_JP({
  variable: "--font-noto-sans-jp",
  subsets: ["latin"],
  weight: ["400", "500", "700", "900"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "NihonMochi — Học Từ Vựng Vui Vẻ & Bền Vững",
  description:
    "Ứng dụng học từ vựng tiếng Nhật & tiếng Anh theo phong cách Soft UI Pastel. Luyện tập với Flashcard, Spaced Repetition và Quiz tương tác.",
  keywords: [
    "Flashcard",
    "English",
    "Japanese",
    "học tiếng Nhật",
    "từ vựng",
    "Vocabulary",
    "SRS",
  ],
  icons: {
    icon: [
      { url: "/icon.svg?v=5", type: "image/svg+xml" },
      { url: "/icon-32.png?v=5", sizes: "32x32", type: "image/png" },
      { url: "/favicon.ico?v=5", sizes: "any" },
    ],
    shortcut: "/favicon.ico?v=5",
    apple: "/icon-192.png?v=5",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="vi"
      className={`${nunito.variable} ${notoSansJP.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <link rel="icon" type="image/svg+xml" href="/icon.svg?v=5" />
        <link rel="icon" type="image/png" sizes="32x32" href="/icon-32.png?v=5" />
        <link rel="shortcut icon" href="/favicon.ico?v=5" />
        <link rel="apple-touch-icon" href="/icon-192.png?v=5" />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var t = localStorage.getItem('app_theme');
                  if (t === 'dark') {
                    document.documentElement.setAttribute('data-theme', 'dark');
                    document.documentElement.classList.add('dark');
                  } else {
                    document.documentElement.setAttribute('data-theme', 'light');
                    document.documentElement.classList.remove('dark');
                  }
                  var l = localStorage.getItem('app_language');
                  if (l) document.documentElement.lang = l;
                } catch(e) {}
              })();
            `,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-[#FDF9F0] text-[#1E2E4A]">
        <ThemeProvider>
          <LanguageProvider>
            <BackgroundProvider>
              <BackgroundVideo />
              <Header />
              <main className="flex-1 relative z-10">{children}</main>
              <BackgroundSelector />
            </BackgroundProvider>
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
