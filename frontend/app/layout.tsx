import type { Metadata } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono, Syncopate } from "next/font/google";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  weight: ["300", "400", "500", "600", "700", "800"],
});

const jetBrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  weight: ["400", "500", "700"],
});

const syncopate = Syncopate({
  subsets: ["latin"],
  variable: "--font-logo",
  weight: ["700"],
});

export const metadata: Metadata = {
  title: "IntentX Protocol",
  description: "Autonomous AI Intent Execution Protocol on X Layer",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${plusJakartaSans.variable} ${jetBrainsMono.variable} ${syncopate.variable} antialiased`}>
        {children}
      </body>
    </html>
  );
}
