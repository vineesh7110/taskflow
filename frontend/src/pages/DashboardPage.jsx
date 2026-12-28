import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { tasksApi } from '../api/index.js';
import { BarChart } from '../components/BarChart.jsx';
import { ConfirmDialog } from '../components/ConfirmDialog.jsx';
import { DeadlinePanel } from '../components/DeadlinePanel.jsx';
import { Icon } from '../components/Icon.jsx';
import { Pagination } from '../components/Pagination.jsx';
import { StatCards } from '../components/StatCards.jsx';
import { TaskFilters } from '../components/TaskFilters.jsx';
import { TaskTable } from '../components/TaskTable.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useDebouncedValue } from '../hooks/useDebouncedValue.js';
import { usePageTitle } from '../hooks/usePageTitle.js';

const PAGE_SIZE = 10;

export function DashboardPage() {
  usePageTitle('Dashboard');
  const showToast = useToast();
  const location = useLocation();

  // Filters live in the URL, so they survive a refresh and a visit to a task page.
  const [params, setParams] = useSearchParams();
  const filters = {
    search: params.get('search') ?? '',
    status: params.get('status') ?? '',
    priority: params.get('priority') ?? '',
    sort: params.get('sort') ?? 'created_at',
    order: params.get('order') ?? 'desc',
  };
  const page = Number(params.get('page')) || 1;
  const { search, status, priority, sort, order } = filters;

  const [searchText, setSearchText] = useState(search);
  const debouncedSearch = useDebouncedValue(searchText.trim());

  const [summary, setSummary] = useState(null);
  const [list, setList] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [busyId, setBusyId] = useState(null);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const reload = () => setReloadKey((key) => key + 1);

  const updateParams = useCallback(
    (changes) =>
      setParams(
        (current) => {
          const next = new URLSearchParams(current);
          next.delete('page'); // any filter change starts again from the first page
          for (const [key, value] of Object.entries(changes)) {
            if (value) next.set(key, value);
            else next.delete(key);
          }
          return next;
        },
        { replace: true },
      ),
    [setParams],
  );

  useEffect(() => {
    if (debouncedSearch !== search) updateParams({ search: debouncedSearch });
    // Only typing should trigger this, not the URL change it causes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  useEffect(() => {
    let active = true;
    tasksApi
      .summary()
      .then(({ data }) => active && setSummary(data))
      .catch(() => {}); // the task list below reports connection problems
    return () => {
      active = false;
    };
  }, [reloadKey]);

  useEffect(() => {
    const controller = new AbortController();
    tasksApi
      .list({ search, status, priority, sort, order, page, limit: PAGE_SIZE }, controller.signal)
      .then(({ data }) => {
        // Deleting the last task of a page leaves it empty: step back to the last real page.
        if (page > data.pagination.total_pages) return updateParams({ page: data.pagination.total_pages });
        setLoadError('');
        return setList(data);
      })
      .catch((err) => err.name !== 'AbortError' && setLoadError(err.message));
    return () => controller.abort();
  }, [search, status, priority, sort, order, page, reloadKey, updateParams]);

  const changeStatus = async (task, newStatus) => {
    setBusyId(task.id);
    try {
      await tasksApi.update(task.id, { status: newStatus });
      showToast(`"${task.title}" is now ${newStatus.toLowerCase()}`);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setBusyId(null);
      reload();
    }
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await tasksApi.remove(taskToDelete.id);
      showToast('Task deleted');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setDeleting(false);
      setTaskToDelete(null);
      reload();
    }
  };

  const clearFilters = () => {
    setSearchText('');
    updateParams({ search: '', status: '', priority: '' });
  };

  const addTaskLink = (
    <Link to="/tasks/new" state={{ search: location.search }} className="btn btn-primary">
      <Icon name="plus" size={16} /> Add new task
    </Link>
  );

  const renderList = () => {
    if (loadError) {
      return (
        <div className="empty" role="alert">
          <p>{loadError}</p>
          <button type="button" className="btn" onClick={reload}>Try again</button>
        </div>
      );
    }
    if (!list) return <p className="empty muted" role="status">Loading tasks…</p>;
    if (list.tasks.length === 0) {
      return search || status || priority ? (
        <div className="empty">
          <p>No tasks match these filters.</p>
          <button type="button" className="btn" onClick={clearFilters}>Clear filters</button>
        </div>
      ) : (
        <div className="empty">
          <p>You have no tasks yet. Add the first thing you need to get done.</p>
          {addTaskLink}
        </div>
      );
    }
    return (
      <>
        <TaskTable tasks={list.tasks} busyId={busyId} onStatusChange={changeStatus} onDelete={setTaskToDelete} />
        <Pagination {...list.pagination} onChange={(next) => updateParams({ page: next })} />
      </>
    );
  };

  return (
    <>
      <div className="page-heading">
        <h1>Dashboard</h1>
        {addTaskLink}
      </div>

      <StatCards summary={summary} />

      {summary?.total > 0 && (
        <div className="panels">
          <BarChart title="Tasks by status" data={summary.by_status} />
          <BarChart title="Tasks by priority" data={summary.by_priority} />
          <DeadlinePanel tasks={summary.deadlines} />
        </div>
      )}

      <section className="card" aria-labelledby="tasks-heading">
        <div className="list-heading">
          <h2 id="tasks-heading">My tasks</h2>
          <TaskFilters search={searchText} onSearchChange={setSearchText} filters={filters} onFilterChange={updateParams} />
        </div>
        {renderList()}
      </section>

      {taskToDelete && (
        <ConfirmDialog
          title="Delete this task?"
          message={`"${taskToDelete.title}" will be permanently deleted. This cannot be undone.`}
          confirmLabel="Delete task"
          busy={deleting}
          onConfirm={confirmDelete}
          onCancel={() => setTaskToDelete(null)}
        />
      )}
    </>
  );
}
