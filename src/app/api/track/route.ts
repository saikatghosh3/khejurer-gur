import { NextResponse } from "next/server";
import { z } from "zod";
import { getOrderByCode } from "@/lib/orders";
import { rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const trackSchema = z.object({
  code: z.string().trim().min(3, "ট্র্যাকিং কোড লিখুন").max(40),
  phone: z.string().trim().max(20).optional().default(""),
});

const GENERIC_ERROR =
  "এই কোডে কোনো অর্ডার পাওয়া যায়নি। ট্র্যাকিং কোড ও মোবাইল নাম্বার আবার যাচাই করুন।";

export async function POST(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for") ?? "";
  const ip =
    forwarded.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "local";

  if (!rateLimit(`track:${ip}`, 20, 60_000)) {
    return NextResponse.json(
      { error: "অনেক বেশি চেষ্টা হয়েছে। একটু পরে আবার চেষ্টা করুন।" },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "অনুরোধটি সঠিকভাবে পাঠানো হয়নি।" },
      { status: 400 },
    );
  }

  const parsed = trackSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "সঠিক তথ্য দিন।" },
      { status: 400 },
    );
  }

  try {
    const order = await getOrderByCode(parsed.data.code, parsed.data.phone);
    if (!order || !order.trackingCode) {
      return NextResponse.json({ error: GENERIC_ERROR }, { status: 404 });
    }

    return NextResponse.json({
      ok: true,
      orderNumber: order.orderNumber,
      trackingCode: order.trackingCode,
    });
  } catch (error) {
    console.error("track lookup failed:", error);
    return NextResponse.json(
      { error: "অর্ডার খুঁজতে সমস্যা হয়েছে। আবার চেষ্টা করুন।" },
      { status: 500 },
    );
  }
}
