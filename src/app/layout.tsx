import type { Metadata, Viewport } from "next";
import { Caveat, Geist, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const geist = Geist({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-geist",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const caveat = Caveat({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-caveat",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Marian Mindoro | mrn the trench",
  description:
    "Developer portfolio of Marian Mindoro, a Computer Engineering student building at the intersection of software, hardware, and intelligent technology.",
  keywords: [
    "Marian Mindoro",
    "mrn the trench",
    "Computer Engineering",
    "Software Developer",
    "Embedded Systems",
    "IoT",
    "Computer Vision",
    "Batangas State University",
  ],
  openGraph: {
    title: "Marian Mindoro | mrn the trench",
    description:
      "Building at the intersection of software, hardware, and intelligent technology.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#06070B" },
    { media: "(prefers-color-scheme: light)", color: "#F8F9FC" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geist.variable} ${jetbrainsMono.variable} ${caveat.variable} ${plusJakartaSans.variable} dark scroll-smooth`}
    >
      <body className="min-h-screen bg-[var(--bg-canvas)] font-sans text-[14.5px] leading-[1.6] text-[var(--text-body)] antialiased selection:bg-[#8B5CF6]/25 selection:text-[var(--text-primary)]">
        {children}
      </body>
    </html>
  );
}
