"use client";
import { useState } from "react";
import { readCart, writeCart } from "@/lib/cart";
export default function AddToCart({ p }: { p: { id: string; name: string; price: number; stock: number } }) {
  const [ok, setOk] = useState(false);
  return <button className="btn-gold" disabled={p.stock < 1} onClick={() => {
    const c = readCart(); const i = c.find((x) => x.id === p.id);
    if (i) i.qty = Math.min(i.qty + 1, p.stock); else c.push({ id: p.id, name: p.name, price: p.price, qty: 1 });
    writeCart(c); setOk(true); setTimeout(() => setOk(false), 1200);
  }}>{p.stock < 1 ? "Stok habis" : ok ? "Ditambahkan ✓" : "Tambah ke keranjang"}</button>;
}
