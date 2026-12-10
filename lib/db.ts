import { createClient, type Client, type Transaction } from "@libsql/client";
import bcrypt from "bcryptjs";
import { randomUUID } from "crypto";
import fs from "fs";
import path from "path";

const g = globalThis as any;

function client(): Client {
  if (g.__gp_client) return g.__gp_client;
  let url = process.env.DATABASE_URL;
  if (!url) {
    if (process.env.VERCEL)
      throw new Error("DATABASE_URL belum diisi. Di Vercel file database lokal tidak tersimpan; pakai Turso (lihat README).");
    fs.mkdirSync(path.join(process.cwd(), "data"), { recursive: true });
    url = "file:" + path.join(process.cwd(), "data", "golden-peanut.db");
  }
  g.__gp_client = createClient({ url, authToken: process.env.DATABASE_AUTH_TOKEN || undefined });
  return g.__gp_client;
}

const SCHEMA = `
create table if not exists users (
  id text primary key, email text unique not null collate nocase, password_hash text not null,
  full_name text not null, phone text, role text not null default 'customer' check (role in ('customer','admin')),
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')));
create table if not exists categories (id integer primary key autoincrement, name text unique not null);
create table if not exists products (
  id text primary key, category_id integer, name text not null, description text,
  price integer not null check (price >= 0), stock integer not null default 0 check (stock >= 0),
  image_url text, active integer not null default 1,
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')));
create table if not exists orders (
  id text primary key, code text unique not null, user_id text not null, total integer not null,
  shipping_address text not null,
  status text not null default 'menunggu_pembayaran'
    check (status in ('menunggu_pembayaran','dibayar','diproses','dikirim','selesai','dibatalkan')),
  payment_status text not null default 'pending', payment_method text, snap_token text,
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')));
create table if not exists order_items (
  id text primary key, order_id text not null, product_id text,
  product_name text not null, price integer not null, qty integer not null);
create table if not exists promotions (id integer primary key autoincrement, title text not null, description text, active integer not null default 1);
create table if not exists notifications (
  id text primary key, user_id text not null, message text not null,
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')));
create index if not exists idx_orders_user on orders(user_id);
create index if not exists idx_items_order on order_items(order_id);
create index if not exists idx_notif_user on notifications(user_id);
`;

async function init(c: Client) {
  await c.executeMultiple(SCHEMA);
  const n = (await c.execute("select count(*) as n from users")).rows[0][0] as number;
  if (n === 0) {
    const email = (process.env.ADMIN_EMAIL || "admin@goldenpeanut.id").toLowerCase();
    const hash = await bcrypt.hash(process.env.ADMIN_PASSWORD || "admin12345", 10);
    await c.execute({ sql: "insert into users(id,email,password_hash,full_name,role) values (?,?,?,?, 'admin')", args: [randomUUID(), email, hash, "Admin Golden Peanut"] });
  }
  const k = (await c.execute("select count(*) as n from categories")).rows[0][0] as number;
  if (k === 0) {
    await c.batch([
      "insert into categories(name) values ('Kacang Tanah'),('Kacang Mete'),('Almond')",
      { sql: "insert into products(id,category_id,name,description,price,stock) values (?,1,'Kacang Tanah Panggang 250g','Gurih, dipanggang tanpa minyak.',25000,50)", args: [randomUUID()] },
      { sql: "insert into products(id,category_id,name,description,price,stock) values (?,1,'Kacang Bawang 250g','Renyah dengan bawang putih.',27000,40)", args: [randomUUID()] },
      { sql: "insert into products(id,category_id,name,description,price,stock) values (?,2,'Mete Panggang 200g','Mete utuh pilihan, panggang manual.',65000,30)", args: [randomUUID()] },
      { sql: "insert into products(id,category_id,name,description,price,stock) values (?,3,'Almond Panggang 200g','Almond utuh tanpa garam.',72000,25)", args: [randomUUID()] },
      "insert into promotions(title,description) values ('Gratis kemasan hadiah','Untuk semua pesanan bulan ini.')",
    ], "write");
  }
}

export async function db(): Promise<Client> {
  const c = client();
  if (!g.__gp_ready) g.__gp_ready = init(c).catch((e) => { g.__gp_ready = undefined; throw e; });
  await g.__gp_ready;
  return c;
}

const toObjs = (r: any) => r.rows.map((row: any) => Object.fromEntries(r.columns.map((col: string, i: number) => [col, row[i]])));
export async function all(sql: string, args: any[] = []): Promise<any[]> { return toObjs(await (await db()).execute({ sql, args })); }
export async function one(sql: string, args: any[] = []): Promise<any | null> { return (await all(sql, args))[0] ?? null; }
export async function run(sql: string, args: any[] = []): Promise<number> { return (await (await db()).execute({ sql, args })).rowsAffected; }

export async function tx<T>(fn: (t: Transaction) => Promise<T>): Promise<T> {
  const t = await (await db()).transaction("write");
  try { const v = await fn(t); await t.commit(); return v; }
  catch (e) { await t.rollback(); throw e; }
  finally { t.close(); }
}
