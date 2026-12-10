// Dipakai juga oleh middleware (Edge): jangan impor database di sini.
import { SignJWT, jwtVerify } from "jose";
export const COOKIE = "gp_session";
function secret() {
  const s = process.env.AUTH_SECRET;
  if (!s) {
    if (process.env.VERCEL) throw new Error("AUTH_SECRET belum diisi di Environment Variables Vercel.");
    return new TextEncoder().encode("kunci-lokal-hanya-untuk-pengembangan-ganti-di-produksi");
  }
  return new TextEncoder().encode(s);
}
export const signSession = (id: string) => new SignJWT({}).setSubject(id).setProtectedHeader({ alg: "HS256" }).setExpirationTime("7d").sign(secret());
export async function verifySession(token?: string | null) {
  if (!token) return null;
  try { return (await jwtVerify(token, secret())).payload.sub ?? null; } catch { return null; }
}
export const cookieOpts = { httpOnly: true, sameSite: "lax" as const, secure: !!process.env.VERCEL, path: "/", maxAge: 60 * 60 * 24 * 7 };
