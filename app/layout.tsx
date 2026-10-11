import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Suspense } from "react";

import { AnalyticsProvider } from "@/components/analytics-provider";
import { AppToaster } from "@/components/app-toaster";
import { ThemeProvider } from "@/components/theme-toggle";
import { shell } from "@/src/config/shell";
import { themeBootstrapScript } from "@/src/ui/settings";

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

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang={shell.lang}
      className={`${geistSans.variable} ${geistMono.variable} dark h-full antialiased`}
      style={{ colorScheme: "dark" }}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootstrapScript() }} />
      </head>
      <body
        className={`${geistSans.variable} flex min-h-full flex-col font-normal`}
      >
        <ThemeProvider>
          <AnalyticsProvider>
            {children}
            <Suspense fallback={null}>
              <AppToaster />
            </Suspense>
          </AnalyticsProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
