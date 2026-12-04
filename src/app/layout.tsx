import type { Metadata } from "next";
import { Barlow_Condensed } from "next/font/google";
import "./globals.css";

import { Toaster } from "@/components/ui/sonner";

const barlow = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-barlow",
});

export const metadata: Metadata = {
  title: "DevStash",
  description: "Store Smarter. Build Faster.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`dark ${barlow.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        {children}
        {/* The app is always dark (no theme provider), so set it explicitly. */}
        <Toaster theme="dark" richColors closeButton />
      </body>
    </html>
  );
}
