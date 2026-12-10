"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
export default function PayButtons({ code, token, live }: { code: string; token: string | null; live: boolean }) {
  const r = useRouter(); const [msg, setMsg] = useState(""); const [busy, setBusy] = useState(false);
  async function post(path: string) {
    setBusy(true); setMsg("");
    const res = await fetch(`/api/orders/${code}/${path}`, { method: "POST" }); const j = await res.json().catch(() => ({}));
    setBusy(false); if (!res.ok) setMsg(j.error || "Gagal."); else r.refresh();
  }
  const snap = () => (window as any).snap?.pay(token, { onSuccess: () => post("sync"), onPending: () => r.refresh(), onClose: () => r.refresh(), onError: () => r.refresh() });
  return (
    <div className="mt-3 flex flex-wrap items-center gap-3">
      {live ? <>
        {token && <button className="btn-gold" disabled={busy} onClick={snap}>Bayar</button>}
        <button className="underline" disabled={busy} onClick={() => post("sync")}>Cek status pembayaran</button>
      </> : <button className="btn-gold" disabled={busy} onClick={() => post("simulate-pay")}>Bayar (simulasi)</button>}
      <button className="underline" disabled={busy} onClick={() => confirm("Batalkan pesanan ini?") && post("cancel")}>Batalkan</button>
      {msg && <span className="text-sm text-red-700">{msg}</span>}
    </div>
  );
}
