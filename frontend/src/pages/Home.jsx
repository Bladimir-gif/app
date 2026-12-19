import { Link } from "react-router-dom";
import { UtensilsCrossed, ShoppingBag, Ticket, ArrowRight, Sparkles, Star, MapPin } from "lucide-react";
import PublicLayout from "../components/PublicLayout";

export default function Home() {
  return (
    <PublicLayout>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 leonel-stripes-soft" aria-hidden="true" />
        <div className="relative mx-auto max-w-7xl px-6 lg:px-10 pt-12 pb-16 lg:pt-20 lg:pb-24 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full bg-leonel-yellow/40 border border-leonel-yellow px-3 py-1 text-xs font-bold text-leonel-ink uppercase tracking-wider">
              <Sparkles size={14} /> CU CU YUC · Tu tienda de toda la vida
            </div>
            <h1 className="mt-5 font-display font-black tracking-tight text-balance text-5xl sm:text-6xl lg:text-7xl leading-[0.95]">
              <span className="text-leonel-red">Novedades</span> y{" "}
              <span className="text-leonel-blue-deep">cenas calientitas</span>,{" "}
              <span className="underline decoration-leonel-yellow decoration-[8px] underline-offset-4">a un toque</span>.
            </h1>
            <p className="mt-6 text-lg text-leonel-slate max-w-xl leading-relaxed">
              Pide tu cena estilo Rappi, encuentra ropa, electrónica y juguetes para toda la familia, y entra a las rifas
              en vivo. Acumula puntos en cada compra.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/cenas"
                data-testid="hero-cta-cenas"
                className="inline-flex items-center gap-2 rounded-full bg-leonel-red px-6 py-3.5 text-white font-bold shadow-lg shadow-leonel-red/30 hover:bg-leonel-red/90 hover:translate-y-[-2px] transition-all duration-200"
              >
                <UtensilsCrossed size={18} /> Pedir Cena
              </Link>
              <Link
                to="/tienda"
                data-testid="hero-cta-tienda"
                className="inline-flex items-center gap-2 rounded-full bg-leonel-blue px-6 py-3.5 text-white font-bold shadow-lg shadow-leonel-blue/30 hover:bg-leonel-blue-deep transition-all duration-200"
              >
                <ShoppingBag size={18} /> Ver tienda
              </Link>
              <Link
                to="/rifas"
                data-testid="hero-cta-rifas"
                className="inline-flex items-center gap-2 rounded-full border-2 border-leonel-ink bg-white px-6 py-3.5 text-leonel-ink font-bold hover:bg-leonel-yellow transition-all duration-200"
              >
                <Ticket size={18} /> Rifas en vivo
              </Link>
            </div>
            <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-sm text-leonel-slate">
              <div className="inline-flex items-center gap-2"><MapPin size={16} className="text-leonel-blue" /> 2 sucursales</div>
              <div className="inline-flex items-center gap-2"><Star size={16} className="text-leonel-yellow fill-leonel-yellow" /> Programa de puntos</div>
              <div className="inline-flex items-center gap-2"><Sparkles size={16} className="text-leonel-red" /> Pago en efectivo</div>
            </div>
          </div>
          <div className="lg:col-span-5 relative">
            <div className="relative aspect-square rounded-[2.5rem] bg-leonel-blue p-3 shadow-2xl shadow-leonel-blue/40 rotate-2 hover:rotate-0 transition-transform duration-500">
              <div className="w-full h-full rounded-[2rem] bg-white grid place-items-center overflow-hidden">
                <img src="/logo.png" alt="Novedades Leonel" className="w-[78%] h-[78%] object-contain" />
              </div>
              <span className="absolute -top-3 -left-3 rounded-full bg-leonel-yellow px-3 py-1.5 text-xs font-black text-leonel-ink shadow-md">¡5 años!</span>
              <span className="absolute -bottom-4 -right-3 rounded-full bg-leonel-red px-4 py-2 text-xs font-black text-white shadow-md uppercase tracking-wider">Nuevo: Pide en línea</span>
            </div>
            <div className="absolute -bottom-6 left-6 hidden sm:block">
              <div className="bg-white rounded-2xl border border-leonel-line shadow-lg px-5 py-4 max-w-xs">
                <div className="text-[10px] uppercase tracking-[0.2em] text-leonel-slate font-bold">Cena del día</div>
                <div className="font-display font-black text-leonel-ink">Pollo Asado · $120</div>
                <div className="text-xs text-leonel-slate mt-1">Listo en 25 min · Local 1 y 2</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3 categorías */}
      <section className="mx-auto max-w-7xl px-6 lg:px-10 py-16">
        <div className="flex items-end justify-between gap-4 mb-8">
          <h2 className="font-display font-black text-3xl sm:text-4xl">Todo en un solo lugar</h2>
          <span className="hidden sm:block text-sm text-leonel-slate">3 mundos, 1 tienda</span>
        </div>
        <div className="grid md:grid-cols-3 gap-5">
          {[
            { to: "/cenas", title: "Cenas", color: "bg-leonel-red", desc: "Pide en línea como Rappi: pollo asado, tacos, tortas y más.", icon: UtensilsCrossed },
            { to: "/tienda", title: "Tienda", color: "bg-leonel-blue", desc: "Ropa, electrónica y juguetes con stock al día en 2 locales.", icon: ShoppingBag },
            { to: "/rifas", title: "Rifas", color: "bg-leonel-yellow text-leonel-ink", desc: "Sorteos en vivo: bicicletas, despensas y premios sorpresa.", icon: Ticket, dark: true },
          ].map((c, i) => (
            <Link
              key={c.to}
              to={c.to}
              data-testid={`home-card-${c.title.toLowerCase()}`}
              className={`group relative overflow-hidden rounded-3xl ${c.color} ${c.dark ? "" : "text-white"} p-7 min-h-[220px] flex flex-col justify-between hover:-translate-y-1 transition-transform duration-300 shadow-md`}
              style={{ animationDelay: `${i * 80}ms` }}
            >
              <c.icon size={36} strokeWidth={1.6} />
              <div>
                <div className="font-display font-black text-3xl">{c.title}</div>
                <p className={`mt-1.5 text-sm ${c.dark ? "text-leonel-ink/80" : "text-white/85"} max-w-[28ch]`}>{c.desc}</p>
              </div>
              <span className="absolute bottom-5 right-5 rounded-full bg-white/15 backdrop-blur-sm p-2 group-hover:translate-x-1 transition-transform">
                <ArrowRight size={20} />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Lealtad */}
      <section className="mx-auto max-w-7xl px-6 lg:px-10 py-12">
        <div className="rounded-3xl bg-leonel-ink text-white p-8 sm:p-12 grid md:grid-cols-2 gap-8 items-center overflow-hidden relative">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-wider">
              Programa Cebra
            </div>
            <h3 className="mt-4 font-display font-black text-3xl sm:text-4xl text-balance">
              Acumula 1 punto por cada peso. <span className="text-leonel-yellow">Canjea descuentos.</span>
            </h3>
            <p className="mt-4 text-white/80 max-w-md">Solo necesitas tu número de teléfono. Sin tarjetas, sin filas, sin códigos.
              Cada pedido entregado suma a tu rango: Bronce → Plata → Oro.</p>
            <Link
              to="/lealtad"
              data-testid="loyalty-cta"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-leonel-yellow text-leonel-ink px-5 py-3 font-bold hover:bg-yellow-300 transition-colors"
            >
              Consultar mis puntos <ArrowRight size={16} />
            </Link>
          </div>
          <div className="relative">
            <div className="grid grid-cols-3 gap-3">
              {[
                { t: "Bronce", p: "0+", c: "bg-amber-700" },
                { t: "Plata", p: "500+", c: "bg-slate-300 text-leonel-ink" },
                { t: "Oro", p: "2000+", c: "bg-leonel-yellow text-leonel-ink" },
              ].map((tier) => (
                <div key={tier.t} className={`rounded-2xl ${tier.c} p-4 text-center font-display font-black`}>
                  <div className="text-xs uppercase tracking-wider opacity-70">{tier.t}</div>
                  <div className="text-2xl mt-1">{tier.p}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
