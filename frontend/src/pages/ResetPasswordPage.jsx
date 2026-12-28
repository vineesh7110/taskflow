import { Link, useNavigate, useParams } from 'react-router-dom';
import { authApi } from '../api/index.js';
import { AuthLayout } from '../components/AuthLayout.jsx';
import { FormField } from '../components/FormField.jsx';
import { SubmitButton } from '../components/SubmitButton.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useForm } from '../hooks/useForm.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { validateNewPassword } from '../utils/validation.js';

export function ResetPasswordPage() {
  usePageTitle('Reset password');
  const { token } = useParams();
  const navigate = useNavigate();
  const showToast = useToast();
  const { field, handleSubmit, formError, submitting } = useForm({
    initialValues: { password: '', confirm_password: '' },
    validate: validateNewPassword,
    onSubmit: async (values) => {
      const { message } = await authApi.resetPassword({ token, ...values });
      showToast(message);
      navigate('/login', { replace: true });
    },
  });

  return (
    <AuthLayout title="Choose a new password" subtitle="You will be logged out on every device." footer={<Link to="/forgot-password">Request a new link</Link>}>
      <form onSubmit={handleSubmit} noValidate>
        {formError && <p className="alert" role="alert">{formError}</p>}
        <FormField label="New password" type="password" autoComplete="new-password" hint="At least 8 characters" {...field('password')} />
        <FormField label="Confirm new password" type="password" autoComplete="new-password" {...field('confirm_password')} />
        <SubmitButton submitting={submitting} busyLabel="Saving…" className="btn-block">Update password</SubmitButton>
      </form>
    </AuthLayout>
  );
}
