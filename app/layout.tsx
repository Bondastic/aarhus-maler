import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Aarhus Maler - Malerfirma fra Aarhus, Danmark",
  description:
    "Jakub Bazela: Indendørs, udendørs, gulve og vægge. Kvalitetsmaling fra Flügger og Dyrup. Gratis tilbud - ring 28 91 37 21.",
  openGraph: {
    title: "Aarhus Maler",
    description: "Professionelt malerfirma i Aarhus siden 2013.",
    url: "https://aarhusmaler.com",
    siteName: "Aarhus Maler",
    locale: "da_DK",
    type: "website",
  },
  icons: {
    icon: "/AarhusMaler_logo.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="da" className="h-full">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}