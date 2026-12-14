import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import type { OrderStatus } from "@/lib/constants";
import { deleteOrder, updateOrderStatus } from "@/lib/orders";

type Context = { params: Promise<{ id: string }> };

const statusSchema = z.enum([
  "pending",
  "confirmed",
  "shipped",
  "delivered",
  "cancelled",
]);

export async function PATCH(request: Request, context: Context) {
  if (!(await getSession())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "অনুরোধটি সঠিকভাবে পাঠানো হয়নি।" },
      { status: 400 },
    );
  }

  const parsed = z
    .object({ status: statusSchema })
    .safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "সঠিক অর্ডার স্ট্যাটাস দিন।" },
      { status: 400 },
    );
  }

  try {
    const updated = await updateOrderStatus(
      id,
      parsed.data.status as OrderStatus,
    );
    if (!updated) {
      return NextResponse.json(
        { error: "অর্ডারটি পাওয়া যায়নি।" },
        { status: 404 },
      );
    }
    return NextResponse.json({ ok: true, order: updated });
  } catch (error) {
    console.error("admin order PATCH failed:", error);
    return NextResponse.json(
      { error: "অর্ডার আপডেট করা যায়নি।" },
      { status: 500 },
    );
  }
}

export async function DELETE(_request: Request, context: Context) {
  if (!(await getSession())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;

  try {
    const removed = await deleteOrder(id);
    if (!removed) {
      return NextResponse.json(
        { error: "অর্ডারটি পাওয়া যায়নি।" },
        { status: 404 },
      );
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("admin order DELETE failed:", error);
    return NextResponse.json(
      { error: "অর্ডার মুছে ফেলা যায়নি।" },
      { status: 500 },
    );
  }
}
