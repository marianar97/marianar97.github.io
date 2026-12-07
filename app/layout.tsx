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
        <script
          defer
          src="https://plausible.io/js/pa-w7P6iYdLy1hYKaCdN7Tk5.js"
        />
      </head>
      <body>
        <div className="min-h-screen">
          <main className="site-shell mx-auto w-full max-w-[1600px] px-[clamp(24px,5vw,72px)] pt-16 sm:pt-20 pb-20">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
