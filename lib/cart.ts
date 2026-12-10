"use client";
import { useEffect, useState } from "react";
export type CartItem = { id: string; name: string; price: number; qty: number };
const KEY = "gp_cart";
export function readCart(): CartItem[] { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; } }
export function writeCart(c: CartItem[]) { localStorage.setItem(KEY, JSON.stringify(c)); window.dispatchEvent(new Event("cart")); }
// `ready` false sampai keranjang terbaca, supaya tidak berkedip "Keranjang kosong".
export function useCart() {
  const [items, set] = useState<CartItem[]>([]); const [ready, setReady] = useState(false);
  useEffect(() => { const f = () => { set(readCart()); setReady(true); }; f(); window.addEventListener("cart", f); return () => window.removeEventListener("cart", f); }, []);
  return { items, ready };
}
