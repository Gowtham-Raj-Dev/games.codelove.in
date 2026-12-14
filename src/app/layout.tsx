import type { Metadata, Viewport } from "next";
import { Chakra_Petch, Geist, Geist_Mono } from "next/font/google";
import { FirebaseAnalytics } from "@/components/firebase-analytics";
import { JsonLd } from "@/components/json-ld";
import { SiteChrome } from "@/components/site-chrome";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import RouteScrollReset from "@/components/RouteScrollReset";
import { ADSENSE_CLIENT } from "@/lib/adsense";
import { DEFAULT_IMAGE, ROBOTS } from "@/lib/seo";
import { absoluteUrl, CODELOVE, SITE } from "@/lib/site";
import { THEME_SCRIPT } from "@/lib/theme";
import "./globals.css";
import { ADMAVEN_SCRIPT } from "@/lib/admaven";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

/** The site's display face: headings, the logo and the big buttons (`font-display`). */
const display = Chakra_Petch({
  variable: "--font-display-face",
  subsets: ["latin"],
  weight: ["600", "700"],
});

const googleVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION;

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `Free 3D Browser Games — Play Instant Online (No Download, Unblocked) | ${SITE.name}`,
    template: `%s | ${SITE.name}`,
  },
  description: SITE.description,
  applicationName: SITE.name,
  keywords: SITE.keywords,
  category: "games",
  authors: [{ name: SITE.author, url: SITE.authorUrl }],
  creator: SITE.author,
  publisher: SITE.brand,
  formatDetection: { telephone: false, email: false, address: false },
  appleWebApp: { title: SITE.shortName, statusBarStyle: "black-translucent" },
  // Share card for a route that sets none of its own (today only the 404 page): pageMetadata() replaces both on
  // every page. No canonical here on purpose — a page that forgot its own would inherit it and point at the wrong URL.
  openGraph: { type: "website", siteName: SITE.brand, locale: SITE.locale, images: [DEFAULT_IMAGE] },
  twitter: { card: "summary_large_image", images: [DEFAULT_IMAGE.url] },
  robots: ROBOTS,
  ...(googleVerification ? { verification: { google: googleVerification } } : {}),
  // <meta name="google-adsense-account">: how AdSense checks that the site belongs to the publisher.
  ...(ADSENSE_CLIENT ? { other: { "google-adsense-account": ADSENSE_CLIENT } } : {}),
};

export const viewport: Viewport = {
  // The browser's toolbar follows the system; the page itself follows the visitor's choice (globals.css).
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: SITE.themeColor },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
  colorScheme: "light dark",
  width: "device-width",
  initialScale: 1,
};

/** CodeLove's and Gowtham's "@id"s, shared across every CodeLove site. */
const publisherId = `${CODELOVE.url}/#organization`;
const creatorId = `${SITE.authorUrl}/#person`;

const siteJsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": creatorId,
    name: SITE.author,
    alternateName: ["Gowthamraj", "Gowtham Raj"],
    url: SITE.authorUrl,
  },
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": publisherId,
    name: CODELOVE.name,
    url: CODELOVE.url,
    founder: { "@id": creatorId },
  },
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": absoluteUrl("/#website"),
    name: SITE.brand,
    alternateName: ["Games", "Free Games", SITE.shortName, "CodeLove 3D Games", "CodeLove Games"],
    url: absoluteUrl("/"),
    description: SITE.description,
    inLanguage: "en",
    creator: { "@id": creatorId },
    publisher: { "@id": publisherId },
  },
];

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // THEME_SCRIPT sets data-theme and data-mode on <html> before React hydrates: suppressHydrationWarning keeps them.
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} ${display.variable} h-full antialiased`} suppressHydrationWarning>
      {/* The AdSense loader, on every page once a publisher ID is set. The site has no ad units, so ads show only where Auto ads is switched on in the AdSense account. */}
      <head>
        <link rel="sitemap" type="application/xml" href="https://games.codelove.in/sitemap.xml" />
        {ADSENSE_CLIENT ? (
          <script async src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`} crossOrigin="anonymous" />
        ) : null}
        {/* CodeLove Analytics (admin.codelove.in). async, not defer: React treats <script async src> as a resource and
            skips it during hydration; a defer script gets compared with the script AdSense inserts into <head>. */}
        <script async src="https://admin.codelove.in/t.js" />
        {/* AdMaven Pop + Floater: switch on or off in src/lib/admaven.ts */}
        {ADMAVEN_SCRIPT ? <script suppressHydrationWarning dangerouslySetInnerHTML={{ __html: ADMAVEN_SCRIPT }} /> : null}
      </head>
      <body className="flex min-h-full flex-col">
        {/* First in <body>, not in <head>: AdSense adds its own scripts to <head>, which React would then compare with this one. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <JsonLd data={siteJsonLd} />
        <FirebaseAnalytics />
        <RouteScrollReset />
        <a
          href="#main"
          className="sr-only z-50 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Skip to content
        </a>
        <SiteChrome>
          <SiteHeader />
        </SiteChrome>
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteChrome>
          <SiteFooter />
        </SiteChrome>
      </body>
    </html>
  );
}
