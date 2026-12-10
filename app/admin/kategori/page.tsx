import { all } from "@/lib/db";
import Taxonomy from "@/components/Taxonomy";
export const dynamic = "force-dynamic";
export default async function Page() {
  const [c, p] = await Promise.all([all("select * from categories order by name"), all("select * from promotions order by id desc")]);
  return <Taxonomy categories={c} promos={p} />;
}
