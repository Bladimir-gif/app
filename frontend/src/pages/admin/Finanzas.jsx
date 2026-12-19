import { useEffect, useState } from "react";
import { TrendingUp, Store as StoreIcon, Globe, MapPin, Clock, ChartBar } from "lucide-react";
import { api, formatMoney } from "../../lib/api";
import AdminLayout from "../../components/AdminLayout";

const PERIODS = [
  { id: "today", label: "Hoy" },
  { id: "week", label: "7 días" },
  { id: "month", label: "30 días" },
  { id: "all", label: "Total" },
];

function Bar({ value, max, color = "bg-leonel-blue" }) {
  const pct = max > 0 ? (value / max) * 100 : 0;
  return <div className="w-full h-2 rounded-full bg-leonel-line/50 overflow-hidden"><div className={`h-full ${color}`} style={{ width: `${pct}%` }} /></div>;
}

export default function AdminFinanzas() {
  const [period, setPeriod] = useState("week");
  const [data, setData] = useState(null);
  const [stores, setStores] = useState([]);

  useEffect(() => {
    api.get("/admin/stores").then((r) => setStores(r.data || []));
  }, []);

  useEffect(() => {
    setData(null);
    api.get("/admin/finanzas", { params: { period } }).then((r) => setData(r.data));
  }, [period]);

  const storeName = (id) => stores.find((s) => s.id === id)?.location || (id === "cenas" ? "Cocina (cenas)" : id);
  const maxHour = data ? Math.max(...(data.hours_distribution || [0])) : 0;
  const maxStore = data ? Math.max(...Object.values(data.by_store || {})) : 0;

  return (
    <AdminLayout>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display font-black text-3xl">Finanzas</h1>
          <p className="text-leonel-slate">Solo se contabilizan pedidos entregados (línea o piso).</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {PERIODS.map((p) => (
            <button key={p.id} onClick={() => setPeriod(p.id)} data-testid={`period-${p.id}`} className={`rounded-full px-4 py-2 text-sm font-bold border-2 ${period === p.id ? "bg-leonel-ink text-white border-leonel-ink" : "bg-white border-leonel-line"}`}>
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {!data ? <div className="mt-10 text-leonel-slate">Cargando…</div> : (
        <>
          {/* Top-line cards */}
          <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-xl bg-white border border-leonel-line p-5" data-testid="rev-total">
              <div className="text-xs uppercase tracking-[0.2em] text-leonel-slate font-bold flex items-center gap-2"><TrendingUp size={14} /> Ingresos netos</div>
              <div className="mt-2 font-display font-black text-3xl text-leonel-blue-deep">{formatMoney(data.total_revenue)}</div>
              <div className="mt-1 text-xs text-leonel-slate">{data.total_count} pedidos entregados</div>
            </div>
            <div className="rounded-xl bg-white border border-leonel-line p-5" data-testid="rev-online">
              <div className="text-xs uppercase tracking-[0.2em] text-leonel-slate font-bold flex items-center gap-2"><Globe size={14} /> En línea</div>
              <div className="mt-2 font-display font-black text-2xl">{formatMoney(data.online_revenue)}</div>
              <div className="mt-1 text-xs text-leonel-slate">{Math.round((data.online_revenue / Math.max(1, data.total_revenue)) * 100)}% del total</div>
            </div>
            <div className="rounded-xl bg-white border border-leonel-line p-5" data-testid="rev-floor">
              <div className="text-xs uppercase tracking-[0.2em] text-leonel-slate font-bold flex items-center gap-2"><StoreIcon size={14} /> En piso</div>
              <div className="mt-2 font-display font-black text-2xl">{formatMoney(data.floor_revenue)}</div>
              <div className="mt-1 text-xs text-leonel-slate">{Math.round((data.floor_revenue / Math.max(1, data.total_revenue)) * 100)}% del total</div>
            </div>
            <div className="rounded-xl bg-white border border-leonel-line p-5" data-testid="rev-peak">
              <div className="text-xs uppercase tracking-[0.2em] text-leonel-slate font-bold flex items-center gap-2"><Clock size={14} /> Hora pico</div>
              <div className="mt-2 font-display font-black text-3xl">{data.peak_hour !== null ? `${data.peak_hour}:00` : "—"}</div>
              <div className="mt-1 text-xs text-leonel-slate">Más ventas registradas</div>
            </div>
          </div>

          {/* Comparativa por local */}
          <div className="mt-8 grid lg:grid-cols-2 gap-5">
            <div className="rounded-xl bg-white border border-leonel-line p-5" data-testid="finanzas-by-store">
              <h3 className="font-display font-black text-lg flex items-center gap-2"><MapPin size={16} /> Por local / categoría</h3>
              <div className="mt-4 space-y-3">
                {Object.entries(data.by_store).map(([k, v]) => (
                  <div key={k}>
                    <div className="flex justify-between text-sm">
                      <span className="font-bold flex items-center gap-1.5">
                        <span className={`w-2 h-2 rounded-full ${k === "local1" ? "bg-leonel-blue" : k === "local2" ? "bg-leonel-red" : "bg-leonel-yellow"}`} />
                        {storeName(k)}
                      </span>
                      <span className="font-bold text-leonel-blue-deep">{formatMoney(v)}</span>
                    </div>
                    <div className="mt-1"><Bar value={v} max={maxStore} color={k === "local1" ? "bg-leonel-blue" : k === "local2" ? "bg-leonel-red" : "bg-leonel-yellow"} /></div>
                    <div className="text-xs text-leonel-slate mt-0.5">{data.by_store_count[k] || 0} pedidos</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl bg-white border border-leonel-line p-5" data-testid="finanzas-hours">
              <h3 className="font-display font-black text-lg flex items-center gap-2"><ChartBar size={16} /> Distribución por hora</h3>
              <div className="mt-4 grid grid-cols-12 gap-1 items-end h-40" data-testid="hours-chart">
                {data.hours_distribution.map((v, h) => (
                  <div key={h} className="flex flex-col items-center justify-end h-full">
                    <div className={`w-full rounded-t ${h === data.peak_hour ? "bg-leonel-red" : "bg-leonel-blue"}`} style={{ height: maxHour > 0 ? `${(v / maxHour) * 100}%` : "0%" }} title={`${h}:00 - ${v} pedidos`} />
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-12 gap-1 mt-1 text-[9px] text-leonel-slate text-center">
                {Array.from({ length: 24 }, (_, i) => <div key={i}>{i % 3 === 0 ? i : ""}</div>)}
              </div>
            </div>
          </div>

          {/* By kind */}
          <div className="mt-6 grid grid-cols-3 gap-4">
            <div className="rounded-xl bg-leonel-red text-white p-5" data-testid="kind-cena">
              <div className="text-xs uppercase tracking-wider opacity-80">Cenas</div>
              <div className="font-display font-black text-2xl mt-1">{formatMoney(data.by_kind.cena || 0)}</div>
            </div>
            <div className="rounded-xl bg-leonel-blue text-white p-5" data-testid="kind-producto">
              <div className="text-xs uppercase tracking-wider opacity-80">Productos</div>
              <div className="font-display font-black text-2xl mt-1">{formatMoney(data.by_kind.producto || 0)}</div>
            </div>
            <div className="rounded-xl bg-leonel-yellow text-leonel-ink p-5" data-testid="kind-mixto">
              <div className="text-xs uppercase tracking-wider opacity-80">Mixtos</div>
              <div className="font-display font-black text-2xl mt-1">{formatMoney(data.by_kind.mixto || 0)}</div>
            </div>
          </div>
        </>
      )}
    </AdminLayout>
  );
}
