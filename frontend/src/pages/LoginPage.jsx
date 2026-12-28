import { Link, useLocation } from 'react-router-dom';
import { AuthLayout } from '../components/AuthLayout.jsx';
import { FormField } from '../components/FormField.jsx';
import { SubmitButton } from '../components/SubmitButton.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useForm } from '../hooks/useForm.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { validateLogin } from '../utils/validation.js';

export function LoginPage() {
  usePageTitle('Log in');
  const { login } = useAuth(); // GuestRoute redirects once the login succeeds
  const location = useLocation();
  const { field, handleSubmit, formError, submitting } = useForm({
    initialValues: { email: location.state?.email ?? '', password: '' },
    validate: validateLogin,
    onSubmit: login,
  });

  return (
    <AuthLayout title="Welcome back" subtitle="Log in to see your tasks." footer={<>New here? <Link to="/register">Create an account</Link></>}>
      <form onSubmit={handleSubmit} noValidate>
        {formError && <p className="alert" role="alert">{formError}</p>}
        <FormField label="Email address" type="email" autoComplete="email" {...field('email')} />
        <FormField label="Password" type="password" autoComplete="current-password" {...field('password')} />
        <p className="forgot"><Link to="/forgot-password">Forgot password?</Link></p>
        <SubmitButton submitting={submitting} busyLabel="Logging in…" className="btn-block">Log in</SubmitButton>
      </form>
    </AuthLayout>
  );
}
