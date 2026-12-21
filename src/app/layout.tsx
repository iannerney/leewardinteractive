import type { Metadata, Viewport } from "next";
import { Inter, Josefin_Sans } from "next/font/google";
import "./globals.css";

const josefin = Josefin_Sans({ subsets: ["latin"], weight: ["300", "400", "600", "700"], variable: "--font-display" });
const inter = Inter({ subsets: ["latin"], variable: "--font-body" });

const title = "Leeward Interactive | Products and software that help you thrive";
const description =
  "Leeward Interactive is a small, independent product studio building web apps, iOS apps and SaaS products. Est. 2016.";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.leewardinteractive.com"),
  title,
  description,
  openGraph: { title, description, url: "/", siteName: "Leeward Interactive", type: "website" },
  twitter: { card: "summary_large_image", title, description },
};

export const viewport: Viewport = { themeColor: "#04182c" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${josefin.variable} ${inter.variable}`}>
      <body>{children}</body>
    </html>
  );
}
