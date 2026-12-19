import { useEffect, useState } from "react";
import { Plus, Minus, Trash2, ShoppingCart, UtensilsCrossed, X } from "lucide-react";
import { toast } from "sonner";
import { api, formatMoney, formatApiErrorDetail } from "../lib/api";
import { useCart } from "../lib/cart";
import PublicLayout from "../components/PublicLayout";

export default function Dinners() {
  const [dishes, setDishes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(null);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");

  const { items, add, remove, setQty, clear, total } = useCart();

  useEffect(() => {
    api.get("/dishes")
      .then((r) => setDishes(r.data || []))
      .finally(() => setLoading(false));
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    if (items.length === 0) return toast.error("Tu carrito está vacío");
    if (!name.trim() || !phone.trim()) return toast.error("Completa tu nombre y teléfono");
    setSubmitting(true);
    try {
      const { data } = await api.post("/orders", {
        customer_name: name.trim(),
        customer_phone: phone.trim(),
        address,
        notes,
        payment_method: "efectivo",
        items: items.map((i) => ({ dish_id: i.dish_id, name: i.name, price: i.price, qty: i.qty })),
      });
      setSuccess(data);
      clear();
      setDrawerOpen(false);
      setName(""); setAddress(""); setNotes("");
      toast.success("¡Pedido enviado! Te llamaremos para confirmar.");
    } catch (e2) {
      toast.error(formatApiErrorDetail(e2.response?.data?.detail) || "No se pudo enviar el pedido");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PublicLayout>
      <section className="mx-auto max-w-7xl px-6 lg:px-10 py-10">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h1 className="font-display font-black text-4xl sm:text-5xl">Cenas calientitas</h1>
            <p className="mt-2 text-leonel-slate max-w-xl">Arma tu pedido como en tus apps favoritas y pásalo por nuestro local.</p>
          </div>
          <button
            onClick={() => setDrawerOpen(true)}
            data-testid="open-cart-btn"
            className="hidden md:inline-flex items-center gap-2 rounded-full bg-leonel-red px-5 py-3 text-white font-bold shadow-lg shadow-leonel-red/30 hover:bg-leonel-red/90"
          >
            <ShoppingCart size={18} /> Ver carrito ({items.length})
          </button>
        </div>

        {loading ? (
          <div className="mt-10 text-leonel-slate">Cargando menú…</div>
        ) : (
          <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {dishes.map((d) => (
              <article
                key={d.id}
                data-testid={`dish-card-${d.id}`}
                className={`group rounded-2xl bg-white border border-leonel-line overflow-hidden flex flex-col transition-all duration-300 ${
                  d.available ? "hover:-translate-y-1 hover:shadow-xl" : "opacity-60"
                }`}
              >
                <div className="relative aspect-[16/10] bg-leonel-blue-soft overflow-hidden">
                  {d.image_url ? (
                    <img src={d.image_url} alt={d.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  ) : (
                    <div className="grid place-items-center h-full text-leonel-slate"><UtensilsCrossed size={36} /></div>
                  )}
                  {!d.available && (
                    <span className="absolute top-3 left-3 rounded-full bg-leonel-red px-3 py-1 text-[11px] font-bold text-white">No disponible</span>
                  )}
                </div>
                <div className="p-4 flex-1 flex flex-col">
                  <h3 className="font-display font-bold text-lg text-leonel-ink leading-snug">{d.name}</h3>
                  <p className="mt-1 text-sm text-leonel-slate line-clamp-2">{d.description}</p>
                  <div className="mt-4 flex items-center justify-between">
                    <span className="font-display font-black text-xl text-leonel-blue-deep">{formatMoney(d.price)}</span>
                    <button
                      disabled={!d.available}
                      onClick={() => { add(d); toast.success(`${d.name} agregado`); }}
                      data-testid={`add-dish-${d.id}`}
                      className="inline-flex items-center gap-1.5 rounded-full bg-leonel-ink text-white px-4 py-2 text-sm font-bold disabled:opacity-40 disabled:cursor-not-allowed hover:bg-leonel-blue transition-colors"
                    >
                      <Plus size={14} /> Agregar
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Floating cart bar (mobile + desktop fallback) */}
      {items.length > 0 && (
        <button
          onClick={() => setDrawerOpen(true)}
          data-testid="floating-cart-btn"
          className="fixed bottom-5 right-5 z-30 inline-flex items-center gap-2 rounded-full bg-leonel-red px-5 py-3 text-white font-bold shadow-2xl shadow-leonel-red/40 hover:bg-leonel-red/90"
        >
          <ShoppingCart size={18} /> {items.length} · {formatMoney(total)}
        </button>
      )}

      {/* Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-leonel-ink/40" onClick={() => setDrawerOpen(false)} />
          <aside className="ml-auto relative w-full sm:max-w-md bg-white h-full overflow-y-auto shadow-2xl flex flex-col">
            <div className="p-5 border-b border-leonel-line flex items-center justify-between">
              <div className="font-display font-black text-xl">Tu pedido</div>
              <button onClick={() => setDrawerOpen(false)} data-testid="close-cart-btn" className="rounded-full p-2 hover:bg-leonel-line/40"><X size={18} /></button>
            </div>
            <div className="flex-1 p-5 space-y-3">
              {items.length === 0 && <div className="text-leonel-slate text-sm">Tu carrito está vacío.</div>}
              {items.map((it) => (
                <div key={it.dish_id} className="flex gap-3 items-center" data-testid={`cart-item-${it.dish_id}`}>
                  <div className="w-14 h-14 rounded-lg bg-leonel-blue-soft overflow-hidden">
                    {it.image_url && <img src={it.image_url} className="w-full h-full object-cover" alt="" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-bold text-leonel-ink line-clamp-1">{it.name}</div>
                    <div className="text-xs text-leonel-slate">{formatMoney(it.price)}</div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button onClick={() => setQty(it.dish_id, it.qty - 1)} className="rounded-full bg-leonel-line/50 p-1.5 hover:bg-leonel-line"><Minus size={12} /></button>
                    <span className="w-7 text-center text-sm font-bold">{it.qty}</span>
                    <button onClick={() => setQty(it.dish_id, it.qty + 1)} className="rounded-full bg-leonel-line/50 p-1.5 hover:bg-leonel-line"><Plus size={12} /></button>
                  </div>
                  <button onClick={() => remove(it.dish_id)} className="text-leonel-red p-1.5 hover:bg-leonel-red-soft rounded-full"><Trash2 size={14} /></button>
                </div>
              ))}
            </div>
            <form onSubmit={submit} className="border-t border-leonel-line p-5 space-y-3 bg-leonel-cream">
              <div className="flex justify-between font-display font-black text-xl">
                <span>Total</span>
                <span className="text-leonel-blue-deep">{formatMoney(total)}</span>
              </div>
              <input data-testid="checkout-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Tu nombre*" className="w-full rounded-md border-2 border-leonel-line bg-white px-3 py-2.5 text-sm focus:border-leonel-blue outline-none" />
              <input data-testid="checkout-phone" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Teléfono / WhatsApp*" className="w-full rounded-md border-2 border-leonel-line bg-white px-3 py-2.5 text-sm focus:border-leonel-blue outline-none" />
              <input data-testid="checkout-address" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Dirección (o 'paso a recoger')" className="w-full rounded-md border-2 border-leonel-line bg-white px-3 py-2.5 text-sm focus:border-leonel-blue outline-none" />
              <textarea data-testid="checkout-notes" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Notas (sin cebolla, extra salsa…)" rows={2} className="w-full rounded-md border-2 border-leonel-line bg-white px-3 py-2 text-sm focus:border-leonel-blue outline-none" />
              <p className="text-xs text-leonel-slate">Pago en efectivo al recibir. Acumulas {Math.floor(total)} puntos al confirmar.</p>
              <button
                type="submit"
                disabled={submitting || items.length === 0}
                data-testid="submit-order-btn"
                className="w-full rounded-full bg-leonel-red text-white font-bold py-3 hover:bg-leonel-red/90 disabled:opacity-50"
              >
                {submitting ? "Enviando…" : "Enviar pedido"}
              </button>
            </form>
          </aside>
        </div>
      )}

      {/* Success modal */}
      {success && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-leonel-ink/50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full text-center" data-testid="order-success-modal">
            <div className="mx-auto w-14 h-14 rounded-full bg-leonel-yellow grid place-items-center font-display font-black text-leonel-ink text-xl">✓</div>
            <h3 className="mt-4 font-display font-black text-2xl">¡Pedido recibido!</h3>
            <p className="mt-2 text-sm text-leonel-slate">Folio <span className="font-mono font-bold">{success.id?.slice(0, 8)}</span>. Total {formatMoney(success.total)}.<br/>Te llamaremos para confirmar disponibilidad.</p>
            <button onClick={() => setSuccess(null)} data-testid="success-close" className="mt-5 rounded-full bg-leonel-ink text-white px-5 py-2.5 font-bold">Continuar</button>
          </div>
        </div>
      )}
    </PublicLayout>
  );
}
