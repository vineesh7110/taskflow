import { Link, useNavigate } from 'react-router-dom';
import { authApi } from '../api/index.js';
import { AuthLayout } from '../components/AuthLayout.jsx';
import { FormField } from '../components/FormField.jsx';
import { SubmitButton } from '../components/SubmitButton.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useForm } from '../hooks/useForm.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { validateRegistration } from '../utils/validation.js';

export function RegisterPage() {
  usePageTitle('Create account');
  const navigate = useNavigate();
  const showToast = useToast();
  const { field, handleSubmit, formError, submitting } = useForm({
    initialValues: { name: '', email: '', password: '', confirm_password: '' },
    validate: validateRegistration,
    onSubmit: async (values) => {
      const { message } = await authApi.register(values);
      showToast(message);
      navigate('/login', { state: { email: values.email.trim() } });
    },
  });

  return (
    <AuthLayout title="Create your account" subtitle="Plan your day and keep track of what is left." footer={<>Already registered? <Link to="/login">Log in</Link></>}>
      <form onSubmit={handleSubmit} noValidate>
        {formError && <p className="alert" role="alert">{formError}</p>}
        <FormField label="Full name" autoComplete="name" maxLength={80} {...field('name')} />
        <FormField label="Email address" type="email" autoComplete="email" {...field('email')} />
        <FormField label="Password" type="password" autoComplete="new-password" hint="At least 8 characters" {...field('password')} />
        <FormField label="Confirm password" type="password" autoComplete="new-password" {...field('confirm_password')} />
        <SubmitButton submitting={submitting} busyLabel="Creating account…" className="btn-block">Register</SubmitButton>
      </form>
    </AuthLayout>
  );
}
