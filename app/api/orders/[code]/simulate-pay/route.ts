import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { one } from "@/lib/db";
import { markPaid } from "@/lib/orders";
import { midtransOn } from "@/lib/midtrans";
// Hanya aktif saat Midtrans belum dikonfigurasi (mode simulasi/demo).
export async function POST(_: Request, { params }: { params: { code: string } }) {
  const u = await currentUser();
  if (!u) return NextResponse.json({ error: "Silakan login" }, { status: 401 });
  if (midtransOn()) return NextResponse.json({ error: "Simulasi dimatikan karena Midtrans aktif" }, { status: 403 });
  const o = await one("select user_id from orders where code=?", [params.code]);
  if (!o || o.user_id !== u.id) return NextResponse.json({ error: "Pesanan tidak ditemukan" }, { status: 404 });
  return (await markPaid(params.code, "simulasi")) ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "Pesanan tidak menunggu pembayaran" }, { status: 400 });
}
