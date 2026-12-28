import { useState } from 'react';
import { Link } from 'react-router-dom';
import { authApi } from '../api/index.js';
import { AuthLayout } from '../components/AuthLayout.jsx';
import { FormField } from '../components/FormField.jsx';
import { SubmitButton } from '../components/SubmitButton.jsx';
import { useForm } from '../hooks/useForm.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { validateEmail } from '../utils/validation.js';

export function ForgotPasswordPage() {
  usePageTitle('Forgot password');
  const [sentMessage, setSentMessage] = useState('');
  const { field, handleSubmit, formError, submitting } = useForm({
    initialValues: { email: '' },
    validate: validateEmail,
    onSubmit: async (values) => setSentMessage((await authApi.forgotPassword(values)).message),
  });

  return (
    <AuthLayout title="Forgot your password?" subtitle="We will email you a link to choose a new one." footer={<Link to="/login">Back to log in</Link>}>
      {sentMessage ? (
        <p className="alert alert-success" role="status">{sentMessage}</p>
      ) : (
        <form onSubmit={handleSubmit} noValidate>
          {formError && <p className="alert" role="alert">{formError}</p>}
          <FormField label="Email address" type="email" autoComplete="email" {...field('email')} />
          <SubmitButton submitting={submitting} busyLabel="Sending…" className="btn-block">Send reset link</SubmitButton>
        </form>
      )}
    </AuthLayout>
  );
}
