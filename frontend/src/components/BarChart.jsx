/** Horizontal bars showing each value's share of the total. Every bar carries its numbers as text. */
export function BarChart({ title, data }) {
  const total = Object.values(data).reduce((sum, count) => sum + count, 0);
  return (
    <section className="card panel">
      <h2>{title}</h2>
      <ul className="bars">
        {Object.entries(data).map(([label, count]) => {
          const percent = total ? Math.round((count / total) * 100) : 0;
          return (
            <li key={label}>
              <span className="bar-label">{label}</span>
              <span className="bar-value">{count} <span className="muted">({percent}%)</span></span>
              <span className="bar-track">
                <span className="bar-fill" style={{ width: `${total ? (count / total) * 100 : 0}%` }} />
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
