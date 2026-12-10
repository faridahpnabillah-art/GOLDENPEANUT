"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
export default function Login() {
  const r = useRouter(); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const [email, setEmail] = useState(""); const [pw, setPw] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr(""); setBusy(true);
    const res = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password: pw }) });
    const j = await res.json().catch(() => ({})); setBusy(false);
    if (!res.ok) return setErr(j.error || "Gagal masuk.");
    const next = new URLSearchParams(window.location.search).get("next");
    r.push(next && next.startsWith("/") ? next : j.role === "admin" ? "/admin" : "/products"); r.refresh();
  }
  return (
    <form onSubmit={submit} className="card mx-auto mt-10 max-w-sm space-y-3">
      <h1 className="text-2xl font-bold">Masuk</h1>
      <input className="input" type="email" placeholder="Email" required value={email} onChange={(e) => setEmail(e.target.value)} />
      <input className="input" type="password" placeholder="Password" required value={pw} onChange={(e) => setPw(e.target.value)} />
      {err && <p className="text-red-700">{err}</p>}
      <button className="btn w-full" disabled={busy}>{busy ? "Memproses…" : "Masuk"}</button>
      <p className="text-sm">Belum punya akun? <Link className="underline" href="/register">Daftar</Link></p>
    </form>
  );
}
