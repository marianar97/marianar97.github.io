import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { site } from "@/lib/content";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: site.name,
  description: site.description,
  openGraph: {
    title: site.name,
    siteName: site.name,
    type: "website",
    images: [site.preview],
  },
  twitter: {
    card: "summary",
    title: site.name,
    images: [site.preview],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // Browser extensions add attributes to <html> before React loads; those mismatches are harmless.
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.plausible = window.plausible || function () {
                (plausible.q = plausible.q || []).push(arguments);
              };
              plausible.init = plausible.init || function (options) {
                plausible.o = options || {};
              };
              plausible.init();
            `,
          }}
        />
        <script defer src="https://plausible.io/js/pa-w7P6iYdLy1hYKaCdN7Tk5.js" />
      </head>
      <body>
        <div className="min-h-screen">
          <main className="site-shell w-[80%] sm:w-[75%] md:w-[62%] lg:w-[50%] xl:w-[44%] 2xl:w-[36%] max-w-[560px] mx-auto px-6 pt-16 sm:pt-20 pb-20 has-[.thinking-space]:w-full has-[.thinking-space]:max-w-[1600px] has-[.thinking-space]:px-[clamp(24px,5vw,72px)]">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
