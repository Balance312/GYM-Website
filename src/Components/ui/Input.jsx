/**
 * Labelled text input with hint and error support. Wires `aria-invalid` and
 * `aria-describedby` so validation messages are announced with the field.
 */
import { forwardRef, useId } from 'react';

const Input = forwardRef(function Input(
  { label, error, hint, trailing, id, className = '', ...props },
  ref,
) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const errorId = `${inputId}-error`;
  const hintId = `${inputId}-hint`;

  const describedBy = [error ? errorId : null, hint && !error ? hintId : null]
    .filter(Boolean)
    .join(' ');

  const stateClasses = error
    ? 'border-danger hover:border-danger focus:border-danger'
    : 'border-line-default hover:border-line-strong focus:border-line-strong';

  return (
    <div>
      <label htmlFor={inputId} className="mb-1.5 block text-sm font-medium text-text-default">
        {label}
      </label>

      <div className="relative">
        <input
          ref={ref}
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy || undefined}
          className={[
            'block h-11 w-full rounded border bg-surface-card-low px-3 text-sm text-text-high transition-colors duration-150',
            'placeholder:text-text-faint disabled:cursor-not-allowed disabled:opacity-50',
            stateClasses,
            trailing ? 'pr-12' : '',
            className,
          ]
            .filter(Boolean)
            .join(' ')}
          {...props}
        />
        {trailing && (
          <div className="absolute inset-y-0 right-1.5 flex items-center">{trailing}</div>
        )}
      </div>

      {hint && !error && (
        <p id={hintId} className="mt-1.5 text-[13px] leading-4 text-text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="mt-1.5 text-[13px] leading-4 text-danger">
          {error}
        </p>
      )}
    </div>
  );
});

export default Input;
