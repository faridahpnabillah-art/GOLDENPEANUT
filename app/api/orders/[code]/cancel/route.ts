import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { one } from "@/lib/db";
import { cancelUnpaid } from "@/lib/orders";
export async function POST(_: Request, { params }: { params: { code: string } }) {
  const u = await currentUser();
  if (!u) return NextResponse.json({ error: "Silakan login" }, { status: 401 });
  const o = await one("select id,user_id from orders where code=?", [params.code]);
  if (!o || o.user_id !== u.id) return NextResponse.json({ error: "Pesanan tidak ditemukan" }, { status: 404 });
  return (await cancelUnpaid(o.id, "cancelled")) ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "Pesanan sudah tidak bisa dibatalkan" }, { status: 400 });
}
