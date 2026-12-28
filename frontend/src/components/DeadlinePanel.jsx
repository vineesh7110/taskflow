import { Link, useLocation } from 'react-router-dom';
import { daysUntil, describeDeadline } from '../utils/dates.js';

/** Reminds the user of unfinished tasks that are overdue or due within two days. */
export function DeadlinePanel({ tasks }) {
  const { search } = useLocation();
  return (
    <section className="card panel">
      <h2>Deadlines {tasks.length > 0 && <span className="count">{tasks.length}</span>}</h2>
      {tasks.length === 0 ? (
        <p className="muted">Nothing is overdue or due in the next two days.</p>
      ) : (
        <ul className="deadlines">
          {tasks.map((task) => (
            <li key={task.id}>
              <Link to={`/tasks/${task.id}/edit`} state={{ search }}>{task.title}</Link>
              <span className={daysUntil(task.due_date) < 0 ? 'text-danger' : 'text-warning'}>
                {describeDeadline(task.due_date)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
