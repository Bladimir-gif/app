export default function Logo({ size = 44, withText = true }) {
  return (
    <a href="/" className="flex items-center gap-3 group" data-testid="brand-logo-link">
      <img
        src="/logo.png"
        alt="Novedades Leonel"
        style={{ width: size, height: size }}
        className="rounded-full ring-2 ring-leonel-blue/30 group-hover:ring-leonel-red/40 transition-all duration-300 shadow-sm"
      />
      {withText && (
        <div className="leading-tight">
          <div className="font-display font-black text-leonel-red tracking-tight text-lg sm:text-xl">
            Novedades <span className="text-leonel-blue-deep">Leonel</span>
          </div>
          <div className="text-[10px] sm:text-xs uppercase tracking-[0.25em] text-leonel-slate font-semibold">
            Tienda · Cenas · Rifas
          </div>
        </div>
      )}
    </a>
  );
}
