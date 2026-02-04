import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Syria Auto Auction | مزاد سوريا للسيارات",
  description: "Syria's Premier Vehicle Marketplace - Transparent auctions, trusted inspections, buyer protection guaranteed. السوق الأول للمركبات في سوريا - مزادات شفافة، فحوصات موثوقة، ضمانات للمشتري",
  keywords: ["car auction", "Syria", "مزاد السيارات", "سوريا", "vehicle marketplace", "used cars"],
  authors: [{ name: "Syria Auto Auction" }],
  openGraph: {
    title: "Syria Auto Auction | مزاد سوريا للسيارات",
    description: "Syria's Premier Vehicle Marketplace",
    type: "website",
    locale: "ar_SY",
    alternateLocale: "en_US",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+Arabic:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className={`${inter.variable} antialiased min-h-screen flex flex-col`}>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
