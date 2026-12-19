import { useEffect, useState } from "react";
import { Search, Plus, Minus, Crown } from "lucide-react";
import { toast } from "sonner";
import { api, formatMoney, formatApiErrorDetail } from "../../lib/api";
import AdminLayout from "../../components/AdminLayout";

const TIER_BADGES = {
  bronce: "bg-amber-100 text-amber-800",
  plata: "bg-slate-200 text-slate-700",
  oro: "bg-leonel-yellow text-leonel-ink",
};

export default function AdminLoyalty() {
  const [list, setList] = useState([]);
  const [q, setQ] = useState("");

  const load = () => api.get("/admin/customers", { params: { q: q || undefined } }).then((r) => setList(r.data || []));
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [q]);

  const adjust = async (phone, delta) => {
    try {
      await api.post("/admin/loyalty/adjust", { phone, delta_points: delta, reason: "ajuste manual" });
      toast.success(`${delta > 0 ? "+" : ""}${delta} puntos`);
      load();
    } catch (e) { toast.error(formatApiErrorDetail(e.response?.data?.detail)); }
  };

  return (
    <AdminLayout>
      <h1 className="font-display font-black text-3xl">Programa de lealtad</h1>
      <p className="text-leonel-slate">Clientes registrados y sus puntos. Bronce: 0+ · Plata: 500+ · Oro: 2000+.</p>

      <div className="mt-5 relative max-w-md">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-leonel-slate" />
        <input data-testid="loyalty-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por nombre o teléfono…" className="w-full rounded-full border-2 border-leonel-line bg-white pl-9 pr-4 py-2.5 text-sm focus:border-leonel-blue outline-none" />
      </div>

      <div className="mt-6 overflow-x-auto rounded-xl border border-leonel-line bg-white">
        <table className="w-full text-sm">
          <thead className="bg-leonel-cream text-left">
            <tr>
              <th className="p-3 font-bold">Cliente</th>
              <th className="p-3 font-bold">Rango</th>
              <th className="p-3 font-bold text-center">Pedidos</th>
              <th className="p-3 font-bold text-right">Gastado</th>
              <th className="p-3 font-bold text-right">Puntos</th>
              <th className="p-3 font-bold text-right">Ajustar</th>
            </tr>
          </thead>
          <tbody>
            {list.length === 0 && <tr><td colSpan={6} className="p-10 text-center text-leonel-slate">Sin clientes registrados.</td></tr>}
            {list.map((c) => (
              <tr key={c.id} className="border-t border-leonel-line hover:bg-leonel-cream/40" data-testid={`cust-${c.phone}`}>
                <td className="p-3">
                  <div className="font-bold">{c.name || "Sin nombre"}</div>
                  <div className="text-xs text-leonel-slate">{c.phone}</div>
                </td>
                <td className="p-3"><span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold uppercase ${TIER_BADGES[c.tier] || TIER_BADGES.bronce}`}>{c.tier === "oro" && <Crown size={12}/>} {c.tier}</span></td>
                <td className="p-3 text-center">{c.orders_count}</td>
                <td className="p-3 text-right">{formatMoney(c.total_spent)}</td>
                <td className="p-3 text-right font-bold text-leonel-blue-deep">{c.points}</td>
                <td className="p-3 text-right">
                  <button onClick={() => adjust(c.phone, 50)} data-testid={`add-${c.phone}`} className="inline-flex items-center gap-1 rounded-md border border-leonel-line px-2 py-1 text-xs font-bold hover:bg-emerald-100 mr-1"><Plus size={12}/> 50</button>
                  <button onClick={() => adjust(c.phone, -50)} data-testid={`sub-${c.phone}`} className="inline-flex items-center gap-1 rounded-md border border-leonel-line px-2 py-1 text-xs font-bold hover:bg-leonel-red-soft"><Minus size={12}/> 50</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  );
}
