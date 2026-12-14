import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, PackageSearch, Phone, Search } from "lucide-react";
import TrackingView from "@/components/tracking/TrackingView";
import { STORE_CONTACT } from "@/lib/constants";
import { getOrderByCode, type PublicOrder } from "@/lib/orders";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "অর্ডার ট্র্যাকিং",
  robots: { index: false, follow: false },
};

export default async function TrackOrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ code: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { code } = await params;
  const query = await searchParams;
  const phone = typeof query.phone === "string" ? query.phone : "";

  let order: PublicOrder | null = null;
  try {
    order = await getOrderByCode(code ?? "", phone);
  } catch (error) {
    console.error("track page failed:", error);
  }

  if (!order) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#faf3e6] px-4 py-16">
        <div className="w-full max-w-[460px] rounded-[20px] border border-[#e7ddc9] bg-white p-7 text-center shadow-[0_20px_50px_rgba(90,60,20,.12)]">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#fdf3dd] text-[#91621a]">
            <PackageSearch size={26} />
          </span>
          <h1 className="mt-4 text-[19px] font-bold text-[#2b2015]">
            অর্ডারটি খুঁজে পাওয়া যায়নি
          </h1>
          <p className="mt-2 text-[12.5px] leading-relaxed text-[#7d6a5c]">
            ট্র্যাকিং কোডটি সঠিক কিনা যাচাই করুন। যদি ইনভয়েস নম্বর দিয়ে খুঁজতে
            চান, তাহলে অর্ডারের মোবাইল নাম্বারও দিতে হবে।
          </p>
          <div className="mt-5 flex flex-col gap-2.5">
            <Link
              href="/track"
              className="flex items-center justify-center gap-2 rounded-full bg-green py-2.5 text-[12.5px] font-semibold text-white transition hover:bg-green-600"
            >
              <Search size={15} /> আবার ট্র্যাক করুন
            </Link>
            <a
              href={STORE_CONTACT.phoneHref}
              className="flex items-center justify-center gap-2 rounded-full border border-[#e2d6c0] bg-white py-2.5 text-[12.5px] font-semibold text-[#6b5c45] transition hover:bg-[#f7f2e7]"
            >
              <Phone size={15} /> সহায়তা: {STORE_CONTACT.phone}
            </a>
            <Link
              href="/"
              className="mt-1 inline-flex items-center justify-center gap-1.5 text-[11.5px] font-semibold text-[#8a7a62] hover:text-green"
            >
              <ArrowLeft size={13} /> হোমে ফিরুন
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return <TrackingView order={order} />;
}
