import type { Metadata } from "next";
import { headers } from 'next/headers';
import { HTML_LANG, isLocale } from '@/lib/i18n/routes';
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import SiteHeader from '@/components/SiteHeader';
import { I18nProvider } from '@/lib/i18n';
import AuthConfirmGate from '@/components/AuthConfirmGate';

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Clipedia Studio — Editor de video privado",
  description: "Editor de video 100% privado en tu navegador. Tus archivos nunca salen de tu computadora.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const h = await headers();
  const raw = h.get('x-clipedia-locale') || 'es';
  const locale = isLocale(raw) ? raw : 'es';
  const lang = HTML_LANG[locale];
  return (
    <html
      lang={lang}
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;700&family=Playfair+Display:wght@400;700&family=Montserrat:wght@400;700&family=Open+Sans:wght@400;700&family=Lato:wght@400;700&family=Oswald:wght@400;700&family=Raleway:wght@400;700&family=Poppins:wght@400;700&family=Merriweather:wght@400;700&family=Nunito:wght@400;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full flex flex-col">
        <I18nProvider>
        <AuthConfirmGate />
        <SiteHeader />{children}        </I18nProvider>
      </body>
    </html>
  );
}