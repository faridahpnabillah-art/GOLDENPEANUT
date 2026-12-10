import OrdersTable from "@/components/OrdersTable";
import { ordersWithItems } from "@/lib/orders";
export const dynamic = "force-dynamic";
export default async function Page() { return <OrdersTable orders={await ordersWithItems()} />; }
