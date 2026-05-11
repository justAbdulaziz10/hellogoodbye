import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Halo — your AI inbox agent",
  description:
    "Halo is the open-source AI agent that runs your inbox. Briefings, drafted replies, and rules that act on their own — in any language, on every device.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
  openGraph: {
    title: "Halo — your AI inbox agent",
    description:
      "Briefings, drafted replies, and rules that act on their own. Open source. Bring your own AI key.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Halo — your AI inbox agent",
    description:
      "Open-source AI agent for Gmail and Outlook. Daily briefings, drafted replies, rules that just work.",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
