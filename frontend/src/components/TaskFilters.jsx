import { PRIORITIES, STATUSES } from '../utils/constants.js';
import { Icon } from './Icon.jsx';

const SORTS = [
  { value: 'created_at:desc', label: 'Newest first' },
  { value: 'created_at:asc', label: 'Oldest first' },
  { value: 'due_date:asc', label: 'Due date: earliest' },
  { value: 'due_date:desc', label: 'Due date: latest' },
];

export function TaskFilters({ search, onSearchChange, filters, onFilterChange }) {
  return (
    <div className="filters" role="search">
      <div className="search-box">
        <Icon name="search" size={16} />
        <input type="search" aria-label="Search by title" placeholder="Search by title" maxLength={120} value={search} onChange={(e) => onSearchChange(e.target.value)} />
      </div>
      <select aria-label="Filter by status" value={filters.status} onChange={(e) => onFilterChange({ status: e.target.value })}>
        <option value="">All statuses</option>
        {STATUSES.map((s) => <option key={s}>{s}</option>)}
      </select>
      <select aria-label="Filter by priority" value={filters.priority} onChange={(e) => onFilterChange({ priority: e.target.value })}>
        <option value="">All priorities</option>
        {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
      </select>
      <select
        aria-label="Sort tasks"
        value={`${filters.sort}:${filters.order}`}
        onChange={(e) => {
          const [sort, order] = e.target.value.split(':');
          onFilterChange({ sort, order });
        }}
      >
        {SORTS.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
      </select>
    </div>
  );
}
