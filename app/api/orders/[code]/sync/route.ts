import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { one } from "@/lib/db";
import { applyStatus, fetchStatus, midtransOn } from "@/lib/midtrans";
// Tanya status langsung ke Midtrans (berguna di localhost, saat webhook tidak bisa menjangkau komputer Anda).
export async function POST(_: Request, { params }: { params: { code: string } }) {
  const u = await currentUser();
  if (!u) return NextResponse.json({ error: "Silakan login" }, { status: 401 });
  if (!midtransOn()) return NextResponse.json({ error: "Midtrans belum diaktifkan" }, { status: 400 });
  const o = await one("select user_id from orders where code=?", [params.code]);
  if (!o || o.user_id !== u.id) return NextResponse.json({ error: "Pesanan tidak ditemukan" }, { status: 404 });
  const s = await fetchStatus(params.code);
  if (!s.transaction_status) return NextResponse.json({ error: "Belum ada transaksi di Midtrans untuk pesanan ini" }, { status: 404 });
  const r = await applyStatus(s);
  return r.ok ? NextResponse.json({ ok: true, status: s.transaction_status }) : NextResponse.json(r, { status: 400 });
}
