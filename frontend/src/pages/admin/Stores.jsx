import { useEffect, useState } from "react";
import { Save, MapPin, Power } from "lucide-react";
import { toast } from "sonner";
import { api, formatApiErrorDetail } from "../../lib/api";
import { Switch } from "../../components/ui/switch";
import AdminLayout from "../../components/AdminLayout";

export default function AdminStores() {
  const [stores, setStores] = useState([]);
  const [settings, setSettings] = useState({ delivery_fee: 15, whatsapp_country: "+52", apartado_days: 3 });

  const load = () => {
    api.get("/admin/stores").then((r) => setStores(r.data || []));
    api.get("/admin/settings").then((r) => setSettings(r.data || {}));
  };
  useEffect(() => { load(); }, []);

  const toggle = async (sid, active) => {
    try {
      await api.put(`/admin/stores/${sid}`, { active });
      setStores((p) => p.map((s) => s.id === sid ? { ...s, active } : s));
      toast.success(`${sid}: ${active ? "Encendido" : "Apagado"}`);
    } catch (e) { toast.error(formatApiErrorDetail(e.response?.data?.detail)); }
  };

  const updateName = async (sid, field, val) => {
    setStores((p) => p.map((s) => s.id === sid ? { ...s, [field]: val } : s));
  };

  const saveStore = async (s) => {
    try {
      await api.put(`/admin/stores/${s.id}`, { name: s.name, location: s.location });
      toast.success("Local guardado");
    } catch (e) { toast.error(formatApiErrorDetail(e.response?.data?.detail)); }
  };

  const saveSettings = async () => {
    try {
      await api.put("/admin/settings", {
        delivery_fee: Number(settings.delivery_fee),
        whatsapp_country: settings.whatsapp_country,
        apartado_days: Number(settings.apartado_days),
      });
      toast.success("Configuración guardada");
    } catch (e) { toast.error(formatApiErrorDetail(e.response?.data?.detail)); }
  };

  return (
    <AdminLayout>
      <h1 className="font-display font-black text-3xl">Locales y configuración</h1>
      <p className="text-leonel-slate">Activa o apaga locales en un toque. Si está apagado, los clientes no ven sus productos.</p>

      <div className="mt-6 grid md:grid-cols-2 gap-4">
        {stores.map((s) => (
          <article key={s.id} data-testid={`store-${s.id}`} className={`rounded-xl border-2 p-5 transition-colors ${s.active ? "bg-white border-leonel-blue/40" : "bg-leonel-line/30 border-leonel-line"}`}>
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className={`w-3 h-3 rounded-full ${s.id === "local1" ? "bg-leonel-blue" : "bg-leonel-red"} ${s.active ? "" : "opacity-30"}`} />
                <div>
                  <div className="font-display font-black text-xl">{s.name}</div>
                  <div className="text-xs text-leonel-slate">ID: {s.id}</div>
                </div>
              </div>
              <Switch checked={s.active} onCheckedChange={(v) => toggle(s.id, v)} data-testid={`toggle-${s.id}`} />
            </div>

            <div className="mt-4 space-y-2">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-leonel-slate">Nombre</label>
                <input value={s.name} onChange={(e) => updateName(s.id, "name", e.target.value)} className="mt-1 w-full rounded-md border-2 border-leonel-line bg-white px-3 py-2 text-sm focus:border-leonel-blue outline-none" data-testid={`name-${s.id}`} />
              </div>
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-leonel-slate">Ubicación</label>
                <input value={s.location} onChange={(e) => updateName(s.id, "location", e.target.value)} className="mt-1 w-full rounded-md border-2 border-leonel-line bg-white px-3 py-2 text-sm focus:border-leonel-blue outline-none" data-testid={`loc-${s.id}`} />
              </div>
              <button onClick={() => saveStore(s)} data-testid={`save-store-${s.id}`} className="inline-flex items-center gap-1.5 rounded-md border border-leonel-line bg-white px-3 py-1.5 text-xs font-bold hover:bg-leonel-blue-soft">
                <Save size={12} /> Guardar
              </button>
            </div>

            <div className="mt-3 inline-flex items-center gap-1.5 text-xs text-leonel-slate">
              <Power size={12} className={s.active ? "text-emerald-600" : "text-leonel-slate"} />
              <span className="font-bold">{s.active ? "Visible para clientes" : "Oculto (apagado)"}</span>
            </div>
          </article>
        ))}
      </div>

      <h2 className="font-display font-black text-2xl mt-12">Configuración general</h2>
      <div className="mt-4 grid md:grid-cols-3 gap-3 max-w-3xl">
        <div>
          <label className="text-xs font-bold uppercase tracking-wider text-leonel-slate">Costo envío domicilio (MXN)</label>
          <input type="number" min="0" value={settings.delivery_fee} onChange={(e) => setSettings({ ...settings, delivery_fee: e.target.value })} className="mt-1 w-full rounded-md border-2 border-leonel-line bg-white px-3 py-2 text-sm focus:border-leonel-blue outline-none" data-testid="delivery-fee-input" />
        </div>
        <div>
          <label className="text-xs font-bold uppercase tracking-wider text-leonel-slate">Lada WhatsApp</label>
          <input value={settings.whatsapp_country} onChange={(e) => setSettings({ ...settings, whatsapp_country: e.target.value })} className="mt-1 w-full rounded-md border-2 border-leonel-line bg-white px-3 py-2 text-sm focus:border-leonel-blue outline-none" data-testid="wa-country-input" />
        </div>
        <div>
          <label className="text-xs font-bold uppercase tracking-wider text-leonel-slate">Días para apartado</label>
          <input type="number" min="1" value={settings.apartado_days} onChange={(e) => setSettings({ ...settings, apartado_days: e.target.value })} className="mt-1 w-full rounded-md border-2 border-leonel-line bg-white px-3 py-2 text-sm focus:border-leonel-blue outline-none" data-testid="apartado-days-input" />
        </div>
      </div>
      <button onClick={saveSettings} data-testid="save-settings-btn" className="mt-4 inline-flex items-center gap-2 rounded-full bg-leonel-ink text-white px-5 py-2.5 text-sm font-bold hover:bg-leonel-blue">
        <Save size={14} /> Guardar configuración
      </button>
    </AdminLayout>
  );
}
