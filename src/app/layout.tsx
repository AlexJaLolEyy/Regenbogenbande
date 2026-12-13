import { AppShell } from '@/src/lib/components/navigation/app-shell';
import { GeistMono } from 'geist/font/mono';
import { GeistSans } from 'geist/font/sans';
import { getSiteUrl } from '@/src/lib/site-url';
import type { Metadata, Viewport } from 'next';
import './globals.css';
import { Providers } from './providers';

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: 'Regenbogenbande',
    template: '%s | Regenbogenbande',
  },
  description: 'Private media archive for the Regenbogenbande',
  openGraph: {
    type: 'website',
    locale: 'de_DE',
    siteName: 'Regenbogenbande',
  },
  twitter: {
    card: 'summary_large_image',
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#F7F6F3' },
    { media: '(prefers-color-scheme: dark)', color: '#121212' },
  ],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${GeistSans.variable} ${GeistMono.variable}`}
    >
      <head>
        {/* Apply the saved accent, light surface and radius before first paint to avoid a flash */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var d=document.documentElement,a=localStorage.getItem("accent"),s=localStorage.getItem("surface"),r=localStorage.getItem("radius");if(a)d.setAttribute("data-accent",a);if(s)d.setAttribute("data-surface",s);if(r)d.setAttribute("data-radius",r)}catch(e){}`,
          }}
        />
      </head>
      <body className="font-sans antialiased">
        <Providers>
          <AppShell>{children}</AppShell>
        </Providers>
      </body>
    </html>
  )
}
