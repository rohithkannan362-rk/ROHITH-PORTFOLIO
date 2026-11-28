import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Geist_Mono } from "next/font/google";
import Shell from "@/components/Shell";
import { site } from "@/content/site";
import "./globals.css";

const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-instrument", display: "swap" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", display: "swap" });

const description = `${site.fullName} is a ${site.title.toLowerCase()} in ${site.city}, building health, nutrition and fitness products with React, TypeScript, Supabase, Firebase and AI.`;

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} | Biotechnologist & Product Engineer`, template: `%s | ${site.name}` },
  description,
  authors: [{ name: site.fullName }],
  keywords: ["Rohith Kannan", "biotechnology", "product engineer", "React developer", "Madurai", "NutriTamil", "OLIVA", "ELVARA"],
  openGraph: { type: "website", title: `${site.name} | ${site.title}`, description, url: "/", siteName: site.name },
  twitter: { card: "summary_large_image", title: site.name, description },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FBEFEF" },
    { media: "(prefers-color-scheme: dark)", color: "#120E24" },
  ],
  width: "device-width",
  initialScale: 1,
};

// Moonlight is the default; a stored choice (from the toggle) wins. Runs before first paint.
const themeScript = `try{var t=localStorage.getItem('iris-theme');if(t==='moon'||t==='day')document.documentElement.dataset.theme=t;}catch(e){}`;

const personLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.fullName,
  jobTitle: site.title,
  email: `mailto:${site.email}`,
  url: site.url,
  address: { "@type": "PostalAddress", addressLocality: site.city, addressRegion: "Tamil Nadu", addressCountry: "IN" },
  alumniOf: { "@type": "CollegeOrUniversity", name: "Sethu Institute of Technology" },
  sameAs: site.socials.map((s) => s.href),
  knowsAbout: ["Biotechnology", "React", "TypeScript", "Supabase", "Firebase", "Generative AI", "Product strategy"],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="moon" className={`${serif.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personLd) }} />
      </head>
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-[var(--text)] focus:px-4 focus:py-2 focus:text-[var(--bg)]">
          Skip to content
        </a>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
