import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { ToolkitProvider } from "@/context/ToolkitContext";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: {
    default: "NeriNest — Protect your family from scams",
    template: "%s — NeriNest",
  },
  description:
    "Check any suspicious text, link, or call in seconds. AI-powered scam detection for you and your whole family.",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/brand/icon-192.png", type: "image/png", sizes: "192x192" },
      { url: "/brand/icon-512.png", type: "image/png", sizes: "512x512" },
    ],
    apple: "/brand/apple-touch-icon.png",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col font-sans text-ink bg-bg">
        {/* Applies a saved light/dark override before React hydrates, so
            there's no flash of the wrong theme on load. Leaves the <html>
            element untouched when the saved choice is "system" (or there
            is none yet) — globals.css's prefers-color-scheme media query
            already handles that case on its own. */}
        <Script id="theme-init" strategy="beforeInteractive">
          {`try {
            var t = localStorage.getItem("nerinest_theme");
            if (t === "light" || t === "dark") {
              document.documentElement.setAttribute("data-theme", t);
            }
          } catch (e) {}`}
        </Script>
        <AuthProvider>
          <ThemeProvider>
            <ToolkitProvider>
              <Navbar />
              <main className="flex-1">{children}</main>
              <Footer />
            </ToolkitProvider>
          </ThemeProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
