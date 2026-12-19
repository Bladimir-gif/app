import { useState } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import { toast } from "sonner";
import { Lock } from "lucide-react";
import { useAuth } from "../../lib/auth";
import { formatApiErrorDetail } from "../../lib/api";
import Logo from "../../components/Logo";

export default function AdminLogin() {
  const { user, login } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState("admin@novedadesleonel.com");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  if (user && user !== false) return <Navigate to="/admin" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await login(email.trim().toLowerCase(), password);
      toast.success("Bienvenido");
      nav("/admin");
    } catch (e2) {
      toast.error(formatApiErrorDetail(e2.response?.data?.detail) || "No se pudo iniciar sesión");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-leonel-cream">
      <div className="hidden lg:flex relative bg-leonel-ink text-white p-12 flex-col justify-between overflow-hidden">
        <div className="absolute inset-0 leonel-stripes opacity-20" />
        <div className="relative">
          <Logo size={48} withText />
        </div>
        <div className="relative max-w-md">
          <h2 className="font-display font-black text-4xl text-balance">Panel privado del equipo Leonel</h2>
          <p className="mt-4 text-white/80">Gestiona inventario, recibe pedidos en tiempo real, sortea rifas y revisa los puntos de tus clientes desde un solo lugar.</p>
        </div>
        <div className="relative text-xs text-white/60">CU CU YUC · Solo personal autorizado</div>
      </div>

      <div className="flex items-center justify-center p-8">
        <form onSubmit={submit} className="w-full max-w-sm" data-testid="admin-login-form">
          <div className="lg:hidden mb-6"><Logo /></div>
          <div className="inline-flex items-center gap-2 rounded-full bg-leonel-blue-soft text-leonel-blue-deep px-3 py-1 text-xs font-bold uppercase tracking-wider">
            <Lock size={14} /> Acceso administradores
          </div>
          <h1 className="mt-3 font-display font-black text-3xl">Inicia sesión</h1>
          <p className="text-leonel-slate text-sm mt-1">Solo el personal autorizado puede entrar.</p>
          <div className="mt-6 space-y-3">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-leonel-slate">Correo</label>
              <input data-testid="admin-email-input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 w-full rounded-md border-2 border-leonel-line px-4 py-3 bg-white focus:border-leonel-blue outline-none" />
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-leonel-slate">Contraseña</label>
              <input data-testid="admin-password-input" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1 w-full rounded-md border-2 border-leonel-line px-4 py-3 bg-white focus:border-leonel-blue outline-none" />
            </div>
            <button data-testid="admin-login-btn" disabled={busy} className="w-full rounded-full bg-leonel-ink text-white py-3 font-bold hover:bg-leonel-blue transition-colors disabled:opacity-50">
              {busy ? "Entrando…" : "Entrar al panel"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
