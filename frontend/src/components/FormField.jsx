import { useId } from 'react';

/** A labelled input, textarea or select (`as`) with its hint and error message. */
export function FormField({ label, error, hint, as: Control = 'input', className = '', ...props }) {
  const id = useId();
  const note = error || hint;
  return (
    <div className={`field ${className}`}>
      <label htmlFor={id}>{label}</label>
      <Control id={id} aria-invalid={Boolean(error)} aria-describedby={note ? `${id}-note` : undefined} {...props} />
      {note && (
        <p id={`${id}-note`} className={error ? 'field-error' : 'field-hint'}>
          {note}
        </p>
      )}
    </div>
  );
}
