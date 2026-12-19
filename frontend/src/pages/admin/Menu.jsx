import { useEffect, useState } from "react";
import { Plus, Trash2, Edit3, Save, X } from "lucide-react";
import { toast } from "sonner";
import { Switch } from "../../components/ui/switch";
import { api, formatMoney, formatApiErrorDetail } from "../../lib/api";
import AdminLayout from "../../components/AdminLayout";

const blank = { name: "", description: "", price: 0, image_url: "", available: true, category: "Cena" };

export default function AdminMenu() {
  const [items, setItems] = useState([]);
  const [editing, setEditing] = useState(null);

  const load = () => api.get("/admin/dishes").then((r) => setItems(r.data || []));
  useEffect(() => { load(); }, []);

  const toggle = async (d, available) => {
    try {
      await api.patch(`/admin/dishes/${d.id}/availability`, null, { params: { available } });
      setItems((p) => p.map((x) => x.id === d.id ? { ...x, available } : x));
    } catch (e) { toast.error(formatApiErrorDetail(e.response?.data?.detail)); }
  };

  const save = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...editing, price: Number(editing.price) };
      if (editing.id) await api.put(`/admin/dishes/${editing.id}`, payload);
      else await api.post("/admin/dishes", payload);
      toast.success("Guardado");
      setEditing(null);
      load();
    } catch (e2) { toast.error(formatApiErrorDetail(e2.response?.data?.detail)); }
  };

  const del = async (id) => {
    if (!window.confirm("¿Eliminar platillo?")) return;
    try { await api.delete(`/admin/dishes/${id}`); toast.success("Eliminado"); load(); }
    catch (e) { toast.error(formatApiErrorDetail(e.response?.data?.detail)); }
  };

  return (
    <AdminLayout>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display font-black text-3xl">Menú de cenas</h1>
          <p className="text-leonel-slate">Activa o desactiva platillos en tiempo real.</p>
        </div>
        <button onClick={() => setEditing({ ...blank })} data-testid="new-dish-btn" className="inline-flex items-center gap-2 rounded-full bg-leonel-red text-white px-5 py-2.5 text-sm font-bold hover:bg-leonel-red/90">
          <Plus size={16} /> Nuevo platillo
        </button>
      </div>

      <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((d) => (
          <article key={d.id} data-testid={`dish-${d.id}`} className="rounded-xl bg-white border border-leonel-line overflow-hidden">
            <div className="aspect-[16/10] bg-leonel-blue-soft overflow-hidden">
              {d.image_url && <img src={d.image_url} alt={d.name} className="w-full h-full object-cover" />}
            </div>
            <div className="p-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-base leading-snug">{d.name}</h3>
                <Switch checked={d.available} onCheckedChange={(v) => toggle(d, v)} data-testid={`avail-${d.id}`} />
              </div>
              <p className="text-xs text-leonel-slate mt-1 line-clamp-2">{d.description}</p>
              <div className="mt-3 flex items-center justify-between">
                <span className="font-display font-black text-leonel-blue-deep">{formatMoney(d.price)}</span>
                <div className="flex gap-2">
                  <button onClick={() => setEditing(d)} data-testid={`edit-dish-${d.id}`} className="rounded-md border border-leonel-line px-2.5 py-1.5 text-xs font-bold hover:bg-leonel-blue-soft inline-flex items-center gap-1"><Edit3 size={12}/> Editar</button>
                  <button onClick={() => del(d.id)} data-testid={`del-dish-${d.id}`} className="rounded-md border border-leonel-red/40 text-leonel-red px-2.5 py-1.5 text-xs font-bold hover:bg-leonel-red hover:text-white"><Trash2 size={12}/></button>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-leonel-ink/50 p-4">
          <form onSubmit={save} className="bg-white rounded-2xl p-6 max-w-lg w-full" data-testid="dish-modal">
            <div className="flex justify-between items-center">
              <h3 className="font-display font-black text-xl">{editing.id ? "Editar platillo" : "Nuevo platillo"}</h3>
              <button type="button" onClick={() => setEditing(null)} className="rounded-full p-1.5 hover:bg-leonel-line/40"><X size={16} /></button>
            </div>
            <div className="mt-4 space-y-3">
              <input required placeholder="Nombre" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} className="w-full rounded-md border-2 border-leonel-line px-3 py-2 focus:border-leonel-blue outline-none" data-testid="dish-name" />
              <textarea placeholder="Descripción" rows={2} value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} className="w-full rounded-md border-2 border-leonel-line px-3 py-2 focus:border-leonel-blue outline-none" />
              <div className="grid grid-cols-2 gap-3">
                <input type="number" min="0" placeholder="Precio" value={editing.price} onChange={(e) => setEditing({ ...editing, price: e.target.value })} className="rounded-md border-2 border-leonel-line px-3 py-2 focus:border-leonel-blue outline-none" data-testid="dish-price" />
                <input placeholder="Categoría (Cena, Bebida…)" value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })} className="rounded-md border-2 border-leonel-line px-3 py-2 focus:border-leonel-blue outline-none" />
              </div>
              <input placeholder="URL de imagen" value={editing.image_url} onChange={(e) => setEditing({ ...editing, image_url: e.target.value })} className="w-full rounded-md border-2 border-leonel-line px-3 py-2 focus:border-leonel-blue outline-none" />
              <label className="inline-flex items-center gap-2 text-sm">
                <input type="checkbox" checked={editing.available} onChange={(e) => setEditing({ ...editing, available: e.target.checked })} /> Disponible para pedido
              </label>
            </div>
            <button data-testid="save-dish-btn" className="mt-5 w-full rounded-full bg-leonel-ink text-white font-bold py-2.5 hover:bg-leonel-blue inline-flex items-center justify-center gap-2"><Save size={14} /> Guardar</button>
          </form>
        </div>
      )}
    </AdminLayout>
  );
}
