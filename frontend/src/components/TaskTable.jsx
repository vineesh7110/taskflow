import { Link, useLocation } from 'react-router-dom';
import { STATUSES } from '../utils/constants.js';
import { formatDate, formatTimestamp, isOverdue } from '../utils/dates.js';
import { Icon } from './Icon.jsx';

const slug = (text) => text.toLowerCase().replace(' ', '-');

export function TaskTable({ tasks, busyId, onStatusChange, onDelete }) {
  const { search } = useLocation(); // lets the task page return to the same filters
  return (
    <table className="tasks">
      <thead>
        <tr>
          <th>Task</th>
          <th>Priority</th>
          <th>Status</th>
          <th>Due date</th>
          <th>Created</th>
          <th><span className="sr-only">Actions</span></th>
        </tr>
      </thead>
      <tbody>
        {tasks.map((task) => (
          <tr key={task.id}>
            <td className="cell-title">
              <Link to={`/tasks/${task.id}/edit`} state={{ search }}>{task.title}</Link>
              {task.description && <p className="muted clamp">{task.description}</p>}
            </td>
            <td data-label="Priority">
              <span className={`priority priority-${slug(task.priority)}`}>{task.priority}</span>
            </td>
            <td data-label="Status">
              <select
                className={`status status-${slug(task.status)}`}
                aria-label={`Status of ${task.title}`}
                value={task.status}
                disabled={busyId === task.id}
                onChange={(e) => onStatusChange(task, e.target.value)}
              >
                {STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </td>
            <td data-label="Due date">
              <span>
                {formatDate(task.due_date)}
                {isOverdue(task) && <span className="text-danger overdue">Overdue</span>}
              </span>
            </td>
            <td data-label="Created">{formatTimestamp(task.created_at)}</td>
            <td className="cell-actions">
              <Link className="btn-icon" to={`/tasks/${task.id}/edit`} state={{ search }} aria-label={`Edit ${task.title}`} title="Edit">
                <Icon name="edit" />
              </Link>
              <button type="button" className="btn-icon btn-icon-danger" onClick={() => onDelete(task)} aria-label={`Delete ${task.title}`} title="Delete">
                <Icon name="trash" />
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
