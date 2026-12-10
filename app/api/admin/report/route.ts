import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { ordersWithItems } from "@/lib/orders";
export async function GET(req: Request) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const u = new URL(req.url);
  const from = (u.searchParams.get("from") || "1970-01-01") + "T00:00:00", to = (u.searchParams.get("to") || "2999-12-31") + "T23:59:59.999Z";
  const data = await ordersWithItems("o.status in ('dibayar','diproses','dikirim','selesai') and o.created_at >= ? and o.created_at <= ?", [from, to]);
  const q = (s: any) => `"${String(s ?? "").replace(/"/g, '""')}"`;
  const rows = ["Kode,Tanggal,Pelanggan,Produk,Metode,Total,Status"];
  data.reverse().forEach((o: any) => rows.push([o.code, o.created_at.slice(0, 10), q(o.full_name), q(o.order_items.map((i: any) => `${i.product_name} x${i.qty}`).join("; ")), o.payment_method ?? "", o.total, o.status].join(",")));
  return new NextResponse("\uFEFF" + rows.join("\n"), { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="laporan-penjualan.csv"' } });
}
