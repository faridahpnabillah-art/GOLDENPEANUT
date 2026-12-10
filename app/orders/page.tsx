import { redirect } from "next/navigation";
import { currentUser, rupiah } from "@/lib/auth";
import { all } from "@/lib/db";
import { ordersWithItems } from "@/lib/orders";
import { midtransOn } from "@/lib/midtrans";
import PayButtons from "@/components/PayButtons";
export const dynamic = "force-dynamic";
const L: Record<string, string> = { menunggu_pembayaran: "Menunggu pembayaran", dibayar: "Pembayaran berhasil", diproses: "Diproses", dikirim: "Dikirim", selesai: "Selesai", dibatalkan: "Dibatalkan" };
export default async function Orders() {
  const u = await currentUser(); if (!u) redirect("/login?next=/orders");
  const [orders, notifs] = await Promise.all([
    ordersWithItems("o.user_id=?", [u.id]),
    all("select * from notifications where user_id=? order by created_at desc limit 5", [u.id]),
  ]);
  const live = midtransOn();
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Pesanan saya</h1>
      {!live && <p className="card text-sm">Mode simulasi: pembayaran belum memakai Midtrans, jadi tombol “Bayar (simulasi)” langsung menandai pesanan lunas.</p>}
      {!!notifs.length && <div className="card"><b>Notifikasi</b>{notifs.map((n: any) => <p key={n.id} className="text-sm">{n.message}</p>)}</div>}
      {!orders.length && <p>Anda belum punya pesanan.</p>}
      {orders.map((o: any) => (
        <div key={o.id} className="card">
          <div className="flex justify-between"><b>{o.code}</b><span>{L[o.status]}</span></div>
          <p className="text-sm">{new Date(o.created_at).toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })} · pembayaran: {o.payment_status} {o.payment_method ?? ""}</p>
          <ul className="my-2 text-sm">{o.order_items.map((i: any) => <li key={i.id}>{i.product_name} × {i.qty}</li>)}</ul>
          <b>{rupiah(o.total)}</b>
          {o.status === "menunggu_pembayaran" && <PayButtons code={o.code} token={o.snap_token} live={live} />}
        </div>))}
    </div>
  );
}
