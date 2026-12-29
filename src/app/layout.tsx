import type { Metadata } from "next";
import { Noto_Sans_Telugu, Noto_Serif_Telugu } from "next/font/google";
import "./globals.css";

const sansTelugu = Noto_Sans_Telugu({
  subsets: ["telugu", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans-telugu",
  display: "swap",
});

const serifTelugu = Noto_Serif_Telugu({
  subsets: ["telugu", "latin"],
  weight: ["600", "700"],
  variable: "--font-serif-telugu",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://sriveeranjaneya.org.in",
  ),
  title: {
    default: "శ్రీ వీరాంజనేయ స్వామి దేవాలయం | Sri Veeranjaneya Swamy Devalayam",
    template: "%s | శ్రీ వీరాంజనేయ స్వామి దేవాలయం",
  },
  description:
    "Sri Veeranjaneya Swamy Devalayam, Vaidehinagar, Vanasthalipuram, Hyderabad. Temple timings, poojas, festivals, gallery and donations.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="te">
      <body
        className={`${sansTelugu.variable} ${serifTelugu.variable} flex min-h-screen flex-col`}
      >
        {children}
      </body>
    </html>
  );
}
