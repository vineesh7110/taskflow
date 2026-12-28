// These mirror the API's rules to give quick feedback. The API remains the authority.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const emailError = (email) => {
  if (!email.trim()) return 'Email is required';
  return EMAIL_PATTERN.test(email.trim()) ? '' : 'Enter a valid email address';
};

const newPasswordErrors = ({ password, confirm_password }) => ({
  password: !password ? 'Password is required' : password.length < 8 ? 'Password must be at least 8 characters' : '',
  confirm_password: !confirm_password
    ? 'Confirm your password'
    : confirm_password !== password
      ? 'Passwords do not match'
      : '',
});

export const validateRegistration = (values) => ({
  name: values.name.trim() ? '' : 'Full name is required',
  email: emailError(values.email),
  ...newPasswordErrors(values),
});

export const validateLogin = ({ email, password }) => ({
  email: emailError(email),
  password: password ? '' : 'Password is required',
});

export const validateEmail = ({ email }) => ({ email: emailError(email) });

export const validateNewPassword = newPasswordErrors;

export const validateTask = ({ title, due_date }) => ({
  title: title.trim() ? '' : 'Title is required',
  due_date: due_date ? '' : 'Due date is required',
});
