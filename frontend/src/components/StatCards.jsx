export function StatCards({ summary }) {
  const cards = [
    { label: 'Total tasks', value: summary?.total, tone: 'total' },
    { label: 'Pending', value: summary?.by_status.Pending, tone: 'pending' },
    { label: 'In progress', value: summary?.by_status['In Progress'], tone: 'progress' },
    { label: 'Completed', value: summary?.by_status.Completed, tone: 'completed' },
  ];
  return (
    <dl className="stats">
      {cards.map(({ label, value, tone }) => (
        <div key={label} className={`card stat stat-${tone}`}>
          <dt>{label}</dt>
          <dd>{value ?? '–'}</dd>
        </div>
      ))}
    </dl>
  );
}
