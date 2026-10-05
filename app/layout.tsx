import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { connection } from "next/server";

import { shell } from "@/src/config/shell";

import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: shell.title,
  description:
    "Paste SQL or Prisma and download Bangladesh relational mock data.",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await connection();

  return (
    <html
      lang={shell.lang}
      className={`${geistSans.variable} ${geistMono.variable} ${shell.htmlClass} h-full antialiased`}
    >
      <body
        className={`${geistSans.variable} flex min-h-full flex-col font-normal`}
      >
        {children}
      </body>
    </html>
  );
}
