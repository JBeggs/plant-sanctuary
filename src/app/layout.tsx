import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import { Suspense } from 'react'
import { SpeedInsights } from '@vercel/speed-insights/next'
import './globals.css'
import { AuthProvider } from '@/contexts/AuthContext'
import { ToastProvider } from '@/contexts/ToastContext'
import { CartProvider } from '@/contexts/CartContext'
import { ThemeProvider } from '@/contexts/ThemeContext'
import {
  DEFAULT_THEME,
  THEMES,
  THEME_BOOTSTRAP_SCRIPT,
  type Theme,
} from '@/contexts/theme-config'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { CookieConsentBanner } from '@/components/layout/CookieConsentBanner'
import { themeFontClasses } from '@/lib/theme-fonts'
import { buildRootMetadata } from '@/lib/site-metadata'
import { getCompany } from '@/lib/company'

async function generateMetadata(): Promise<Metadata> {
  try {
    const company = await getCompany()
    const ogPath = company.ogImageUrl || company.logoUrl || '/logo.webp'
    return buildRootMetadata(ogPath.startsWith('http') ? ogPath : '/logo.webp')
  } catch {
    return buildRootMetadata()
  }
}

export const metadata = await generateMetadata()

function readThemeCookie(value: string | undefined): Theme {
  if (value && (THEMES as readonly string[]).includes(value)) return value as Theme
  return DEFAULT_THEME
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const cookieStore = await cookies()
  const initialTheme = readThemeCookie(cookieStore.get('site_theme')?.value)
  const { htmlVariables, bodyClassName } = themeFontClasses(initialTheme)

  return (
    <html
      lang="en"
      data-theme={initialTheme}
      className={htmlVariables}
      data-scroll-behavior="smooth"
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOTSTRAP_SCRIPT }} />
      </head>
      <body className={`${bodyClassName} antialiased bg-forest-background text-text`}>
        <ThemeProvider initialTheme={initialTheme}>
          <ToastProvider>
            <AuthProvider>
              <CartProvider>
                <div className="min-h-screen flex flex-col">
                  <Suspense fallback={<div className="h-20 bg-surface border-b border-border" />}>
                    <Header />
                  </Suspense>
                  <main className="flex-1">
                    {children}
                  </main>
                  <Suspense fallback={<div className="h-64 bg-brand-band" />}>
                    <Footer />
                  </Suspense>
                </div>
                <CookieConsentBanner />
              </CartProvider>
            </AuthProvider>
          </ToastProvider>
        </ThemeProvider>
        <SpeedInsights />
      </body>
    </html>
  )
}