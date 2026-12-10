import { randomUUID } from "crypto";
import { all, one, run, tx } from "./db";

export async function createOrder(userId: string, items: { id: string; qty: number }[], address: string) {
  const merged = new Map<string, number>();
  for (const i of items) {
    const q = Math.floor(Number(i.qty));
    if (!i.id || !(q >= 1)) throw new Error("Jumlah produk tidak valid");
    merged.set(i.id, (merged.get(i.id) || 0) + q);
  }
  return tx(async (t) => {
    const id = randomUUID();
    const code = "GP-" + new Date().toISOString().slice(2, 10).replace(/-/g, "") + "-" + randomUUID().replace(/-/g, "").slice(0, 6).toUpperCase();
    let total = 0; const lines: any[] = [];
    for (const [pid, qty] of merged) {
      // Harga & stok selalu dibaca dari database, bukan dari data kiriman klien.
      const p = (await t.execute({ sql: "select id,name,price from products where id=? and active=1", args: [pid] })).rows[0];
      if (!p) throw new Error("Ada produk yang sudah tidak tersedia");
      const u = await t.execute({ sql: "update products set stock=stock-? where id=? and stock>=?", args: [qty, pid, qty] });
      if (!u.rowsAffected) throw new Error(`Stok "${p.name}" tidak cukup`);
      total += Number(p.price) * qty; lines.push([randomUUID(), id, pid, p.name, p.price, qty]);
    }
    await t.execute({ sql: "insert into orders(id,code,user_id,total,shipping_address) values (?,?,?,?,?)", args: [id, code, userId, total, address] });
    for (const l of lines) await t.execute({ sql: "insert into order_items(id,order_id,product_id,product_name,price,qty) values (?,?,?,?,?,?)", args: l });
    return { id, code, total };
  });
}

// Batalkan pesanan yang belum dibayar dan kembalikan stok.
export async function cancelUnpaid(orderId: string, paymentStatus = "failed") {
  return tx(async (t) => {
    const o = (await t.execute({ sql: "select status from orders where id=?", args: [orderId] })).rows[0];
    if (!o || o.status !== "menunggu_pembayaran") return false;
    const items = (await t.execute({ sql: "select product_id,qty from order_items where order_id=?", args: [orderId] })).rows;
    for (const i of items) if (i.product_id) await t.execute({ sql: "update products set stock=stock+? where id=?", args: [i.qty, i.product_id] });
    await t.execute({ sql: "update orders set status='dibatalkan', payment_status=? where id=?", args: [paymentStatus, orderId] });
    return true;
  });
}

export async function markPaid(code: string, method: string | null) {
  const n = await run("update orders set status='dibayar', payment_status='success', payment_method=? where code=? and status='menunggu_pembayaran'", [method, code]);
  if (n) {
    const o = await one("select user_id from orders where code=?", [code]);
    await notify(o.user_id, `Pembayaran pesanan ${code} berhasil.`);
  }
  return n > 0;
}
export const notify = (userId: string, message: string) => run("insert into notifications(id,user_id,message) values (?,?,?)", [randomUUID(), userId, message]);

export async function ordersWithItems(where = "1=1", args: any[] = []) {
  const orders = await all(`select o.*, u.full_name from orders o left join users u on u.id=o.user_id where ${where} order by o.created_at desc`, args);
  if (!orders.length) return orders;
  const items = await all(`select * from order_items where order_id in (${orders.map(() => "?").join(",")})`, orders.map((o) => o.id));
  return orders.map((o) => ({ ...o, order_items: items.filter((i) => i.order_id === o.id) }));
}
