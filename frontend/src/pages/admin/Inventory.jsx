import { useEffect, useState } from "react";
import { Plus, Trash2, Edit3, Search, Save, X, Package } from "lucide-react";
import { toast } from "sonner";
import { api, formatMoney, formatApiErrorDetail } from "../../lib/api";
import AdminLayout from "../../components/AdminLayout";

const blank = {
  name: "", category: "ropa", price: 0, description: "", image_url: "",
  stock: { local1: 0, local2: 0 }, active: true,
};

export default function AdminInventory() {
  const [items, setItems] = useState([]);
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState(null); // product or "new"

  const load = () => api.get("/admin/products", { params: { q: q || undefined } }).then((r) => setItems(r.data || []));

  useEffect(() => { load(); /* eslint-disable-next-line */ }, [q]);

  const save = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...editing,
        price: Number(editing.price),
        stock: { local1: Number(editing.stock.local1) || 0, local2: Number(editing.stock.local2) || 0 },
      };
      if (editing.id) {
        await api.put(`/admin/products/${editing.id}`, payload);
        toast.success("Producto actualizado");
      } else {
        await api.post("/admin/products", payload);
        toast.success("Producto creado");
      }
      setEditing(null);
      load();
    } catch (e2) { toast.error(formatApiErrorDetail(e2.response?.data?.detail)); }
  };

  const del = async (id) => {
    if (!window.confirm("¿Eliminar este producto?")) return;
    try { await api.delete(`/admin/products/${id}`); toast.success("Eliminado"); load(); }
    catch (e) { toast.error(formatApiErrorDetail(e.response?.data?.detail)); }
  };

  return (
    <AdminLayout>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display font-black text-3xl">Inventario</h1>
          <p className="text-leonel-slate">Sin códigos. Solo busca por nombre y ajusta stock por local.</p>
        </div>
        <button onClick={() => setEditing({ ...blank })} data-testid="new-product-btn" className="inline-flex items-center gap-2 rounded-full bg-leonel-ink text-white px-5 py-2.5 text-sm font-bold hover:bg-leonel-blue">
          <Plus size={16} /> Nuevo producto
        </button>
      </div>

      <div className="mt-5 relative max-w-md">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-leonel-slate" />
        <input data-testid="inv-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por nombre…" className="w-full rounded-full border-2 border-leonel-line bg-white pl-9 pr-4 py-2.5 text-sm focus:border-leonel-blue outline-none" />
      </div>

      <div className="mt-6 overflow-x-auto rounded-xl border border-leonel-line bg-white">
        <table className="w-full text-sm">
          <thead className="bg-leonel-cream text-left">
            <tr>
              <th className="p-3 font-bold">Producto</th>
              <th className="p-3 font-bold">Categoría</th>
              <th className="p-3 font-bold text-right">Precio</th>
              <th className="p-3 font-bold text-center">Local 1</th>
              <th className="p-3 font-bold text-center">Local 2</th>
              <th className="p-3 font-bold text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 && (
              <tr><td colSpan={6} className="p-10 text-center text-leonel-slate"><Package className="mx-auto mb-2" /> Sin productos.</td></tr>
            )}
            {items.map((p) => (
              <tr key={p.id} className="border-t border-leonel-line hover:bg-leonel-cream/40" data-testid={`row-${p.id}`}>
                <td className="p-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded bg-leonel-blue-soft overflow-hidden">
                      {p.image_url && <img src={p.image_url} alt="" className="w-full h-full object-cover" />}
                    </div>
                    <div>
                      <div className="font-bold">{p.name}</div>
                      <div className="text-xs text-leonel-slate line-clamp-1">{p.description}</div>
                    </div>
                  </div>
                </td>
                <td className="p-3 capitalize">{p.category}</td>
                <td className="p-3 text-right font-bold">{formatMoney(p.price)}</td>
                <td className="p-3 text-center">{p.stock?.local1 ?? 0}</td>
                <td className="p-3 text-center">{p.stock?.local2 ?? 0}</td>
                <td className="p-3 text-right">
                  <button onClick={() => setEditing(p)} data-testid={`edit-${p.id}`} className="inline-flex items-center gap-1 rounded-md border border-leonel-line px-2.5 py-1.5 text-xs font-bold hover:bg-leonel-blue-soft mr-2"><Edit3 size={12} /> Editar</button>
                  <button onClick={() => del(p.id)} data-testid={`del-${p.id}`} className="inline-flex items-center gap-1 rounded-md border border-leonel-red/40 text-leonel-red px-2.5 py-1.5 text-xs font-bold hover:bg-leonel-red hover:text-white"><Trash2 size={12} /> Eliminar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-leonel-ink/50 p-4">
          <form onSubmit={save} className="bg-white rounded-2xl p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto" data-testid="product-modal">
            <div className="flex justify-between items-center">
              <h3 className="font-display font-black text-xl">{editing.id ? "Editar producto" : "Nuevo producto"}</h3>
              <button type="button" onClick={() => setEditing(null)} className="rounded-full p-1.5 hover:bg-leonel-line/40"><X size={16} /></button>
            </div>
            <div className="mt-4 space-y-3">
              <input data-testid="product-name" required placeholder="Nombre del producto" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} className="w-full rounded-md border-2 border-leonel-line px-3 py-2 focus:border-leonel-blue outline-none" />
              <div className="grid grid-cols-2 gap-3">
                <select value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })} className="rounded-md border-2 border-leonel-line px-3 py-2 bg-white" data-testid="product-cat">
                  <option value="ropa">Ropa</option>
                  <option value="electronica">Electrónica</option>
                  <option value="juguetes">Juguetes</option>
                </select>
                <input type="number" min="0" step="1" placeholder="Precio" value={editing.price} onChange={(e) => setEditing({ ...editing, price: e.target.value })} className="rounded-md border-2 border-leonel-line px-3 py-2 focus:border-leonel-blue outline-none" data-testid="product-price" />
              </div>
              <textarea placeholder="Descripción" value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} rows={2} className="w-full rounded-md border-2 border-leonel-line px-3 py-2 focus:border-leonel-blue outline-none" />
              <input placeholder="URL de imagen" value={editing.image_url} onChange={(e) => setEditing({ ...editing, image_url: e.target.value })} className="w-full rounded-md border-2 border-leonel-line px-3 py-2 focus:border-leonel-blue outline-none" />
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-leonel-slate">Stock Local 1</label>
                  <input data-testid="stock-l1" type="number" min="0" value={editing.stock.local1} onChange={(e) => setEditing({ ...editing, stock: { ...editing.stock, local1: e.target.value } })} className="mt-1 w-full rounded-md border-2 border-leonel-line px-3 py-2 focus:border-leonel-blue outline-none" />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-leonel-slate">Stock Local 2</label>
                  <input data-testid="stock-l2" type="number" min="0" value={editing.stock.local2} onChange={(e) => setEditing({ ...editing, stock: { ...editing.stock, local2: e.target.value } })} className="mt-1 w-full rounded-md border-2 border-leonel-line px-3 py-2 focus:border-leonel-blue outline-none" />
                </div>
              </div>
              <label className="inline-flex items-center gap-2 text-sm">
                <input type="checkbox" checked={editing.active} onChange={(e) => setEditing({ ...editing, active: e.target.checked })} /> Mostrar en tienda pública
              </label>
            </div>
            <button data-testid="save-product-btn" className="mt-5 w-full rounded-full bg-leonel-ink text-white font-bold py-2.5 hover:bg-leonel-blue inline-flex items-center justify-center gap-2"><Save size={14} /> Guardar</button>
          </form>
        </div>
      )}
    </AdminLayout>
  );
}
