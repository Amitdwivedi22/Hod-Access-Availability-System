function StatusCard({ title, value, description, details = [], compact = false }) {
  return (
    <article
      className={`rounded-[1.75rem] border border-white/10 bg-white/5 shadow-xl shadow-slate-950/30 backdrop-blur ${
        compact ? "p-5" : "p-6"
      }`}
    >
      <p className="text-sm font-medium uppercase tracking-[0.2em] text-brand-100">{title}</p>
      <h2 className="mt-4 text-3xl font-bold text-white">{value}</h2>
      <p className="mt-3 text-sm leading-6 text-slate-300">{description}</p>
      {details.length ? (
        <div className="mt-4 space-y-2">
          {details.map((detail) => (
            <p key={detail} className="text-xs uppercase tracking-[0.16em] text-slate-400">
              {detail}
            </p>
          ))}
        </div>
      ) : null}
    </article>
  );
}

export default StatusCard;
