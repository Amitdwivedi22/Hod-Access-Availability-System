function AuthCard({ eyebrow, title, subtitle, children, footer }) {
  return (
    <section className="rounded-[2rem] border border-white/10 bg-slate-950/70 p-6 shadow-2xl shadow-black/30 backdrop-blur-xl sm:p-8">
      <p className="text-sm font-semibold uppercase tracking-[0.28em] text-amber-100">{eyebrow}</p>
      <h2 className="mt-3 text-3xl font-bold text-white">{title}</h2>
      {subtitle ? <p className="mt-3 text-sm leading-7 text-slate-300">{subtitle}</p> : null}
      <div className="mt-8">{children}</div>
      {footer ? <div className="mt-6">{footer}</div> : null}
    </section>
  );
}

export default AuthCard;
