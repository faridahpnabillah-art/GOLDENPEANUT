# Golden Peanut — toko online kacang (Next.js, mandiri)

Tanpa Supabase. Lokal memakai file database otomatis; di Vercel memakai Turso (gratis).

## Jalankan di komputer (3 perintah)
```bash
npm install
npm run dev
# buka http://localhost:3000/register
```
Tidak perlu membuat `.env.local`. Database dibuat otomatis di `data/golden-peanut.db`, lengkap dengan 3 kategori,
4 produk contoh, 1 promo, dan akun admin.

**Akun admin awal:** `admin@goldenpeanut.id` / `admin12345` (ganti lewat `ADMIN_EMAIL` & `ADMIN_PASSWORD`
di `.env.local` SEBELUM database pertama kali dibuat; atau hapus folder `data/` lalu jalankan ulang).

Alur uji: daftar → pilih produk → keranjang → isi alamat → Buat pesanan → di "Pesanan Saya" klik **Bayar (simulasi)**
→ login admin → Dashboard, Data Pesanan (ubah status), Laporan (CSV).

## Upload ke GitHub
```bash
git init && git add . && git commit -m "Golden Peanut"
git branch -M main
git remote add origin https://github.com/USERNAME/golden-peanut.git
git push -u origin main
```
`.gitignore` sudah mencegah `node_modules`, `.env*`, dan file database ikut terunggah.

## Deploy ke Vercel
**Penting:** Vercel tidak menyimpan file permanen, jadi database file lokal TIDAK bisa dipakai di sana. Pakai Turso:
1. Daftar di https://turso.tech → buat database → salin **URL** (`libsql://...`) dan buat **token**.
2. Vercel → Add New Project → pilih repo GitHub ini.
3. Environment Variables (Settings): `DATABASE_URL`, `DATABASE_AUTH_TOKEN`, `AUTH_SECRET` (acak panjang),
   `ADMIN_EMAIL`, `ADMIN_PASSWORD` (WAJIB diganti, jangan pakai default).
4. Deploy. Tabel dan data contoh dibuat otomatis saat halaman pertama dibuka.

## Pembayaran Midtrans asli (opsional)
Isi `MIDTRANS_SERVER_KEY` dan `NEXT_PUBLIC_MIDTRANS_CLIENT_KEY` (kunci Sandbox dulu). Tombol simulasi otomatis mati.
Notification URL di dashboard Midtrans: `https://DOMAIN-ANDA/api/midtrans/webhook`.
Di localhost webhook tidak terjangkau; pakai tombol **Cek status pembayaran** di "Pesanan Saya".

## Belum ada
Reset password, upload foto (saat ini URL), ongkos kirim, daftar pelanggan di admin, ekspor PDF, pagination.
