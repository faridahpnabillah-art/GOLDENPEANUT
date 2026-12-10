import { all, one } from "@/lib/db";
import { rupiah, WIB_DAY } from "@/lib/auth";
import { ordersWithItems } from "@/lib/orders";
import SalesChart from "@/components/SalesChart";
export const dynamic = "force-dynamic";
export default async function Dashboard() {
  const [o, c, p] = await Promise.all([
    ordersWithItems("o.status in ('dibayar','diproses','dikirim','selesai')"),
    one("select count(*) as n from users where role='customer'"),
    one("select count(*) as n from products"),
  ]);
  const revenue = o.reduce((a: number, x: any) => a + x.total, 0);
  const sold = o.reduce((a: number, x: any) => a + x.order_items.reduce((b: number, i: any) => b + i.qty, 0), 0);
  const pending = o.filter((x: any) => x.status === "dibayar").length;
  const byDay: Record<string, number> = {}; const top: Record<string, { qty: number; rev: number }> = {};
  o.forEach((x: any) => { const d = WIB_DAY(x.created_at); byDay[d] = (byDay[d] || 0) + x.total;
    x.order_items.forEach((i: any) => { top[i.product_name] ??= { qty: 0, rev: 0 }; top[i.product_name].qty += i.qty; top[i.product_name].rev += i.qty * i.price; }); });
  const chart = Object.entries(byDay).sort().slice(-30).map(([day, revenue]) => ({ day: day.slice(5), revenue }));
  const topList = Object.entries(top).sort((a, b) => b[1].qty - a[1].qty).slice(0, 5);
  const stats: [string, string | number][] = [["Pendapatan", rupiah(revenue)], ["Produk terjual", sold], ["Transaksi", o.length], ["Pelanggan", c.n], ["Produk", p.n], ["Perlu diproses", pending]];
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">{stats.map(([k, v]) => <div key={k} className="card"><p className="text-sm">{k}</p><p className="text-2xl font-bold">{v}</p></div>)}</div>
      {chart.length ? <SalesChart data={chart} /> : <p className="card">Belum ada penjualan yang terbayar.</p>}
      <div className="card"><b>Produk terlaris</b>{topList.map(([n, v]) => <p key={n}>{n} — {v.qty} terjual, {rupiah(v.rev)}</p>)}</div>
    </div>
  );
}
