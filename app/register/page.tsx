"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
export default function Register() {
  const r = useRouter(); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setErr("");
    const f = new FormData(e.currentTarget); const v = (k: string) => String(f.get(k) || "").trim();
    if (v("password").length < 8) return setErr("Password minimal 8 karakter.");
    if (v("password") !== v("confirm")) return setErr("Konfirmasi password tidak sama.");
    setBusy(true);
    const res = await fetch("/api/auth/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: v("name"), email: v("email"), phone: v("phone"), password: v("password") }) });
    const j = await res.json().catch(() => ({})); setBusy(false);
    if (!res.ok) return setErr(j.error || "Gagal mendaftar.");
    r.push("/products"); r.refresh(); // langsung masuk, tanpa konfirmasi email
  }
  return (
    <form onSubmit={submit} className="card mx-auto mt-10 max-w-sm space-y-3">
      <h1 className="text-2xl font-bold">Daftar pelanggan</h1>
      <input name="name" className="input" placeholder="Nama lengkap" required />
      <input name="email" type="email" className="input" placeholder="Email" required />
      <input name="phone" className="input" placeholder="Nomor telepon" required />
      <input name="password" type="password" className="input" placeholder="Password (min. 8 karakter)" required />
      <input name="confirm" type="password" className="input" placeholder="Konfirmasi password" required />
      {err && <p className="text-red-700">{err}</p>}
      <button className="btn w-full" disabled={busy}>{busy ? "Memproses…" : "Buat akun"}</button>
      <p className="text-sm">Sudah punya akun? <Link className="underline" href="/login">Masuk</Link></p>
    </form>
  );
}
