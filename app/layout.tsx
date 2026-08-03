import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: "Earth Overshoot Calculator",
  description:
    "Enter your birthday and see how far Earth Overshoot Day has moved in your lifetime, told in pixelated Earths.",
  openGraph: {
    title: "Earth Overshoot Calculator",
    description:
      "How far has Earth Overshoot Day moved in your lifetime? Told in pixelated Earths.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Earth Overshoot Calculator",
    description:
      "How far has Earth Overshoot Day moved in your lifetime? Told in pixelated Earths.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
