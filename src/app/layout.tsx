import type { Metadata, Viewport } from "next";
import { invitation } from "@/config/invitation";
import "./globals.css";

export const metadata: Metadata = {
  title: invitation.pageTitle,
  description: invitation.description,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#1B0408",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Allura&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&display=swap" />
        <link rel="preload" as="image" href={invitation.media.poster} />
      </head>
      <body>{children}</body>
    </html>
  );
}
