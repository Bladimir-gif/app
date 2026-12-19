import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ClipboardList, ShoppingBag, Users, Ticket, AlertTriangle, DollarSign } from "lucide-react";
import { api, formatMoney } from "../../lib/api";
import AdminLayout from "../../components/AdminLayout";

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

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const load = () => api.get("/admin/stats").then((r) => setStats(r.data)).catch(() => {});
    load();
    const t = setInterval(load, 6000);
    return () => clearInterval(t);
  }, []);

  return (
    <AdminLayout pendingCount={stats?.pending_orders || 0}>
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <h1 className="font-display font-black text-3xl sm:text-4xl">Panel principal</h1>
          <p className="text-leonel-slate">Vista general del negocio en tiempo real.</p>
        </div>
        <Link
          to="/admin/pedidos"
          data-testid="dash-pedidos-cta"
          className="rounded-full bg-leonel-red px-5 py-2.5 text-white font-bold hover:bg-leonel-red/90 inline-flex items-center gap-2"
        >
          <ClipboardList size={16} /> Ver pedidos {stats?.pending_orders ? `(${stats.pending_orders})` : ""}
        </Link>
      </div>

      <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card testid="stat-pending" icon={ClipboardList} label="Pedidos pendientes" value={stats?.pending_orders ?? "—"} color="text-leonel-red" />
        <Card testid="stat-accepted" icon={ClipboardList} label="En preparación" value={stats?.accepted_orders ?? "—"} />
        <Card testid="stat-revenue" icon={DollarSign} label="Ventas entregadas" value={formatMoney(stats?.revenue_total ?? 0)} hint={`${stats?.delivered_orders ?? 0} pedidos`} />
        <Card testid="stat-customers" icon={Users} label="Clientes registrados" value={stats?.customers_count ?? "—"} />
        <Card testid="stat-products" icon={ShoppingBag} label="Productos activos" value={stats?.products_count ?? "—"} />
        <Card testid="stat-low-stock" icon={AlertTriangle} label="Stock bajo (<5)" value={stats?.low_stock ?? "—"} color="text-amber-600" />
        <Card testid="stat-raffles" icon={Ticket} label="Rifas activas" value={stats?.active_raffles ?? "—"} color="text-leonel-yellow" />
      </div>

      <div className="mt-8 grid lg:grid-cols-2 gap-4">
        <Link to="/admin/inventario" data-testid="quick-inventario" className="rounded-2xl bg-leonel-blue text-white p-6 hover:bg-leonel-blue-deep transition-colors">
          <div className="font-display font-black text-2xl">Inventario</div>
          <p className="text-white/80 text-sm">Busca productos por nombre, ajusta stock por local.</p>
        </Link>
        <Link to="/admin/cenas" data-testid="quick-cenas" className="rounded-2xl bg-leonel-red text-white p-6 hover:bg-leonel-red/90 transition-colors">
          <div className="font-display font-black text-2xl">Menú de Cenas</div>
          <p className="text-white/80 text-sm">Activa o desactiva platillos en un toque.</p>
        </Link>
      </div>
    </AdminLayout>
  );
}
