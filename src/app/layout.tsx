import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif, Source_Serif_4, Space_Grotesk } from "next/font/google";
import { Toaster } from "sonner";
import { SITE } from "@/lib/utils";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const instrument = Instrument_Serif({ variable: "--font-instrument", subsets: ["latin"], weight: "400", style: ["normal", "italic"] });
const sourceSerif = Source_Serif_4({ variable: "--font-source-serif", subsets: ["latin"] });
const grotesk = Space_Grotesk({ variable: "--font-grotesk", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: "CForC — AI CV Builder & Cover Letter Generator that sounds like you",
    template: "%s · CForC",
  },
  description:
    "Upload your old CV or start from a few sentences. CForC's AI builds an ATS-friendly CV, tailors it to every job and writes cover letters in your voice — without inventing anything.",
  applicationName: SITE.name,
  keywords: [
    "AI CV builder",
    "AI resume builder",
    "cover letter generator",
    "ATS resume checker",
    "resume tailoring",
    "CV templates",
    "job application tracker",
    "UK CV",
    "Europass CV",
  ],
  authors: [{ name: SITE.name }],
  creator: SITE.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: SITE.name,
    url: SITE.url,
    title: "CForC — The AI CV & cover letter studio",
    description: "Build, tailor and export a truthful, ATS-ready CV and cover letter in minutes. Chat with AI to change anything.",
  },
  twitter: {
    card: "summary_large_image",
    title: "CForC — AI CV builder & cover letter generator",
    description: "Truthful, ATS-ready CVs and cover letters in your own voice.",
  },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
  category: "productivity",
};

export const viewport: Viewport = {
  themeColor: "#fbfaf7",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${instrument.variable} ${sourceSerif.variable} ${grotesk.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        {children}
        <Toaster position="bottom-center" richColors closeButton />
      </body>
    </html>
  );
}
