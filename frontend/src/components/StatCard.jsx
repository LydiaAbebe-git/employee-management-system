function StatCard({ title, value, note, icon, tone = 'blue' }) {
  return <article className="stat-card"><div className="stat-top"><span>{title}</span><span className={`stat-icon ${tone}`}>{icon}</span></div><strong className="stat-value">{value ?? '—'}</strong><span className="stat-note">{note}</span></article>;
}

export default StatCard;
