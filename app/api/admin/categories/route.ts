import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { run } from "@/lib/db";
export async function POST(req: Request) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const name = String((await req.json()).name || "").trim();
  if (!name) return NextResponse.json({ error: "Nama kategori kosong" }, { status: 400 });
  try { await run("insert into categories(name) values (?)", [name]); } catch { return NextResponse.json({ error: "Kategori sudah ada" }, { status: 409 }); }
  return NextResponse.json({ ok: true });
}
export async function DELETE(req: Request) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await req.json();
  await run("update products set category_id=null where category_id=?", [id]);
  await run("delete from categories where id=?", [id]);
  return NextResponse.json({ ok: true });
}
