import "./globals.css";
import Script from "next/script";
import Nav from "@/components/Nav";
import { currentUser } from "@/lib/auth";
export const metadata = { title: "Golden Peanut" };
export const dynamic = "force-dynamic";
export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const u = await currentUser();
  const key = process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY;
  const snap = process.env.NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION === "true" ? "https://app.midtrans.com/snap/snap.js" : "https://app.sandbox.midtrans.com/snap/snap.js";
  return (
    <html lang="id"><body>
      <Nav role={u?.role ?? null} />
      <main className="mx-auto max-w-6xl p-4">{children}</main>
      {key && <Script src={snap} data-client-key={key} strategy="afterInteractive" />}
    </body></html>
  );
}
