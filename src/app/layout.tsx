import type { Metadata, Viewport } from "next"
import { Bodoni_Moda, Kaushan_Script, Lilita_One, Outfit } from "next/font/google"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { journal } from "@/lib/public-journal"
import "./globals.css"

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
})

const bodoni = Bodoni_Moda({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-bodoni",
  display: "swap",
})

const kaushan = Kaushan_Script({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-kaushan",
  display: "swap",
})

const lilita = Lilita_One({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-lilita",
  display: "swap",
})

export const metadata: Metadata = {
  title: {
    default: `${journal.name} — ${journal.issue}`,
    template: `%s — ${journal.name}`,
  },
  description: journal.description,
  applicationName: "FK",
  appleWebApp: {
    title: "FK",
  },
  openGraph: {
    title: `${journal.name} — ${journal.issue}`,
    description: journal.description,
    type: "website",
    locale: "en_US",
    images: [
      {
        url: "/images/story-column.jpg",
        alt: "Fasheek Magazine cover: a model in yellow, head to ankle, with a white pointed boot",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${journal.name} — ${journal.issue}`,
    description: journal.description,
    images: ["/images/story-column.jpg"],
  },
}

export const viewport: Viewport = {
  themeColor: "#ff3b8d",
  width: "device-width",
  initialScale: 1,
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${outfit.variable} ${bodoni.variable} ${kaushan.variable} ${lilita.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <SiteHeader />
        <div className="flex-1">{children}</div>
        <SiteFooter />
      </body>
    </html>
  )
}
