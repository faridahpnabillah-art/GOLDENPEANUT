import { cookies } from "next/headers";
import { one } from "./db";
import { COOKIE, verifySession } from "./session";
export async function currentUser() {
  const id = await verifySession(cookies().get(COOKIE)?.value);
  if (!id) return null;
  return one("select id,email,full_name,phone,role from users where id=?", [id]);
}
export async function requireAdmin() {
  const u = await currentUser();
  return u && u.role === "admin" ? u : null;
}
export const rupiah = (n: number) => "Rp " + Number(n || 0).toLocaleString("id-ID");
export const WIB_DAY = (iso: string) => new Date(iso).toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
