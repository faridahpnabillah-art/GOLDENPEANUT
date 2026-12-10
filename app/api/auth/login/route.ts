import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { one } from "@/lib/db";
import { COOKIE, cookieOpts, signSession } from "@/lib/session";
export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  const u = await one("select id,password_hash,role from users where email=?", [String(b.email || "").trim().toLowerCase()]);
  if (!u || !(await bcrypt.compare(String(b.password || ""), u.password_hash))) return NextResponse.json({ error: "Email atau password salah." }, { status: 401 });
  cookies().set(COOKIE, await signSession(u.id), cookieOpts);
  return NextResponse.json({ ok: true, role: u.role });
}
