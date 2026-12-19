import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Package, AlertTriangle, Store as StoreIcon, DollarSign, ClipboardList, ShoppingBag } from "lucide-react";
import { api, formatMoney } from "../../lib/api";
import AdminLayout from "../../components/AdminLayout";
import { useAuth } from "../../lib/auth";

const Card = ({ icon: Icon, label, value, hint, color = "text-leonel-blue-deep", testid }) => (
  <div className="rounded-xl bg-white border border-leonel-line p-5" data-testid={testid}>
    <div className="flex items-center justify-between">
      <div className="text-xs uppercase tracking-[0.2em] text-leonel-slate font-bold">{label}</div>
      <Icon className={color} size={20} />
    </div>
    <div className="mt-2 font-display font-black text-3xl text-leonel-ink">{value}</div>
    {hint && <div className="mt-1 text-xs text-leonel-slate">{hint}</div>}
  </div>
);

export default function VendorDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [today, setToday] = useState(null);
  const [orders, setOrders] = useState([]);
  const [stores, setStores] = useState([]);

  useEffect(() => {
    api.get("/admin/stores").then((r) => setStores(r.data || []));
  }, []);

  useEffect(() => {
    const load = () => {
      api.get("/admin/stats").then((r) => setStats(r.data)).catch(() => {});
      api.get("/admin/finanzas", { params: { period: "today" } }).then((r) => setToday(r.data)).catch(() => {});
      api.get("/admin/orders").then((r) => setOrders((r.data || []).slice(0, 12))).catch(() => {});
    };
    load();
    const t = setInterval(load, 6000);
    return () => clearInterval(t);
  }, []);

  const myStore = stores.find((s) => s.id === user?.store_id);
  const myStoreToday = today?.by_store?.[user?.store_id] || 0;
  const myCount = today?.by_store_count?.[user?.store_id] || 0;

  return (
    <AdminLayout>
      <div>
        <h1 className="font-display font-black text-3xl">Hola, {user?.name?.split(" ")[0] || "Vendedor"}</h1>
        <p className="text-leonel-slate inline-flex items-center gap-1.5"><StoreIcon size={14} /> {myStore?.location || "Tu local"} · {myStore?.active ? <span className="text-emerald-600 font-bold">Abierto</span> : <span className="text-leonel-red font-bold">Cerrado</span>}</p>
      </div>

      <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card testid="vstat-pending" icon={ClipboardList} label="Pedidos en línea" value={stats?.pending_orders ?? "—"} color="text-leonel-red" />
        <Card testid="vstat-apartados" icon={ShoppingBag} label="Apartados" value={stats?.apartados ?? "—"} color="text-leonel-yellow" />
        <Card testid="vstat-revenue" icon={DollarSign} label="Ventas hoy" value={formatMoney(myStoreToday)} hint={`${myCount} entregas`} />
        <Card testid="vstat-products" icon={Package} label="Productos en mi local" value={stats?.products_count ?? "—"} />
        <Card testid="vstat-low" icon={AlertTriangle} label="Stock bajo (<5)" value={stats?.low_stock ?? "—"} color="text-amber-600" />
        <Card testid="vstat-today-count" icon={ClipboardList} label="Pedidos entregados hoy" value={today?.total_count ?? "—"} />
        <Card testid="vstat-revenue-total" icon={DollarSign} label="Ingresos totales hoy" value={formatMoney(today?.total_revenue || 0)} hint="Caja del día" />
      </div>

      <h2 className="font-display font-black text-2xl mt-10">Historial reciente</h2>
      <div className="mt-3 overflow-x-auto rounded-xl border border-leonel-line bg-white">
        <table className="w-full text-sm">
          <thead className="bg-leonel-cream text-left">
            <tr>
              <th className="p-3 font-bold">Folio</th>
              <th className="p-3 font-bold">Cliente</th>
              <th className="p-3 font-bold">Tipo</th>
              <th className="p-3 font-bold">Items</th>
              <th className="p-3 font-bold text-right">Total</th>
              <th className="p-3 font-bold">Estado</th>
            </tr>
          </thead>
          <tbody>
            {orders.length === 0 && <tr><td colSpan={6} className="p-6 text-center text-leonel-slate">Sin pedidos.</td></tr>}
            {orders.map((o) => (
              <tr key={o.id} className="border-t border-leonel-line" data-testid={`vorder-${o.id}`}>
                <td className="p-3 font-mono text-xs">{o.id.slice(0, 8)}</td>
                <td className="p-3">{o.customer_name}</td>
                <td className="p-3"><span className={`text-[10px] font-bold rounded-full px-2 py-0.5 ${o.order_type === "piso" ? "bg-emerald-100 text-emerald-700" : "bg-leonel-blue-soft text-leonel-blue-deep"}`}>{o.order_type === "piso" ? "Piso" : "Línea"}</span></td>
                <td className="p-3 text-xs text-leonel-slate line-clamp-1 max-w-xs">{o.items.map((i) => `${i.qty}× ${i.name}`).join(", ")}</td>
                <td className="p-3 text-right font-bold">{formatMoney(o.total)}</td>
                <td className="p-3"><span className="text-xs font-bold uppercase">{o.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-6 grid lg:grid-cols-2 gap-4">
        <Link to="/vendedor/inventario" data-testid="vquick-inv" className="rounded-2xl bg-leonel-blue text-white p-6 hover:bg-leonel-blue-deep transition-colors">
          <div className="font-display font-black text-2xl">Inventario</div>
          <p className="text-white/80 text-sm">Edita stock y precios de tu local.</p>
        </Link>
        <button onClick={() => alert('Para registrar venta en piso, usa el panel de admin (Pedidos > Venta en piso). En tu siguiente versión podrás hacerlo desde aquí.')} className="rounded-2xl bg-leonel-yellow text-leonel-ink p-6 text-left hover:brightness-95 transition" data-testid="vquick-piso">
          <div className="font-display font-black text-2xl">Venta en piso</div>
          <p className="text-leonel-ink/80 text-sm">Registra ventas a clientes físicos.</p>
        </button>
      </div>
    </AdminLayout>
  );
}
