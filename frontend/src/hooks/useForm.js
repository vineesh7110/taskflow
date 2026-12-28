import { useState } from 'react';

/**
 * Shared form behaviour: values, client-side checks, submit state and API errors.
 * `validate(values)` returns { field: message }, with '' for valid fields.
 */
export function useForm({ initialValues, validate, onSubmit }) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = ({ target: { name, value } }) => {
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: '' }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;
    const form = event.currentTarget;
    setFormError('');

    const found = validate(values);
    setErrors(found);
    const firstInvalid = Object.keys(found).find((name) => found[name]);
    if (firstInvalid) {
      form.elements[firstInvalid]?.focus();
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit(values);
    } catch (err) {
      setErrors(err.fields ?? {});
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const field = (name) => ({ name, value: values[name], onChange: handleChange, error: errors[name] });

  return { field, handleSubmit, formError, submitting };
}
