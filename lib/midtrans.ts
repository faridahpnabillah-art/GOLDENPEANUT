import crypto from "crypto";
import { one, run } from "./db";
import { cancelUnpaid, markPaid, notify } from "./orders";

export const midtransOn = () => !!process.env.MIDTRANS_SERVER_KEY;
const prod = () => process.env.MIDTRANS_IS_PRODUCTION === "true";
const auth = () => "Basic " + Buffer.from(process.env.MIDTRANS_SERVER_KEY + ":").toString("base64");

export async function createSnapToken(order: { code: string; total: number }, user: any) {
  const res = await fetch(`https://app${prod() ? "" : ".sandbox"}.midtrans.com/snap/v1/transactions`, {
    method: "POST", headers: { Accept: "application/json", "Content-Type": "application/json", Authorization: auth() },
    body: JSON.stringify({
      transaction_details: { order_id: order.code, gross_amount: order.total },
      customer_details: { first_name: user.full_name || "Pelanggan", email: user.email, phone: user.phone || undefined },
      enabled_payments: ["bank_transfer", "gopay", "shopeepay", "qris", "other_qris"],
      expiry: { unit: "hour", duration: 24 },
    }),
  });
  const j: any = await res.json().catch(() => ({}));
  if (!res.ok || !j.token) throw new Error((j.error_messages || [j.status_message || "Midtrans menolak permintaan"]).join(", "));
  return j.token as string;
}

export async function fetchStatus(code: string) {
  const res = await fetch(`https://api${prod() ? "" : ".sandbox"}.midtrans.com/v2/${encodeURIComponent(code)}/status`, { headers: { Accept: "application/json", Authorization: auth() } });
  return res.json();
}

export function validSignature(b: any) {
  const expected = crypto.createHash("sha512").update(String(b.order_id) + b.status_code + b.gross_amount + process.env.MIDTRANS_SERVER_KEY).digest("hex");
  return expected === b.signature_key;
}

// Dipakai webhook (setelah cek tanda tangan) dan tombol "Cek status".
export async function applyStatus(b: any) {
  const order = await one("select id,user_id,total,status from orders where code=?", [b.order_id]);
  if (!order) return { ok: true };
  if (Math.round(Number(b.gross_amount)) !== order.total) return { ok: false, error: "amount mismatch" };
  const t = b.transaction_status;
  if (t === "settlement" || (t === "capture" && b.fraud_status === "accept")) await markPaid(b.order_id, b.payment_type);
  else if (t === "expire" || ["deny", "cancel", "failure"].includes(t)) {
    if (await cancelUnpaid(order.id, t === "expire" ? "expired" : "failed"))
      await notify(order.user_id, `Pembayaran pesanan ${b.order_id} ${t === "expire" ? "kedaluwarsa" : "gagal"}.`);
  } else await run("update orders set payment_method=? where code=?", [b.payment_type ?? null, b.order_id]);
  return { ok: true };
}
