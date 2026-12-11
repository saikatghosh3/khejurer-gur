import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "খেজুরের গুড় | Fresh Food",
  description: "নিজেদের খেজুর বাগানের খাঁটি খেজুরের গুড়। ক্যাশ অন ডেলিভারি।"
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="bn" suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
