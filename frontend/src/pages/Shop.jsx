import { useEffect, useState } from "react";
import { Search, Package } from "lucide-react";
import { api, formatMoney } from "../lib/api";
import PublicLayout from "../components/PublicLayout";

const CATS = [
  { id: "", label: "Todo" },
  { id: "ropa", label: "Ropa" },
  { id: "electronica", label: "Electrónica" },
  { id: "juguetes", label: "Juguetes" },
];

export default function Shop() {
  const [products, setProducts] = useState([]);
  const [cat, setCat] = useState("");
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.get("/products", { params: { category: cat || undefined, q: q || undefined } })
      .then((r) => setProducts(r.data || []))
      .finally(() => setLoading(false));
  }, [cat, q]);

  return (
    <PublicLayout>
      <section className="mx-auto max-w-7xl px-6 lg:px-10 py-10">
        <h1 className="font-display font-black text-4xl sm:text-5xl">Tienda</h1>
        <p className="mt-2 text-leonel-slate">Ropa, electrónica y juguetes con stock en nuestros 2 locales.</p>

        <div className="mt-7 flex flex-col md:flex-row md:items-center gap-3">
          <div className="flex flex-wrap gap-2">
            {CATS.map((c) => (
              <button
                key={c.label}
                onClick={() => setCat(c.id)}
                data-testid={`shop-cat-${c.label.toLowerCase()}`}
                className={`rounded-full px-4 py-2 text-sm font-semibold border-2 transition-colors ${
                  cat === c.id
                    ? "bg-leonel-ink text-white border-leonel-ink"
                    : "bg-white border-leonel-line text-leonel-ink hover:border-leonel-ink"
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
          <div className="md:ml-auto relative w-full md:w-72">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-leonel-slate" />
            <input
              data-testid="shop-search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Buscar producto…"
              className="w-full rounded-full border-2 border-leonel-line bg-white pl-9 pr-4 py-2.5 text-sm focus:border-leonel-blue outline-none"
            />
          </div>
        </div>

        {loading ? (
          <div className="mt-10 text-leonel-slate">Cargando productos…</div>
        ) : products.length === 0 ? (
          <div className="mt-16 text-center text-leonel-slate">
            <Package className="mx-auto mb-3 text-leonel-line" size={48} />
            No hay productos para esta búsqueda.
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {products.map((p, i) => {
              const total = (p.stock?.local1 || 0) + (p.stock?.local2 || 0);
              return (
                <article
                  key={p.id}
                  data-testid={`shop-card-${p.id}`}
                  className="group rounded-2xl bg-white border border-leonel-line overflow-hidden hover:-translate-y-1 hover:shadow-xl transition-all duration-300"
                  style={{ animationDelay: `${i * 40}ms` }}
                >
                  <div className="aspect-[4/3] bg-leonel-blue-soft overflow-hidden">
                    {p.image_url ? (
                      <img src={p.image_url} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    ) : (
                      <div className="grid place-items-center h-full text-leonel-slate"><Package size={36} /></div>
                    )}
                  </div>
                  <div className="p-4">
                    <div className="text-[10px] uppercase tracking-[0.2em] text-leonel-slate font-bold">{p.category}</div>
                    <h3 className="mt-1 font-display font-bold text-base text-leonel-ink line-clamp-2 leading-snug">{p.name}</h3>
                    <div className="mt-2 flex items-center justify-between">
                      <span className="font-display font-black text-lg text-leonel-blue-deep">{formatMoney(p.price)}</span>
                      <span className={`text-[11px] font-bold rounded-full px-2 py-1 ${total > 5 ? "bg-emerald-100 text-emerald-700" : total > 0 ? "bg-amber-100 text-amber-800" : "bg-leonel-red-soft text-leonel-red"}`}>
                        {total > 0 ? `${total} disp.` : "Agotado"}
                      </span>
                    </div>
                    <div className="mt-2 text-[11px] text-leonel-slate">
                      Local 1: {p.stock?.local1 || 0} · Local 2: {p.stock?.local2 || 0}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </PublicLayout>
  );
}
