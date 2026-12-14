import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { createOrder } from "@/lib/orders";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "অনুরোধটি সঠিকভাবে পাঠানো হয়নি।" },
      { status: 400 },
    );
  }

  try {
    const order = await createOrder(body);
    return NextResponse.json(
      {
        ok: true,
        orderNumber: order.orderNumber,
        trackingCode: order.trackingCode,
        total: order.total,
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        {
          error:
            error.issues[0]?.message ?? "অর্ডারের তথ্যগুলো সঠিকভাবে দিন।",
        },
        { status: 400 },
      );
    }
    console.error("createOrder failed:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error && error.message
            ? error.message
            : "অর্ডার সংরক্ষণ করা যায়নি। আবার চেষ্টা করুন।",
      },
      { status: 500 },
    );
  }
}
