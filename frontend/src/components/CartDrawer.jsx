import { useState, useEffect } from "react";
import { Plus, Minus, Trash2, X, AlertTriangle, Package, UtensilsCrossed } from "lucide-react";
import { toast } from "sonner";
import { api, formatMoney, formatApiErrorDetail } from "../lib/api";
import { useCart } from "../lib/cart";
import { useStores, STORE_DOTS } from "../lib/stores";

export default function CartDrawer() {
  const { items, remove, setQty, clear, subtotal, hasMixed, hasProducts, stores, open, setOpen } = useCart();
  const { stores: allStores, settings } = useStores();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [deliveryMethod, setDeliveryMethod] = useState("recoger");
  const [isApartado, setIsApartado] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(null);
  const [showMixedWarn, setShowMixedWarn] = useState(false);

  useEffect(() => {
    if (!open) { setShowMixedWarn(false); }
  }, [open]);

  const deliveryFee = deliveryMethod === "domicilio" ? (settings?.delivery_fee || 15) * (hasMixed ? 2 : 1) : 0;
  const total = subtotal + deliveryFee;
  const productOnly = hasProducts && !items.some(i => i.kind === "dish");

  const submit = async () => {
    if (!name.trim() || !phone.trim()) return toast.error("Completa tu nombre y teléfono");
    if (items.length === 0) return toast.error("Tu carrito está vacío");
    if (deliveryMethod === "domicilio" && !address.trim()) return toast.error("Falta tu dirección");
    setSubmitting(true);
    try {
      const payload = {
        customer_name: name.trim(),
        customer_phone: phone.trim(),
        delivery_method: deliveryMethod,
        address,
        notes,
        is_apartado: productOnly && isApartado,
        items: items.map(i => ({
          kind: i.kind, item_id: i.item_id, name: i.name,
          price: i.price, qty: i.qty, image_url: i.image_url, store_id: i.store_id,
        })),
      };
      const { data } = await api.post("/orders", payload);
      setSuccess(data);
      clear();
      setOpen(false);
      setName(""); setAddress(""); setNotes(""); setIsApartado(false);
      toast.success("¡Pedido enviado!");
    } catch (e) {
      toast.error(formatApiErrorDetail(e.response?.data?.detail));
    } finally {
      setSubmitting(false);
    }
  };

  const onConfirmClick = () => {
    if (hasMixed && !showMixedWarn) {
      setShowMixedWarn(true);
      return;
    }
    submit();
  };

  if (!open && !success) return null;

  return (
    <>
      {open && (
        <div className="fixed inset-0 z-50 flex" data-testid="cart-drawer">
          <div className="absolute inset-0 bg-leonel-ink/40" onClick={() => setOpen(false)} />
          <aside className="ml-auto relative w-full sm:max-w-md bg-white h-full overflow-y-auto shadow-2xl flex flex-col">
            <div className="p-5 border-b border-leonel-line flex items-center justify-between">
              <div className="font-display font-black text-xl">Tu pedido</div>
              <button onClick={() => setOpen(false)} data-testid="close-cart-btn" className="rounded-full p-2 hover:bg-leonel-line/40"><X size={18} /></button>
            </div>

            <div className="flex-1 p-5 space-y-3">
              {items.length === 0 && <div className="text-leonel-slate text-sm">Tu carrito está vacío.</div>}
              {items.map((it) => (
                <div key={`${it.kind}-${it.item_id}`} className="flex gap-3 items-center" data-testid={`cart-item-${it.kind}-${it.item_id}`}>
                  <div className="w-14 h-14 rounded-lg bg-leonel-blue-soft overflow-hidden grid place-items-center">
                    {it.image_url ? <img src={it.image_url} className="w-full h-full object-cover" alt="" /> :
                      it.kind === "dish" ? <UtensilsCrossed size={20} className="text-leonel-slate"/> : <Package size={20} className="text-leonel-slate"/>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-bold text-leonel-ink line-clamp-1 flex items-center gap-1.5">
                      {it.kind === "product" && allStores.length > 1 && it.store_id && (
                        <span className={`w-2 h-2 rounded-full ${STORE_DOTS[it.store_id]}`} title={it.store_id} />
                      )}
                      {it.name}
                    </div>
                    <div className="text-xs text-leonel-slate">{formatMoney(it.price)} · {it.kind === "dish" ? "Cena" : "Producto"}</div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button onClick={() => setQty(it.kind, it.item_id, it.qty - 1)} className="rounded-full bg-leonel-line/50 p-1.5 hover:bg-leonel-line"><Minus size={12} /></button>
                    <span className="w-7 text-center text-sm font-bold">{it.qty}</span>
                    <button onClick={() => setQty(it.kind, it.item_id, it.qty + 1)} className="rounded-full bg-leonel-line/50 p-1.5 hover:bg-leonel-line"><Plus size={12} /></button>
                  </div>
                  <button onClick={() => remove(it.kind, it.item_id)} className="text-leonel-red p-1.5 hover:bg-leonel-red-soft rounded-full"><Trash2 size={14} /></button>
                </div>
              ))}
            </div>

            {items.length > 0 && (
              <div className="border-t border-leonel-line p-5 space-y-3 bg-leonel-cream">
                <input data-testid="checkout-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Tu nombre*" className="w-full rounded-md border-2 border-leonel-line bg-white px-3 py-2.5 text-sm focus:border-leonel-blue outline-none" />
                <input data-testid="checkout-phone" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Teléfono / WhatsApp*" className="w-full rounded-md border-2 border-leonel-line bg-white px-3 py-2.5 text-sm focus:border-leonel-blue outline-none" />

                <div className="grid grid-cols-2 gap-2">
                  <button onClick={() => setDeliveryMethod("recoger")} data-testid="delivery-recoger" className={`rounded-md py-2.5 text-sm font-bold border-2 ${deliveryMethod === "recoger" ? "bg-leonel-ink text-white border-leonel-ink" : "bg-white border-leonel-line"}`}>
                    Recoger
                  </button>
                  <button onClick={() => setDeliveryMethod("domicilio")} data-testid="delivery-domicilio" className={`rounded-md py-2.5 text-sm font-bold border-2 ${deliveryMethod === "domicilio" ? "bg-leonel-ink text-white border-leonel-ink" : "bg-white border-leonel-line"}`}>
                    A domicilio (+{formatMoney((settings?.delivery_fee || 15) * (hasMixed ? 2 : 1))})
                  </button>
                </div>

                {deliveryMethod === "domicilio" && (
                  <input data-testid="checkout-address" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Dirección de entrega*" className="w-full rounded-md border-2 border-leonel-line bg-white px-3 py-2.5 text-sm focus:border-leonel-blue outline-none" />
                )}

                {productOnly && (
                  <label className="inline-flex items-center gap-2 text-sm" data-testid="apartado-toggle">
                    <input type="checkbox" checked={isApartado} onChange={(e) => setIsApartado(e.target.checked)} />
                    Apartar (sin pago, te lo guardamos {settings?.apartado_days || 3} días)
                  </label>
                )}

                <textarea data-testid="checkout-notes" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Notas (opcional)" rows={2} className="w-full rounded-md border-2 border-leonel-line bg-white px-3 py-2 text-sm focus:border-leonel-blue outline-none" />

                <div className="space-y-1 text-sm">
                  <div className="flex justify-between"><span>Subtotal</span><span>{formatMoney(subtotal)}</span></div>
                  {deliveryFee > 0 && <div className="flex justify-between text-leonel-slate"><span>Envío {hasMixed && "(2 locales)"}</span><span>{formatMoney(deliveryFee)}</span></div>}
                  <div className="flex justify-between font-display font-black text-xl pt-1 border-t border-leonel-line"><span>Total</span><span className="text-leonel-blue-deep">{formatMoney(total)}</span></div>
                </div>

                <p className="text-xs text-leonel-slate">Pago en efectivo al recibir. Acumulas {Math.floor(subtotal)} puntos al confirmar.</p>

                <button onClick={onConfirmClick} disabled={submitting} data-testid="submit-order-btn" className="w-full rounded-full bg-leonel-red text-white font-bold py-3 hover:bg-leonel-red/90 disabled:opacity-50">
                  {submitting ? "Enviando…" : (productOnly && isApartado ? "Apartar productos" : "Enviar pedido")}
                </button>
              </div>
            )}
          </aside>
        </div>
      )}

      {/* Mixed-stores warning */}
      {showMixedWarn && open && (
        <div className="fixed inset-0 z-[60] grid place-items-center bg-leonel-ink/60 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full" data-testid="mixed-warning">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-leonel-red-soft text-leonel-red grid place-items-center"><AlertTriangle size={20} /></div>
              <h3 className="font-display font-black text-xl">Pedido entre 2 locales</h3>
            </div>
            <p className="mt-3 text-sm text-leonel-slate">Tu pedido tiene productos en ambos locales:</p>
            <ul className="mt-3 space-y-1 text-sm">
              {stores.map((sid) => {
                const s = allStores.find((x) => x.id === sid);
                const its = items.filter(i => i.store_id === sid);
                return (
                  <li key={sid} className="flex items-start gap-2">
                    <span className={`mt-1.5 w-2 h-2 rounded-full ${STORE_DOTS[sid]}`} />
                    <div>
                      <div className="font-bold">{s?.location || sid}</div>
                      <div className="text-leonel-slate text-xs">{its.map(i => `${i.qty}× ${i.name}`).join(", ")}</div>
                    </div>
                  </li>
                );
              })}
            </ul>
            {deliveryMethod === "domicilio" && (
              <div className="mt-4 rounded-md bg-leonel-yellow/30 border border-leonel-yellow p-3 text-sm">
                <strong>Atención:</strong> al ser productos de 2 locales, el envío se cobra 2 veces ({formatMoney((settings?.delivery_fee || 15) * 2)}).
              </div>
            )}
            <div className="mt-5 flex gap-2">
              <button onClick={() => { setShowMixedWarn(false); }} data-testid="warn-modify" className="flex-1 rounded-full border-2 border-leonel-line text-leonel-ink py-2.5 font-bold">Modificar pedido</button>
              <button onClick={submit} disabled={submitting} data-testid="warn-continue" className="flex-1 rounded-full bg-leonel-red text-white py-2.5 font-bold disabled:opacity-50">{submitting ? "..." : "Continuar"}</button>
            </div>
          </div>
        </div>
      )}

      {success && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-leonel-ink/50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full text-center" data-testid="order-success-modal">
            <div className="mx-auto w-14 h-14 rounded-full bg-leonel-yellow grid place-items-center font-display font-black text-leonel-ink text-xl">✓</div>
            <h3 className="mt-4 font-display font-black text-2xl">¡{success.is_apartado ? "Apartado registrado" : "Pedido recibido"}!</h3>
            <p className="mt-2 text-sm text-leonel-slate">Folio <span className="font-mono font-bold">{success.id?.slice(0, 8)}</span>. Total {formatMoney(success.total)}.<br/>Te llamaremos para confirmar.</p>
            <button onClick={() => setSuccess(null)} data-testid="success-close" className="mt-5 rounded-full bg-leonel-ink text-white px-5 py-2.5 font-bold">Continuar</button>
          </div>
        </div>
      )}
    </>
  );
}
