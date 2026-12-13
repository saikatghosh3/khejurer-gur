import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default: "অ্যাডমিন প্যানেল | ফ্রেশ ফুড",
    template: "%s | ফ্রেশ ফুড অ্যাডমিন",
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
