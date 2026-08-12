import type { Metadata } from "next";
import "./globals.css";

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
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
