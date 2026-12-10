"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
export default function Taxonomy({ categories, promos }: { categories: any[]; promos: any[] }) {
  const r = useRouter(); const [msg, setMsg] = useState("");
  async function call(url: string, method: string, body: any) {
    const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const j = await res.json().catch(() => ({})); setMsg(res.ok ? "" : j.error || "Gagal."); if (res.ok) r.refresh(); return res.ok;
  }
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="card space-y-3"><h2 className="font-bold">Kategori</h2>
        <form className="flex gap-2" onSubmit={async (e) => { e.preventDefault(); const f = e.currentTarget; const n = new FormData(f).get("name"); if (await call("/api/admin/categories", "POST", { name: n })) f.reset(); }}>
          <input name="name" className="input" placeholder="Nama kategori" required /><button className="btn">Tambah</button></form>
        {categories.map((c) => <p key={c.id} className="flex justify-between">{c.name}<button className="underline" onClick={() => confirm(`Hapus kategori ${c.name}?`) && call("/api/admin/categories", "DELETE", { id: c.id })}>Hapus</button></p>)}
      </div>
      <div className="card space-y-3"><h2 className="font-bold">Promo (tampil di beranda)</h2>
        <form className="space-y-2" onSubmit={async (e) => { e.preventDefault(); const f = e.currentTarget; const d = new FormData(f); if (await call("/api/admin/promotions", "POST", { title: d.get("title"), description: d.get("description") })) f.reset(); }}>
          <input name="title" className="input" placeholder="Judul promo" required /><input name="description" className="input" placeholder="Keterangan" /><button className="btn">Tambah promo</button></form>
        {promos.map((p) => <p key={p.id} className="flex justify-between"><span><b>{p.title}</b> {p.description}</span><button className="underline" onClick={() => call("/api/admin/promotions", "DELETE", { id: p.id })}>Hapus</button></p>)}
      </div>
      {msg && <p className="text-red-700">{msg}</p>}
    </div>
  );
}
