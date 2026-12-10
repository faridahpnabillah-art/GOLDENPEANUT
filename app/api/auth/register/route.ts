import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { randomUUID } from "crypto";
import { cookies } from "next/headers";
import { one, run } from "@/lib/db";
import { COOKIE, cookieOpts, signSession } from "@/lib/session";
export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  const name = String(b.name || "").trim(), email = String(b.email || "").trim().toLowerCase(), phone = String(b.phone || "").trim(), pw = String(b.password || "");
  if (!name) return NextResponse.json({ error: "Nama wajib diisi." }, { status: 400 });
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return NextResponse.json({ error: "Email tidak valid." }, { status: 400 });
  if (!/^[0-9+\-\s]{8,16}$/.test(phone)) return NextResponse.json({ error: "Nomor telepon tidak valid." }, { status: 400 });
  if (pw.length < 8) return NextResponse.json({ error: "Password minimal 8 karakter." }, { status: 400 });
  if (await one("select 1 from users where email=?", [email])) return NextResponse.json({ error: "Email sudah terdaftar." }, { status: 409 });
  const id = randomUUID();
  // role selalu 'customer'; admin hanya dibuat dari ADMIN_EMAIL/ADMIN_PASSWORD
  await run("insert into users(id,email,password_hash,full_name,phone) values (?,?,?,?,?)", [id, email, await bcrypt.hash(pw, 10), name, phone]);
  cookies().set(COOKIE, await signSession(id), cookieOpts);
  return NextResponse.json({ ok: true });
}
