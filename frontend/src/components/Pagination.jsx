export function Pagination({ page, total, total_pages, limit, onChange }) {
  return (
    <nav className="pagination" aria-label="Task pages">
      <span className="muted">{(page - 1) * limit + 1}–{Math.min(page * limit, total)} of {total}</span>
      <div className="actions">
        <button type="button" className="btn" disabled={page <= 1} onClick={() => onChange(page - 1)}>Previous</button>
        <button type="button" className="btn" disabled={page >= total_pages} onClick={() => onChange(page + 1)}>Next</button>
      </div>
    </nav>
  );
}
