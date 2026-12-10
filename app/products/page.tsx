import { all } from "@/lib/db";
import { rupiah } from "@/lib/auth";
import AddToCart from "@/components/AddToCart";
export const dynamic = "force-dynamic";
export default async function Products({ searchParams }: { searchParams: { q?: string; cat?: string } }) {
  const cats = await all("select * from categories order by name");
  const where = ["p.active=1"]; const args: any[] = [];
  if (searchParams.q) { where.push("p.name like ?"); args.push(`%${searchParams.q}%`); }
  if (searchParams.cat) { where.push("p.category_id=?"); args.push(Number(searchParams.cat)); }
  const products = await all(`select p.*, c.name as category from products p left join categories c on c.id=p.category_id where ${where.join(" and ")} order by p.name`, args);
  return (
    <div className="space-y-4">
      <form className="flex gap-2">
        <input name="q" defaultValue={searchParams.q} className="input" placeholder="Cari produk" />
        <select name="cat" defaultValue={searchParams.cat} className="input max-w-48">
          <option value="">Semua kategori</option>{cats.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <button className="btn">Cari</button>
      </form>
      {!products.length && <p>Belum ada produk yang cocok.</p>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((p: any) => (
          <div key={p.id} className="card space-y-2">
            {p.image_url && <img src={p.image_url} alt={p.name} className="h-40 w-full rounded object-cover" />}
            <h2 className="font-bold">{p.name}</h2><p className="text-sm">{p.category}</p>
            <p className="text-sm">{p.description}</p>
            <p className="font-semibold">{rupiah(p.price)} <span className="text-sm font-normal">· stok {p.stock}</span></p>
            <AddToCart p={{ id: p.id, name: p.name, price: p.price, stock: p.stock }} />
          </div>))}
      </div>
    </div>
  );
}
