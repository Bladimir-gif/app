import { useEffect, useRef, useState } from "react";
import { Check, X, Truck, Phone, RefreshCcw, Bell } from "lucide-react";
import { toast } from "sonner";
import { api, formatMoney, formatApiErrorDetail } from "../../lib/api";
import AdminLayout from "../../components/AdminLayout";

const STATUSES = [
  { id: "pendiente", label: "Pendientes", color: "bg-leonel-red text-white" },
  { id: "aceptado", label: "En preparación", color: "bg-leonel-blue text-white" },
  { id: "entregado", label: "Entregados", color: "bg-emerald-600 text-white" },
  { id: "rechazado", label: "Rechazados", color: "bg-leonel-slate text-white" },
];

export default function AdminOrders() {
  const [tab, setTab] = useState("pendiente");
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pendingCount, setPendingCount] = useState(0);
  const lastIds = useRef(new Set());

  const load = async () => {
    try {
      const [{ data: list }, { data: pend }] = await Promise.all([
        api.get("/admin/orders", { params: { status: tab } }),
        api.get("/admin/orders", { params: { status: "pendiente" } }),
      ]);
      setOrders(list || []);
      setPendingCount(pend?.length || 0);
      // Notify on new pending
      if (tab === "pendiente") {
        const newOnes = (list || []).filter((o) => !lastIds.current.has(o.id));
        if (lastIds.current.size > 0 && newOnes.length > 0) {
          toast.message(`🔔 ${newOnes.length} nuevo${newOnes.length > 1 ? "s" : ""} pedido${newOnes.length > 1 ? "s" : ""}`);
        }
        lastIds.current = new Set((list || []).map((o) => o.id));
      }
    } catch (e) {
      toast.error("No se pudieron cargar los pedidos");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    load();
    const t = setInterval(load, 5000);
    return () => clearInterval(t);
    // eslint-disable-next-line
  }, [tab]);

  const updateStatus = async (id, status, rejection_reason = "") => {
    try {
      await api.patch(`/admin/orders/${id}/status`, { status, rejection_reason });
      toast.success(status === "aceptado" ? "Pedido aceptado" : status === "rechazado" ? "Pedido rechazado" : "Pedido entregado");
      load();
    } catch (e) {
      toast.error(formatApiErrorDetail(e.response?.data?.detail));
    }
  };

  return (
    <AdminLayout pendingCount={pendingCount}>
      <div className="flex items-end justify-between gap-3 flex-wrap">
        <div>
          <h1 className="font-display font-black text-3xl">Pedidos de cenas</h1>
          <p className="text-leonel-slate">Recibe en tiempo real, acepta o rechaza con un toque.</p>
        </div>
        <button onClick={load} data-testid="orders-refresh" className="inline-flex items-center gap-2 rounded-full border-2 border-leonel-line bg-white px-4 py-2 text-sm font-bold hover:border-leonel-blue">
          <RefreshCcw size={14} /> Actualizar
        </button>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {STATUSES.map((s) => (
          <button
            key={s.id}
            onClick={() => setTab(s.id)}
            data-testid={`tab-${s.id}`}
            className={`rounded-full px-4 py-2 text-sm font-bold border-2 transition-colors ${
              tab === s.id ? `${s.color} border-transparent` : "bg-white border-leonel-line text-leonel-ink hover:border-leonel-ink"
            }`}
          >
            {s.label}{s.id === "pendiente" && pendingCount > 0 ? ` (${pendingCount})` : ""}
          </button>
        ))}
      </div>

      <div className="mt-6 space-y-3">
        {loading && <div className="text-leonel-slate">Cargando…</div>}
        {!loading && orders.length === 0 && (
          <div className="rounded-xl border-2 border-dashed border-leonel-line p-10 text-center text-leonel-slate">
            <Bell className="mx-auto mb-2" size={28} />
            Sin pedidos en esta categoría.
          </div>
        )}
        {orders.map((o) => (
          <article key={o.id} data-testid={`order-${o.id}`} className="rounded-xl bg-white border border-leonel-line p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="text-xs uppercase tracking-[0.2em] text-leonel-slate font-bold">Folio {o.id.slice(0, 8)}</div>
                <h3 className="font-display font-bold text-lg">{o.customer_name}</h3>
                <a href={`https://wa.me/${o.customer_phone.replace(/\D/g, "")}`} className="text-sm text-leonel-blue inline-flex items-center gap-1 hover:underline">
                  <Phone size={14} /> {o.customer_phone}
                </a>
                {o.address && <div className="text-sm text-leonel-slate">{o.address}</div>}
              </div>
              <div className="text-right">
                <div className="font-display font-black text-2xl text-leonel-blue-deep">{formatMoney(o.total)}</div>
                <div className="text-xs text-leonel-slate">{new Date(o.created_at).toLocaleString("es-MX")}</div>
                <div className="text-xs text-leonel-slate">+{o.points_earned} pts al entregar</div>
              </div>
            </div>

            <div className="mt-3 grid sm:grid-cols-2 gap-2">
              {o.items.map((it) => (
                <div key={it.dish_id} className="rounded-md border border-leonel-line bg-leonel-cream/50 px-3 py-2 text-sm flex items-center justify-between">
                  <span>{it.qty}× {it.name}</span>
                  <span className="font-bold">{formatMoney(it.price * it.qty)}</span>
                </div>
              ))}
            </div>

            {o.notes && (
              <div className="mt-2 text-sm bg-leonel-yellow/30 border border-leonel-yellow rounded-md px-3 py-2">
                <span className="font-bold">Notas:</span> {o.notes}
              </div>
            )}

            {o.rejection_reason && (
              <div className="mt-2 text-sm bg-leonel-red-soft border border-leonel-red/30 rounded-md px-3 py-2">
                <span className="font-bold">Motivo:</span> {o.rejection_reason}
              </div>
            )}

            <div className="mt-4 flex flex-wrap gap-2">
              {o.status === "pendiente" && (
                <>
                  <button onClick={() => updateStatus(o.id, "aceptado")} data-testid={`accept-${o.id}`} className="inline-flex items-center gap-1.5 rounded-full bg-leonel-blue text-white px-4 py-2 text-sm font-bold hover:bg-leonel-blue-deep">
                    <Check size={14} /> Aceptar
                  </button>
                  <button
                    onClick={() => {
                      const reason = window.prompt("Motivo del rechazo (ej. sin disponibilidad)") || "";
                      if (reason) updateStatus(o.id, "rechazado", reason);
                    }}
                    data-testid={`reject-${o.id}`}
                    className="inline-flex items-center gap-1.5 rounded-full border-2 border-leonel-red text-leonel-red px-4 py-2 text-sm font-bold hover:bg-leonel-red hover:text-white"
                  >
                    <X size={14} /> Rechazar
                  </button>
                </>
              )}
              {o.status === "aceptado" && (
                <button onClick={() => updateStatus(o.id, "entregado")} data-testid={`deliver-${o.id}`} className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 text-white px-4 py-2 text-sm font-bold hover:bg-emerald-700">
                  <Truck size={14} /> Marcar entregado
                </button>
              )}
            </div>
          </article>
        ))}
      </div>
    </AdminLayout>
  );
}
