import type { Metadata } from "next";

import { MotionEffects } from "@/components/motion-effects";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Web Rehab STL — St. Louis website design & repairs",
    template: "%s | Web Rehab STL",
  },
  metadataBase: new URL("https://webrehabstl.com"),
  description:
    "Website design, repairs, and local-search foundations for owner-run St. Louis businesses. Work directly with an independent developer based in Florissant.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "Web Rehab STL",
    title: "Web Rehab STL — software development for local businesses",
    description:
      "Practical websites and website repairs for St. Louis small businesses. Direct contact, clear project pricing, and a local developer.",
    url: "https://webrehabstl.com/",
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "Web Rehab STL — software development for local St. Louis businesses",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Web Rehab STL — software development for local businesses",
    description:
      "Custom web development and practical systems for busy St. Louis small businesses. Direct contact, clear project pricing, and a simple process built around your schedule.",
    images: ["/og.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        {children}
        <MotionEffects />
      </body>
    </html>
  );
}
