import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { run } from "@/lib/db";
export async function POST(req: Request) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const b = await req.json(); const title = String(b.title || "").trim();
  if (!title) return NextResponse.json({ error: "Judul promo kosong" }, { status: 400 });
  await run("insert into promotions(title,description) values (?,?)", [title, b.description || null]);
  return NextResponse.json({ ok: true });
}
export async function DELETE(req: Request) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  await run("delete from promotions where id=?", [(await req.json()).id]);
  return NextResponse.json({ ok: true });
}
