import { Link, NavLink, useLocation } from "react-router-dom";
import { ShoppingBag, UtensilsCrossed, Ticket, Gift, Menu, X, Phone } from "lucide-react";
import { useState } from "react";
import Logo from "./Logo";
import { useCart } from "../lib/cart";

const links = [
  { to: "/", label: "Inicio" },
  { to: "/cenas", label: "Cenas", icon: UtensilsCrossed },
  { to: "/tienda", label: "Tienda", icon: ShoppingBag },
  { to: "/rifas", label: "Rifas", icon: Ticket },
  { to: "/lealtad", label: "Mis Puntos", icon: Gift },
];

export default function PublicLayout({ children }) {
  const { count } = useCart();
  const [open, setOpen] = useState(false);
  const loc = useLocation();

  return (
    <div className="min-h-screen bg-leonel-cream">
      <header className="sticky top-0 z-40 border-b border-leonel-line bg-leonel-cream/85 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10 py-3 flex items-center justify-between gap-4">
          <Logo />
          <nav className="hidden md:flex items-center gap-1">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === "/"}
                data-testid={`nav-${l.to.replace("/", "") || "home"}`}
                className={({ isActive }) =>
                  `px-4 py-2 rounded-full text-sm font-semibold transition-colors duration-200 ${
                    isActive ? "bg-leonel-blue text-white shadow-sm" : "text-leonel-ink hover:bg-leonel-blue-soft"
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <Link
              to="/cenas"
              data-testid="cart-pill"
              className="relative inline-flex items-center gap-2 rounded-full border-2 border-leonel-ink bg-white px-3 sm:px-4 py-2 text-sm font-bold text-leonel-ink hover:bg-leonel-yellow transition-colors duration-200"
            >
              <ShoppingBag size={16} strokeWidth={2.2} />
              <span className="hidden sm:inline">Carrito</span>
              {count > 0 && (
                <span className="ml-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-leonel-red px-1.5 text-[11px] font-bold text-white">
                  {count}
                </span>
              )}
            </Link>
            <button
              onClick={() => setOpen((o) => !o)}
              data-testid="mobile-menu-btn"
              className="md:hidden inline-flex items-center justify-center rounded-full border-2 border-leonel-ink bg-white p-2 text-leonel-ink hover:bg-leonel-yellow"
              aria-label="Menú"
            >
              {open ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
        {open && (
          <div className="md:hidden border-t border-leonel-line bg-white">
            <div className="mx-auto max-w-7xl px-4 py-2 flex flex-col">
              {links.map((l) => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  end={l.to === "/"}
                  onClick={() => setOpen(false)}
                  data-testid={`mnav-${l.to.replace("/", "") || "home"}`}
                  className={({ isActive }) =>
                    `px-3 py-3 rounded-md text-sm font-semibold ${
                      isActive ? "bg-leonel-blue text-white" : "text-leonel-ink hover:bg-leonel-blue-soft"
                    }`
                  }
                >
                  {l.label}
                </NavLink>
              ))}
            </div>
          </div>
        )}
      </header>

      <main key={loc.pathname} className="animate-fade-up">{children}</main>

      <footer className="mt-24 border-t border-leonel-line bg-white">
        <div className="mx-auto max-w-7xl px-6 py-12 grid gap-10 md:grid-cols-3">
          <div>
            <Logo />
            <p className="mt-4 text-sm text-leonel-slate max-w-xs">
              Tu tienda de barrio con ropa, electrónica, juguetes y las cenas más sabrosas. Pide en línea, recoge en local o
              acumula puntos en cada compra.
            </p>
          </div>
          <div>
            <div className="text-xs uppercase tracking-[0.2em] text-leonel-slate font-bold mb-3">Contacto</div>
            <a href="https://wa.me/529994512866" className="flex items-center gap-2 text-leonel-ink font-semibold hover:text-leonel-blue">
              <Phone size={16} /> WhatsApp 999 451 2866
            </a>
            <p className="mt-3 text-sm text-leonel-slate">Atención en nuestros 2 locales · Lun–Dom 10:00 – 22:00</p>
          </div>
          <div>
            <div className="text-xs uppercase tracking-[0.2em] text-leonel-slate font-bold mb-3">Acceso</div>
            <Link to="/admin/login" className="text-sm font-semibold text-leonel-ink hover:text-leonel-red" data-testid="footer-admin-login">
              Acceso administradores →
            </Link>
            <p className="mt-3 text-xs text-leonel-slate">© {new Date().getFullYear()} Novedades Leonel · CU CU YUC</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
