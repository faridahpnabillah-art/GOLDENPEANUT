import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { run } from "@/lib/db";
import { cancelUnpaid, createOrder } from "@/lib/orders";
import { createSnapToken, midtransOn } from "@/lib/midtrans";
export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Silakan login" }, { status: 401 });
  const { items, address } = await req.json().catch(() => ({}));
  if (!Array.isArray(items) || !items.length || !String(address || "").trim()) return NextResponse.json({ error: "Keranjang atau alamat kosong" }, { status: 400 });
  let o;
  try { o = await createOrder(user.id, items, String(address).trim()); }
  catch (e: any) { return NextResponse.json({ error: e.message }, { status: 400 }); }
  if (!midtransOn()) return NextResponse.json({ code: o.code, token: null });
  try {
    const token = await createSnapToken(o, user);
    await run("update orders set snap_token=? where id=?", [token, o.id]);
    return NextResponse.json({ code: o.code, token });
  } catch (e: any) {
    await cancelUnpaid(o.id); // gagal membuat transaksi: stok dikembalikan
    return NextResponse.json({ error: "Gagal membuat pembayaran: " + e.message }, { status: 502 });
  }
}
