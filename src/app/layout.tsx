import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import "./certificate-fonts.css";

const display = localFont({
  src: [
    { path: "./fonts/CabinetGrotesk-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/CabinetGrotesk-500.woff2", weight: "500", style: "normal" },
    { path: "./fonts/CabinetGrotesk-700.woff2", weight: "700", style: "normal" },
    { path: "./fonts/CabinetGrotesk-800.woff2", weight: "800", style: "normal" },
  ],
  variable: "--font-display",
  display: "swap",
});

const sans = localFont({
  src: [
    { path: "./fonts/Satoshi-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/Satoshi-500.woff2", weight: "500", style: "normal" },
    { path: "./fonts/Satoshi-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "CertSaS — Certificate Generator",
  description:
    "Create and share personalized certificates with QR codes. Recipients scan, type their name, and download instantly.",
};

export const viewport: Viewport = {
  themeColor: "#ffe17c",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${display.variable} ${sans.variable} font-sans antialiased`}>
        {children}
      </body>
    </html>
  );
}
