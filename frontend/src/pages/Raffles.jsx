import { useEffect, useState } from "react";
import { Ticket, Trophy, Clock } from "lucide-react";
import { toast } from "sonner";
import { api, formatMoney, formatApiErrorDetail } from "../lib/api";
import PublicLayout from "../components/PublicLayout";

export default function Raffles() {
  const [raffles, setRaffles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(null); // raffle obj
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const load = () => api.get("/raffles").then((r) => setRaffles(r.data || [])).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const enter = async (e) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return toast.error("Completa tu nombre y teléfono");
    setSubmitting(true);
    try {
      const { data } = await api.post(`/raffles/${open.id}/enter`, { name, phone });
      toast.success(`¡Estás dentro! Tu boleto: ${data.ticket}`);
      setOpen(null); setName(""); setPhone("");
      load();
    } catch (e2) {
      toast.error(formatApiErrorDetail(e2.response?.data?.detail));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PublicLayout>
      <section className="mx-auto max-w-7xl px-6 lg:px-10 py-10">
        <div className="rounded-3xl bg-leonel-ink text-white p-8 sm:p-10 relative overflow-hidden">
          <div className="absolute right-[-40px] top-[-40px] w-60 h-60 leonel-stripes opacity-20 rounded-full" />
          <div className="relative">
            <div className="inline-flex items-center gap-2 rounded-full bg-leonel-yellow text-leonel-ink px-3 py-1 text-xs font-bold uppercase tracking-wider">
              <Trophy size={14} /> Rifas en vivo
            </div>
            <h1 className="mt-4 font-display font-black text-4xl sm:text-5xl text-balance">
              Premios reales, sorteos transparentes
            </h1>
            <p className="mt-2 text-white/80 max-w-xl">Participa con tu nombre y teléfono. Anunciamos al ganador en vivo.</p>
          </div>
        </div>

        <div className="mt-10 grid md:grid-cols-2 gap-5">
          {loading && <div className="text-leonel-slate">Cargando rifas…</div>}
          {!loading && raffles.length === 0 && (
            <div className="text-leonel-slate">No hay rifas activas por ahora. ¡Vuelve pronto!</div>
          )}
          {raffles.map((r) => (
            <article key={r.id} data-testid={`raffle-card-${r.id}`} className="rounded-2xl bg-white border border-leonel-line overflow-hidden hover:-translate-y-1 hover:shadow-xl transition-all duration-300">
              <div className="aspect-[16/9] bg-leonel-blue-soft overflow-hidden">
                {r.image_url ? <img src={r.image_url} alt={r.title} className="w-full h-full object-cover" /> : (
                  <div className="grid place-items-center h-full text-leonel-slate"><Ticket size={48} /></div>
                )}
              </div>
              <div className="p-5">
                <div className="flex items-center gap-2">
                  <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full ${r.status === "activa" ? "bg-emerald-100 text-emerald-700" : r.status === "finalizada" ? "bg-leonel-yellow/40 text-leonel-ink" : "bg-leonel-line text-leonel-slate"}`}>
                    {r.status}
                  </span>
                  <span className="text-xs text-leonel-slate inline-flex items-center gap-1">
                    <Clock size={12} /> {r.participants?.length || 0} participantes
                  </span>
                </div>
                <h3 className="mt-2 font-display font-black text-2xl">{r.title}</h3>
                <p className="mt-1 text-sm text-leonel-slate">{r.description}</p>
                <div className="mt-3 rounded-lg bg-leonel-yellow/30 border border-leonel-yellow px-3 py-2 text-sm">
                  <span className="font-bold">Premio:</span> {r.prize}
                </div>
                {r.winner && (
                  <div className="mt-3 rounded-lg bg-leonel-blue-soft px-3 py-2 text-sm">
                    🎉 Ganador: <strong>{r.winner.name}</strong> · Boleto {r.winner.ticket}
                  </div>
                )}
                <div className="mt-4 flex items-center justify-between gap-3">
                  <div className="text-sm text-leonel-slate">{r.ticket_price > 0 ? `Boleto: ${formatMoney(r.ticket_price)}` : "Participación gratis"}</div>
                  <button
                    disabled={r.status !== "activa"}
                    onClick={() => setOpen(r)}
                    data-testid={`raffle-enter-${r.id}`}
                    className="rounded-full bg-leonel-red text-white px-4 py-2 text-sm font-bold hover:bg-leonel-red/90 disabled:opacity-40"
                  >
                    {r.status === "activa" ? "Participar" : "Cerrada"}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {open && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-leonel-ink/50 p-4">
          <form onSubmit={enter} className="bg-white rounded-2xl p-6 max-w-sm w-full" data-testid="raffle-modal">
            <h3 className="font-display font-black text-2xl">{open.title}</h3>
            <p className="text-sm text-leonel-slate mt-1">Completa tus datos para participar.</p>
            <div className="mt-4 space-y-2.5">
              <input data-testid="raffle-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Tu nombre" className="w-full rounded-md border-2 border-leonel-line px-3 py-2.5 text-sm focus:border-leonel-blue outline-none" />
              <input data-testid="raffle-phone" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Teléfono / WhatsApp" className="w-full rounded-md border-2 border-leonel-line px-3 py-2.5 text-sm focus:border-leonel-blue outline-none" />
            </div>
            <div className="mt-5 flex gap-2">
              <button type="button" onClick={() => setOpen(null)} className="flex-1 rounded-full border-2 border-leonel-line text-leonel-ink py-2.5 font-bold">Cancelar</button>
              <button disabled={submitting} type="submit" data-testid="raffle-submit" className="flex-1 rounded-full bg-leonel-red text-white py-2.5 font-bold disabled:opacity-50">{submitting ? "..." : "Confirmar"}</button>
            </div>
          </form>
        </div>
      )}
    </PublicLayout>
  );
}
