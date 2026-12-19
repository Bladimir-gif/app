import { useEffect, useState } from "react";
import { Plus, Trash2, Edit3, Save, X, Trophy, Users } from "lucide-react";
import { toast } from "sonner";
import { api, formatMoney, formatApiErrorDetail } from "../../lib/api";
import AdminLayout from "../../components/AdminLayout";

const blank = {
  title: "", description: "", prize: "", image_url: "", draw_date: "",
  ticket_price: 0, status: "activa",
};

export default function AdminRaffles() {
  const [list, setList] = useState([]);
  const [editing, setEditing] = useState(null);
  const [seeing, setSeeing] = useState(null);

  const load = () => api.get("/admin/raffles").then((r) => setList(r.data || []));
  useEffect(() => { load(); }, []);

  const save = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...editing, ticket_price: Number(editing.ticket_price) || 0 };
      if (editing.id) await api.put(`/admin/raffles/${editing.id}`, payload);
      else await api.post("/admin/raffles", payload);
      toast.success("Guardado");
      setEditing(null);
      load();
    } catch (e2) { toast.error(formatApiErrorDetail(e2.response?.data?.detail)); }
  };

  const del = async (id) => {
    if (!window.confirm("¿Eliminar rifa?")) return;
    try { await api.delete(`/admin/raffles/${id}`); load(); }
    catch (e) { toast.error(formatApiErrorDetail(e.response?.data?.detail)); }
  };

  const draw = async (id) => {
    if (!window.confirm("¿Sortear ahora? Esta acción cierra la rifa.")) return;
    try {
      const { data } = await api.post(`/admin/raffles/${id}/draw`);
      toast.success(`🎉 Ganador: ${data.winner.name} (${data.winner.ticket})`);
      load();
    } catch (e) { toast.error(formatApiErrorDetail(e.response?.data?.detail)); }
  };

  return (
    <AdminLayout>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display font-black text-3xl">Rifas y sorteos</h1>
          <p className="text-leonel-slate">Crea rifas, ve participantes y sortea al ganador al azar.</p>
        </div>
        <button onClick={() => setEditing({ ...blank })} data-testid="new-raffle-btn" className="inline-flex items-center gap-2 rounded-full bg-leonel-ink text-white px-5 py-2.5 text-sm font-bold hover:bg-leonel-blue">
          <Plus size={16} /> Nueva rifa
        </button>
      </div>

      <div className="mt-6 grid md:grid-cols-2 gap-4">
        {list.map((r) => (
          <article key={r.id} data-testid={`raffle-row-${r.id}`} className="rounded-xl bg-white border border-leonel-line overflow-hidden">
            <div className="aspect-[16/9] bg-leonel-blue-soft overflow-hidden">
              {r.image_url && <img src={r.image_url} alt={r.title} className="w-full h-full object-cover" />}
            </div>
            <div className="p-5">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-black text-xl">{r.title}</h3>
                <span className={`text-[10px] font-bold uppercase rounded-full px-2 py-1 ${r.status === "activa" ? "bg-emerald-100 text-emerald-700" : r.status === "finalizada" ? "bg-leonel-yellow/40 text-leonel-ink" : "bg-leonel-line text-leonel-slate"}`}>{r.status}</span>
              </div>
              <p className="text-sm text-leonel-slate line-clamp-2 mt-1">{r.description}</p>
              <div className="mt-2 text-sm"><span className="font-bold">Premio:</span> {r.prize}</div>
              <div className="mt-1 text-xs text-leonel-slate">Boleto: {formatMoney(r.ticket_price)} · {r.participants?.length || 0} participantes</div>
              {r.winner && <div className="mt-2 rounded-md bg-leonel-yellow/40 px-2 py-1 text-xs font-bold inline-flex items-center gap-1"><Trophy size={12} /> {r.winner.name} · {r.winner.ticket}</div>}
              <div className="mt-4 flex flex-wrap gap-2">
                <button onClick={() => setSeeing(r)} data-testid={`see-${r.id}`} className="rounded-md border border-leonel-line px-3 py-1.5 text-xs font-bold hover:bg-leonel-blue-soft inline-flex items-center gap-1"><Users size={12}/> Ver participantes</button>
                <button onClick={() => setEditing(r)} data-testid={`edit-raffle-${r.id}`} className="rounded-md border border-leonel-line px-3 py-1.5 text-xs font-bold hover:bg-leonel-blue-soft inline-flex items-center gap-1"><Edit3 size={12}/> Editar</button>
                {r.status !== "finalizada" && (
                  <button onClick={() => draw(r.id)} data-testid={`draw-${r.id}`} className="rounded-md bg-leonel-red text-white px-3 py-1.5 text-xs font-bold hover:bg-leonel-red/90 inline-flex items-center gap-1"><Trophy size={12}/> Sortear ganador</button>
                )}
                <button onClick={() => del(r.id)} data-testid={`del-raffle-${r.id}`} className="rounded-md border border-leonel-red/40 text-leonel-red px-3 py-1.5 text-xs font-bold hover:bg-leonel-red hover:text-white"><Trash2 size={12} /></button>
              </div>
            </div>
          </article>
        ))}
        {list.length === 0 && <div className="text-leonel-slate">Aún no hay rifas creadas.</div>}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-leonel-ink/50 p-4">
          <form onSubmit={save} className="bg-white rounded-2xl p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto" data-testid="raffle-form">
            <div className="flex justify-between items-center">
              <h3 className="font-display font-black text-xl">{editing.id ? "Editar rifa" : "Nueva rifa"}</h3>
              <button type="button" onClick={() => setEditing(null)} className="rounded-full p-1.5 hover:bg-leonel-line/40"><X size={16} /></button>
            </div>
            <div className="mt-4 space-y-3">
              <input required placeholder="Título" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} className="w-full rounded-md border-2 border-leonel-line px-3 py-2 focus:border-leonel-blue outline-none" data-testid="raffle-title" />
              <textarea placeholder="Descripción" rows={2} value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} className="w-full rounded-md border-2 border-leonel-line px-3 py-2 focus:border-leonel-blue outline-none" />
              <input required placeholder="Premio" value={editing.prize} onChange={(e) => setEditing({ ...editing, prize: e.target.value })} className="w-full rounded-md border-2 border-leonel-line px-3 py-2 focus:border-leonel-blue outline-none" data-testid="raffle-prize" />
              <input placeholder="URL imagen" value={editing.image_url} onChange={(e) => setEditing({ ...editing, image_url: e.target.value })} className="w-full rounded-md border-2 border-leonel-line px-3 py-2 focus:border-leonel-blue outline-none" />
              <div className="grid grid-cols-2 gap-3">
                <input type="number" min="0" placeholder="Precio boleto (0 si es gratis)" value={editing.ticket_price} onChange={(e) => setEditing({ ...editing, ticket_price: e.target.value })} className="rounded-md border-2 border-leonel-line px-3 py-2 focus:border-leonel-blue outline-none" data-testid="raffle-price" />
                <select value={editing.status} onChange={(e) => setEditing({ ...editing, status: e.target.value })} className="rounded-md border-2 border-leonel-line px-3 py-2 bg-white">
                  <option value="activa">Activa</option>
                  <option value="cerrada">Cerrada</option>
                  <option value="finalizada">Finalizada</option>
                </select>
              </div>
            </div>
            <button data-testid="save-raffle-btn" className="mt-5 w-full rounded-full bg-leonel-ink text-white font-bold py-2.5 hover:bg-leonel-blue inline-flex items-center justify-center gap-2"><Save size={14} /> Guardar</button>
          </form>
        </div>
      )}

      {seeing && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-leonel-ink/50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center">
              <h3 className="font-display font-black text-lg">Participantes · {seeing.title}</h3>
              <button onClick={() => setSeeing(null)} className="rounded-full p-1.5 hover:bg-leonel-line/40"><X size={16} /></button>
            </div>
            <div className="mt-3 space-y-1 text-sm">
              {(seeing.participants || []).length === 0 && <div className="text-leonel-slate">Aún no hay participantes.</div>}
              {(seeing.participants || []).map((p, i) => (
                <div key={i} className="flex justify-between border-b border-leonel-line py-2">
                  <div><div className="font-bold">{p.name}</div><div className="text-xs text-leonel-slate">{p.phone}</div></div>
                  <div className="text-xs font-mono text-leonel-blue-deep">{p.ticket}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
