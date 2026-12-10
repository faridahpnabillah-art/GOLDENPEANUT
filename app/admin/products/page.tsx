import { all } from "@/lib/db";
import ProductManager from "@/components/ProductManager";
export const dynamic = "force-dynamic";
export default async function Page() {
  const [p, c] = await Promise.all([all("select * from products order by created_at desc"), all("select * from categories order by name")]);
  return <ProductManager products={p} categories={c} />;
}
