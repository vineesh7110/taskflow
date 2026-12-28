import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { tasksApi } from '../api/index.js';
import { FormField } from '../components/FormField.jsx';
import { SubmitButton } from '../components/SubmitButton.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useForm } from '../hooks/useForm.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { PRIORITIES, STATUSES } from '../utils/constants.js';
import { validateTask } from '../utils/validation.js';

const EMPTY_TASK = { title: '', description: '', priority: 'Medium', status: 'Pending', due_date: '' };

function TaskForm({ task, backTo }) {
  const navigate = useNavigate();
  const showToast = useToast();
  const { title, description, priority, status, due_date } = task ?? EMPTY_TASK;
  const { field, handleSubmit, formError, submitting } = useForm({
    initialValues: { title, description, priority, status, due_date },
    validate: validateTask,
    onSubmit: async (values) => {
      const { message } = task ? await tasksApi.update(task.id, values) : await tasksApi.create(values);
      showToast(message);
      navigate(backTo);
    },
  });

  return (
    <form onSubmit={handleSubmit} noValidate className="card task-form">
      {formError && <p className="alert" role="alert">{formError}</p>}
      <FormField label="Title" maxLength={120} autoFocus={!task} {...field('title')} />
      <FormField label="Description" as="textarea" rows={5} maxLength={2000} hint="Optional" {...field('description')} />
      <div className="form-row">
        <FormField label="Priority" as="select" {...field('priority')}>
          {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
        </FormField>
        <FormField label="Status" as="select" {...field('status')}>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </FormField>
        <FormField label="Due date" type="date" min="2000-01-01" max="2100-12-31" {...field('due_date')} />
      </div>
      <div className="actions">
        <Link to={backTo} className="btn">Cancel</Link>
        <SubmitButton submitting={submitting} busyLabel="Saving…">{task ? 'Save changes' : 'Create task'}</SubmitButton>
      </div>
    </form>
  );
}

/** Serves both /tasks/new and /tasks/:id/edit. */
export function TaskFormPage() {
  const { id } = useParams();
  const heading = id ? 'Edit task' : 'New task';
  usePageTitle(heading);
  const location = useLocation();
  const backTo = `/dashboard${location.state?.search ?? ''}`;
  const [task, setTask] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return undefined;
    const controller = new AbortController();
    tasksApi
      .get(id, controller.signal)
      .then(({ data }) => setTask(data.task))
      .catch((err) => err.name !== 'AbortError' && setError(err.message));
    return () => controller.abort();
  }, [id]);

  return (
    <div className="narrow">
      <Link to={backTo} className="back-link">← Back to dashboard</Link>
      <h1>{heading}</h1>
      {error && <p className="alert" role="alert">{error}</p>}
      {id && !task && !error && <p className="muted" role="status">Loading task…</p>}
      {(!id || task) && <TaskForm task={task} backTo={backTo} />}
    </div>
  );
}
