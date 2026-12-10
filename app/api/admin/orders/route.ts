import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { one, run } from "@/lib/db";
import { notify } from "@/lib/orders";
const ALLOWED = ["diproses", "dikirim", "selesai"]; // 'dibayar' hanya boleh diubah oleh pembayaran
export async function PATCH(req: Request) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id, status } = await req.json();
  if (!ALLOWED.includes(status)) return NextResponse.json({ error: "Status tidak valid" }, { status: 400 });
  const o = await one("select user_id,code,status from orders where id=?", [id]);
  if (!o || o.status === "menunggu_pembayaran" || o.status === "dibatalkan") return NextResponse.json({ error: "Pesanan belum dibayar" }, { status: 400 });
  await run("update orders set status=? where id=?", [status, id]);
  await notify(o.user_id, `Pesanan ${o.code} kini berstatus: ${status}.`);
  return NextResponse.json({ ok: true });
}
