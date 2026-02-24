import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Growth Opportunity Finder — AI-Powered Strategy Analysis",
  description:
    "Paste any URL and get actionable growth insights, competitor analysis, UX suggestions, SEO gaps, and pricing strategy — powered by Claude AI.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
