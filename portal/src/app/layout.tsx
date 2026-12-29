import "@fontsource-variable/manrope";
import "./globals.css";

import type { Metadata } from "next";
import { ReactNode } from "react";
import { ThemeProvider } from "next-themes";

import { Toaster } from "@/components/ui/sonner";

export const metadata: Metadata = {
  title: "NEXUS — Widget Portal",
  description: "Digital game keys storefront with configurable widgets"
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="ru" className="font-sans" suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
