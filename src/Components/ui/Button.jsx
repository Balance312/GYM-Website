/**
 * Single button primitive for the app. Variants encode action hierarchy so
 * primary (Volt), secondary, and ghost actions stay visually consistent.
 */
import { Loader2 } from 'lucide-react';

const VARIANT_CLASSES = {
  primary: 'bg-primary text-on-primary hover:bg-primary-hover',
  secondary:
    'border border-line-default bg-surface-card-mid text-text-default hover:border-line-strong hover:bg-surface-bright',
  ghost: 'text-text-muted hover:bg-surface-card-low hover:text-text-default',
};

const SIZE_CLASSES = {
  md: 'h-11 px-4 text-sm',
  sm: 'h-9 px-3 text-xs',
};

function Button({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  type = 'button',
  className = '',
  disabled,
  children,
  ...props
}) {
  const classes = [
    'inline-flex items-center justify-center gap-2 rounded font-mono font-semibold transition-colors duration-150',
    'disabled:cursor-not-allowed disabled:opacity-50',
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      className={classes}
      {...props}
    >
      {isLoading && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}

export default Button;
