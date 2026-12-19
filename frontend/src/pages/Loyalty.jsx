import { useState } from "react";
import { Star, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { api, formatMoney, formatApiErrorDetail } from "../lib/api";
import PublicLayout from "../components/PublicLayout";

const TIER_COLORS = {
  bronce: "bg-amber-700 text-white",
  plata: "bg-slate-300 text-leonel-ink",
  oro: "bg-leonel-yellow text-leonel-ink",
};

export default function Loyalty() {
  const [phone, setPhone] = useState("");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  const lookup = async (e) => {
    e.preventDefault();
    if (!phone.trim()) return;
    setLoading(true);
    setData(null);
    try {
      const { data } = await api.get(`/loyalty/${encodeURIComponent(phone.trim())}`);
      setData(data);
    } catch (e2) {
      toast.error(formatApiErrorDetail(e2.response?.data?.detail));
    } finally {
      setLoading(false);
    }
  };

  return (
    <PublicLayout>
      <section className="mx-auto max-w-3xl px-6 lg:px-10 py-12">
        <div className="text-center">
          <Star className="mx-auto text-leonel-yellow fill-leonel-yellow" size={42} />
          <h1 className="mt-3 font-display font-black text-4xl sm:text-5xl">Mis puntos</h1>
          <p className="mt-2 text-leonel-slate">Consulta tu saldo y rango con tu teléfono. Sin tarjetas, sin contraseñas.</p>
        </div>

        <form onSubmit={lookup} className="mt-8 flex gap-2">
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Tu teléfono (ej. 9994512866)"
            data-testid="loyalty-phone-input"
            className="flex-1 rounded-full border-2 border-leonel-line bg-white px-5 py-3 focus:border-leonel-blue outline-none"
          />
          <button data-testid="loyalty-search-btn" disabled={loading} className="rounded-full bg-leonel-blue text-white px-6 py-3 font-bold hover:bg-leonel-blue-deep disabled:opacity-50">
            {loading ? "Buscando…" : "Consultar"}
          </button>
        </form>

        {data && (
          <div className="mt-10 space-y-5" data-testid="loyalty-results">
            <div className="rounded-3xl bg-leonel-ink text-white p-6 sm:p-8 relative overflow-hidden">
              <div className="absolute inset-0 leonel-stripes opacity-15" />
              <div className="relative flex items-center justify-between gap-4 flex-wrap">
                <div>
                  <div className="text-xs uppercase tracking-[0.2em] text-white/70 font-bold">Hola, {data.customer.name || "amig@"}</div>
                  <div className="mt-2 font-display font-black text-5xl">{data.customer.points}<span className="text-leonel-yellow text-lg ml-2">pts</span></div>
                  <div className="mt-1 text-sm text-white/80">
                    {data.customer.orders_count} pedidos · {formatMoney(data.customer.total_spent)} acumulados
                  </div>
                </div>
                <span className={`inline-flex items-center gap-2 rounded-full px-4 py-2 font-display font-black uppercase tracking-wider ${TIER_COLORS[data.customer.tier] || TIER_COLORS.bronce}`}>
                  Rango {data.customer.tier}
                </span>
              </div>
            </div>

            <div>
              <h3 className="font-display font-black text-xl mb-3">Pedidos recientes</h3>
              {data.recent_orders.length === 0 ? (
                <div className="text-sm text-leonel-slate">Aún no hay pedidos confirmados.</div>
              ) : (
                <div className="space-y-2">
                  {data.recent_orders.map((o) => (
                    <div key={o.id} className="rounded-xl border border-leonel-line bg-white p-4 flex items-center justify-between text-sm">
                      <div className="flex items-center gap-3">
                        <ShoppingBag size={16} className="text-leonel-blue" />
                        <div>
                          <div className="font-bold">{o.items.map((i) => `${i.qty}× ${i.name}`).join(", ")}</div>
                          <div className="text-xs text-leonel-slate">{new Date(o.created_at).toLocaleString("es-MX")}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-leonel-blue-deep">{formatMoney(o.total)}</div>
                        <div className="text-xs text-leonel-slate uppercase">{o.status}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </section>
    </PublicLayout>
  );
}
