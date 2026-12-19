import { useEffect, useRef, useState } from "react";
import { Upload, Image as ImageIcon, X, AlertCircle } from "lucide-react";
import { api, formatApiErrorDetail } from "../lib/api";
import { toast } from "sonner";

export default function ImageUploader({ value, onChange, folder = "products", label = "Imagen" }) {
  const fileRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [configured, setConfigured] = useState(true);

  useEffect(() => {
    api.get("/admin/upload/status").then((r) => setConfigured(!!r.data?.configured)).catch(() => {});
  }, []);

  const onPick = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) return toast.error("Máx 5MB");
    if (!["image/jpeg", "image/png", "image/webp", "image/jpg"].includes(file.type))
      return toast.error("Solo JPG, PNG o WebP");
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const { data } = await api.post(`/admin/upload?folder=${folder}`, fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      onChange(data.url);
      toast.success("Imagen subida");
    } catch (e2) {
      toast.error(formatApiErrorDetail(e2.response?.data?.detail) || "Error al subir");
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <div data-testid={`image-uploader-${folder}`}>
      <label className="text-xs font-bold uppercase tracking-wider text-leonel-slate">{label}</label>
      <div className="mt-1 flex items-start gap-3">
        {value ? (
          <div className="relative w-24 h-24 rounded-lg overflow-hidden border border-leonel-line">
            <img src={value} alt="" className="w-full h-full object-cover" />
            <button type="button" onClick={() => onChange("")} className="absolute top-1 right-1 rounded-full bg-leonel-red text-white p-1 hover:bg-leonel-red/90"><X size={12} /></button>
          </div>
        ) : (
          <div className="w-24 h-24 rounded-lg border-2 border-dashed border-leonel-line bg-leonel-cream grid place-items-center text-leonel-slate">
            <ImageIcon size={24} />
          </div>
        )}
        <div className="flex-1 space-y-2">
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={onPick} className="hidden" />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={busy || !configured}
            data-testid="upload-image-btn"
            className="inline-flex items-center gap-2 rounded-md border-2 border-leonel-line bg-white px-3 py-2 text-sm font-bold hover:border-leonel-blue disabled:opacity-50"
          >
            <Upload size={14} /> {busy ? "Subiendo…" : "Subir desde galería"}
          </button>
          <input
            type="url"
            value={value || ""}
            onChange={(e) => onChange(e.target.value)}
            placeholder="…o pega una URL"
            className="w-full rounded-md border-2 border-leonel-line bg-white px-3 py-2 text-xs focus:border-leonel-blue outline-none"
          />
          {!configured && (
            <div className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded-md px-2 py-1.5 inline-flex items-start gap-1">
              <AlertCircle size={12} className="mt-0.5 shrink-0" />
              Carga directa desactivada. Falta configurar Supabase. Mientras, pega una URL.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
