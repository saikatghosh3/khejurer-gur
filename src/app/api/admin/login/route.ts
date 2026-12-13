import { NextResponse } from "next/server";
import { z } from "zod";
import { setSessionCookie, validateCredentials } from "@/lib/auth";

const loginSchema = z.object({
  email: z.string().trim().email("সঠিক ইমেইল দিন"),
  password: z.string().min(1, "পাসওয়ার্ড দিন"),
});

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

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "ইমেইল ও পাসওয়ার্ড দিন।" },
      { status: 400 },
    );
  }

  const user = validateCredentials(parsed.data.email, parsed.data.password);
  if (!user) {
    return NextResponse.json(
      { error: "ইমেইল বা পাসওয়ার্ড সঠিক নয়।" },
      { status: 401 },
    );
  }

  await setSessionCookie(user);
  return NextResponse.json({ ok: true, user });
}
