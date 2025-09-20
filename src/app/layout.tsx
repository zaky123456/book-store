import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "TokoBukuKu - Toko Buku Online Terpercaya",
  description: "Toko buku online terpercaya dengan koleksi lengkap dan harga terbaik. Jelajahi ribuan judul buku berkualitas dari berbagai genre.",
  keywords: ["Toko Buku", "Buku Online", "Belanja Buku", "Buku Murah", "TokoBukuKu"],
  authors: [{ name: "Development Team" }],
  openGraph: {
    title: "TokoBukuKu - Toko Buku Online Terpercaya",
    description: "Toko buku online terpercaya dengan koleksi lengkap dan harga terbaik",
    url: "https://tokobukuku.com",
    siteName: "TokoBukuKu",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "TokoBukuKu - Toko Buku Online Terpercaya",
    description: "Toko buku online terpercaya dengan koleksi lengkap dan harga terbaik",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
