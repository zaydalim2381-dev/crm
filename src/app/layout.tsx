import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MyCRM",
  description: "Simple CRM frontend prototype",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      {/* keep minimal; suppress dev preview quirks */}
      <body suppressHydrationWarning={true}>{children}</body>
    </html>
  );
}
