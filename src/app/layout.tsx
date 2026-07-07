import type { Metadata } from "next"
import Script from "next/script"
import "./globals.css"
import { NextIntlClientProvider } from "next-intl"
import { Toaster } from "@/components/ui/toaster"
import { Toaster as SonnerToaster } from "@/components/ui/sonner"
import { ThemeProvider } from "@/components/theme-provider"
import { initThemeColor } from "@/store/theme-color-store"
import { CartDrawer } from "@/components/cart-drawer"
import { CheckoutModal } from "@/components/checkout-modal"
import { OtpLoginModal } from "@/components/otp-login-modal"
import { FloatingThemeToggle } from "@/components/floating-theme-toggle"
import { SiteChrome } from "@/components/site-chrome"
import { OrganizationSchema, FaqSchema, BreadcrumbListSchema, AboutPageSchema } from "@/components/seo/structured-data"

export function WebSiteSchema() {
  const data = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    description: SITE_DESCRIPTION,
    inLanguage: "fa-IR",
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/search?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  )
}
import { ErrorBoundary } from "@/components/error-boundary"
import { AuthProvider } from "@/components/auth-provider"
import { AutoRefresh } from "@/components/auto-refresh"
import { EnamadScript } from "@/components/enamad-badge"

const SITE_URL = "https://iranofogh.site"
const SITE_NAME = "ایران افق | Iran Ofogh"
const SITE_DESCRIPTION = "فروشگاه تخصصی ویدئو پروژکتور، دوربین مداربسته، برق خورشیدی و قطعات کامپیوتر با گارانیت معتبر و ارسال سریع"

const baseStructuredData = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  name: SITE_NAME,
  alternateName: "Iran Ofogh",
  url: SITE_URL,
  "@id": `${SITE_URL}/#organization`,
  logo: `${SITE_URL}/logo.svg`,
  description: SITE_DESCRIPTION,
  address: {
    "@type": "PostalAddress",
    streetAddress: "گلشهر، بلوار精明",
    addressLocality: "کرج",
    addressRegion: "البرز",
    postalCode: "3146718411",
    addressCountry: "IR",
  },
  telephone: ["+98-26-91300858", "+98-21-91300858"],
  openingHoursSpecification: {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"],
    opens: "09:00",
    closes: "21:00",
  },
  image: `${SITE_URL}/images/hero-projector.png`,
  priceRange: "$$",
  areaServed: {
    "@type": "Country",
    name: "Iran",
  },
  serviceType: [
    "فروش ویدئو پروژکتور",
    "نصب دوربین مداربسته",
    "فروش برق خورشیدی",
    "فروش قطعات کامپیوتر",
  ],
}

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} | ویدئو پروژکتور و دوربین مداربسته با گارانتی`,
    template: "%s",
  },
  description: SITE_DESCRIPTION,
  keywords: [
    "ویدئو پروژکتور", "خرید ویدئو پروژکتور", "دوربین مداربسته",
    "دوربین تحت شبکه", "برق خورشیدی", "پنل خورشیدی",
    "قطعات کامپیوتر", "اپسون", "اپتوما", "داهوا",
    "ایران افق", "نصب دوربین مداربسته", "کیت برق خورشیدی",
    "اینورتر خورشیدی", "خرید مانیتور", "پردازنده",
    "خرید دوربین مداربسته کرج", "فروشگاه برق خورشیدی کرج",
    "projector", "video projector", "cctv camera",
    "solar panel", "solar kit", "pc components",
    "epson projector", "optoma projector", "dahua camera",
    "iran ofogh", "online shopping iran",
  ],
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  applicationName: SITE_NAME,
  category: "technology",
  classification: "فروشگاه آنلاین",
  referrer: "origin-when-cross-origin",
  icons: {
    icon: "/logo.svg",
    apple: "/logo.svg",
  },
  alternates: {
    canonical: "/",
    languages: {
      "fa-IR": "/",
      "en-US": "/en",
    },
  },
  openGraph: {
    title: `${SITE_NAME} | فروشگاه ویدئو پروژکتور، دوربین مداربسته و قطعات تکنولوژی`,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    siteName: SITE_NAME,
    type: "website",
    locale: "fa_IR",
    images: [
      {
        url: "/images/hero-projector.png",
        width: 1344,
        height: 768,
        alt: `${SITE_NAME} - فروشگاه تخصصی فناوری`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} | فروشگاه فناوری`,
    description: SITE_DESCRIPTION,
    images: ["/images/hero-projector.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
}

export const viewport = {
  themeColor: "#8b5cf6",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
      <html lang="fa" dir="rtl" suppressHydrationWarning>
        <head>
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(baseStructuredData) }}
          />
          <OrganizationSchema />
          <WebSiteSchema />
          <FaqSchema />
          <AboutPageSchema />
          <BreadcrumbListSchema
            items={[
              { name: "صفحه اصلی", href: "/" },
            ]}
          />
          <link rel="preconnect" href="https://iranofogh.site" />
          <link rel="dns-prefetch" href="https://iranofogh.site" />
          <link rel="preconnect" href="https://www.projectorpoint.co.uk" crossOrigin="anonymous" />
          <link rel="preconnect" href="https://res.cloudinary.com" crossOrigin="anonymous" />
          <link rel="preconnect" href="https://images.unsplash.com" crossOrigin="anonymous" />
          <meta name="geo.region" content="IR-32" />
          <meta name="geo.placename" content="کرج، البرز" />
          <meta name="ICBM" content="35.8327,50.9916" />
          <meta name="author" content={SITE_NAME} />
          <meta name="theme-color" content="#8b5cf6" />
          <meta name="google-site-verification" content="verification-token" />
           <Script
             src={`https://www.googletagmanager.com/gtag/js?id=${process.env.NEXT_PUBLIC_GA4_ID || "G-5MYS6S4Q2S"}`}
             strategy="afterInteractive"
           />
           <Script id="ga4-init" strategy="afterInteractive">
             {`window.dataLayer = window.dataLayer || [];
 function gtag(){dataLayer.push(arguments);}
 gtag('js', new Date());
 gtag('config', '${process.env.NEXT_PUBLIC_GA4_ID || "G-5MYS6S4Q2S"}');
 gtag('config', '${process.env.NEXT_PUBLIC_GA4_ID || "G-5MYS6S4Q2S"}', {
   page_path: window.location.pathname,
   anonymize_ip: true,
 });`}
           </Script>
         </head>
        <body
          className="font-sans antialiased bg-background text-foreground"
        >
           <ThemeProvider
             attribute="class"
             defaultTheme="light"
             enableSystem
             disableTransitionOnChange
           >
             <NextIntlClientProvider>
                   <ErrorBoundary>
                     <AutoRefresh />
                      <AuthProvider>
                      <SiteChrome>{children}</SiteChrome>
                     </AuthProvider>
                 </ErrorBoundary>
             </NextIntlClientProvider>
            <Toaster />
            <SonnerToaster position="top-center" closeButton />
            <CheckoutModal />
            <OtpLoginModal />
            <CartDrawer />
             <FloatingThemeToggle />
         </ThemeProvider>
            <script
             dangerouslySetInnerHTML={{
               __html: `window.IranOfoghChat = { apiBase: "${process.env.CHAT_API_BASE || "https://j1h7d5xp9cd1-d.space-z.ai"}", position: "bottom-left" };`,
             }}
           />
           <script src={`${process.env.CHAT_API_BASE || "https://j1h7d5xp9cd1-d.space-z.ai"}/iranofogh-chat.js`} async />
           {process.env.LUCKY_ORANGE_SITE_ID && (
             <script 
               async 
               defer 
               src={`https://tools.luckyorange.com/core/lo.js?site-id=${process.env.LUCKY_ORANGE_SITE_ID}`} 
             />
           )}
           <EnamadScript />
           <script dangerouslySetInnerHTML={{ __html: "if(!sessionStorage.getItem('_fr')){sessionStorage.setItem('_fr','1');setTimeout(function(){location.reload()},100)}" }} />
        </body>
      </html>
    )
  }
