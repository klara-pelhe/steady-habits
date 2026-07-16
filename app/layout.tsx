import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Steady Habits",
  description: "A calm, private habit tracker for your daily rhythm.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
