import { NextResponse } from "next/server";
import { applyStatus, validSignature } from "@/lib/midtrans";
export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  if (!b || !process.env.MIDTRANS_SERVER_KEY || !validSignature(b)) return NextResponse.json({ error: "invalid signature" }, { status: 403 });
  const r = await applyStatus(b);
  return NextResponse.json(r, { status: r.ok ? 200 : 400 });
}
