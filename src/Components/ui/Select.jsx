import { forwardRef, useId } from 'react';

const Select = forwardRef(function Select(
  { label, error, hint, id, className = '', children, ...props },
  ref,
) {
  const generatedId = useId();
  const selectId = id || generatedId;
  const errorId = `${selectId}-error`;
  const hintId = `${selectId}-hint`;

  const describedBy = [error ? errorId : null, hint && !error ? hintId : null]
    .filter(Boolean)
    .join(' ');

  const stateClasses = error
    ? 'border-danger hover:border-danger focus:border-danger'
    : 'border-line-default hover:border-line-strong focus:border-line-strong';

  return (
    <div>
      <label htmlFor={selectId} className="mb-1.5 block text-sm font-medium text-text-default">
        {label}
      </label>

      <select
        ref={ref}
        id={selectId}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
        className={[
          'block h-11 w-full appearance-none rounded border bg-surface-card-low bg-[url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 fill=%27none%27 viewBox=%270 0 24 24%27 stroke=%27%23949AA8%27 stroke-width=%272%27%3E%3Cpath stroke-linecap=%27round%27 stroke-linejoin=%27round%27 d=%27m19.5 8.25-7.5 7.5-7.5-7.5%27/%3E%3C/svg%3E")] bg-[length:16px_16px] bg-[right_0.75rem_center] bg-no-repeat px-3 pr-10 text-sm text-text-high transition-colors duration-150',
          'focus:outline-none disabled:cursor-not-allowed disabled:opacity-50',
          stateClasses,
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        {...props}
      >
        {children}
      </select>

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

export default Select;
