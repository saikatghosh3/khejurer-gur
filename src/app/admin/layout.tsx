import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default: "অ্যাডমিন প্যানেল | নবান্ন গুড়",
    template: "%s | নবান্ন গুড় অ্যাডমিন",
  },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
