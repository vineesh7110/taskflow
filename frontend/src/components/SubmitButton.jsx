import { useEffect, useState } from 'react';

const SLOW_AFTER_MS = 4000;

/** Explains long waits: the free API server needs up to a minute to wake up. */
export function SubmitButton({ submitting, busyLabel, children, className = '' }) {
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    if (!submitting) return undefined;
    const timer = setTimeout(() => setSlow(true), SLOW_AFTER_MS);
    return () => {
      clearTimeout(timer);
      setSlow(false);
    };
  }, [submitting]);

  return (
    <>
      <button type="submit" className={`btn btn-primary ${className}`} disabled={submitting}>
        {submitting ? busyLabel : children}
      </button>
      {slow && (
        <p className="field-hint" role="status">
          The server is waking up. This can take up to a minute.
        </p>
      )}
    </>
  );
}
