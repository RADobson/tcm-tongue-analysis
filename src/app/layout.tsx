import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TCM Tongue Analysis",
  description:
    "AI-powered tongue diagnosis for Traditional Chinese Medicine practitioners",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen font-sans">{children}</body>
    </html>
  );
}
