import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { requireAdmin } from "@/lib/auth";
import { run } from "@/lib/db";
const clean = (b: any) => ({
  name: String(b.name || "").trim(), description: b.description || null, category_id: b.category_id ? Number(b.category_id) : null,
  price: Math.round(Number(b.price)), stock: Math.round(Number(b.stock)), image_url: b.image_url || null, active: b.active ? 1 : 0,
});
const bad = (p: any) => !p.name || !(p.price >= 0) || !(p.stock >= 0);
const deny = async () => ((await requireAdmin()) ? null : NextResponse.json({ error: "Forbidden" }, { status: 403 }));
export async function POST(req: Request) {
  const g = await deny(); if (g) return g;
  const p = clean(await req.json()); if (bad(p)) return NextResponse.json({ error: "Data produk tidak valid" }, { status: 400 });
  await run("insert into products(id,category_id,name,description,price,stock,image_url,active) values (?,?,?,?,?,?,?,?)", [randomUUID(), p.category_id, p.name, p.description, p.price, p.stock, p.image_url, p.active]);
  return NextResponse.json({ ok: true });
}
export async function PUT(req: Request) {
  const g = await deny(); if (g) return g;
  const b = await req.json(); const p = clean(b); if (bad(p)) return NextResponse.json({ error: "Data produk tidak valid" }, { status: 400 });
  await run("update products set category_id=?,name=?,description=?,price=?,stock=?,image_url=?,active=? where id=?", [p.category_id, p.name, p.description, p.price, p.stock, p.image_url, p.active, b.id]);
  return NextResponse.json({ ok: true });
}
export async function DELETE(req: Request) {
  const g = await deny(); if (g) return g;
  const { id } = await req.json();
  await run("update order_items set product_id=null where product_id=?", [id]); // riwayat pesanan tetap utuh (nama & harga tersimpan)
  await run("delete from products where id=?", [id]);
  return NextResponse.json({ ok: true });
}
