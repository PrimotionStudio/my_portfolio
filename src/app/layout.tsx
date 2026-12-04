import type { Metadata, Viewport } from "next";
import { Recursive } from "next/font/google";
import { SiteShell } from "@/components/SiteShell";
import { Toasts } from "@/components/Toasts";
import { OWNER } from "@/lib/site";
import "./globals.css";

const recursive = Recursive({
  subsets: ["latin"],
  variable: "--font-recursive",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://theprimotionstudio.vercel.app"),
  title: {
    template: `%s · ${OWNER.name}`,
    default: `${OWNER.name} · Websites, systems, private email and video meetings`,
  },
  description:
    "Hi, I'm Prime (Martins) Okanlawon. I build websites, web apps and business systems, and set up private email and video meetings you actually own. Simple is best.",
  openGraph: { images: ["/projects/alpho.png"] },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={recursive.variable}>
      <body className="overflow-hidden font-sans">
        <SiteShell>{children}</SiteShell>
        <Toasts />
      </body>
    </html>
  );
}
