import type { Metadata } from "next";
import { VT323 } from "next/font/google";
import "./globals.css";

const vt323 = VT323({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-vt323",
});

export const metadata: Metadata = {
  title: "The Bullpen v2",
  description: "A multi-phase career simulator",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={vt323.variable} suppressHydrationWarning>
        <div className="scanlines" />
        <main className="w-full">{children}</main>
      </body>
    </html>
  );
}
