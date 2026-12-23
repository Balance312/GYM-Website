/**
 * Inline form-level feedback for success and error outcomes.
 * Uses role="alert" for failures and role="status" for confirmations so
 * assistive technology announces the result without moving focus.
 */
import { AlertCircle, CheckCircle2 } from 'lucide-react';

const VARIANTS = {
  error: {
    role: 'alert',
    Icon: AlertCircle,
    containerClasses: 'border-danger/40 bg-danger/10',
    iconClasses: 'text-danger',
  },
  success: {
    role: 'status',
    Icon: CheckCircle2,
    containerClasses: 'border-success/40 bg-success/10',
    iconClasses: 'text-success',
  },
};

function FeedbackBanner({ variant = 'error', children }) {
  const config = VARIANTS[variant] ?? VARIANTS.error;
  const { role, Icon, containerClasses, iconClasses } = config;

  return (
    <div
      role={role}
      className={`flex items-start gap-2.5 rounded border px-3 py-2.5 ${containerClasses}`}
    >
      <Icon className={`mt-0.5 size-4 shrink-0 ${iconClasses}`} aria-hidden="true" />
      <p className="text-sm leading-5 text-text-default">{children}</p>
    </div>
  );
}

export default FeedbackBanner;
