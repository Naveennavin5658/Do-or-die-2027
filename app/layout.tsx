import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "2027 — The Year of Becoming",
  description: "A private personal command centre for 2027.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
