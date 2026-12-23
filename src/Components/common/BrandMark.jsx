/**
 * Product wordmark used in public/auth screens.
 * "Gym OS" is a provisional product name until branding is confirmed.
 */
import { Dumbbell } from 'lucide-react';

function BrandMark() {
  return (
    <div className="flex items-center gap-3">
      <span className="grid size-9 shrink-0 place-items-center rounded bg-primary text-on-primary">
        <Dumbbell className="size-5" strokeWidth={2.25} aria-hidden="true" />
      </span>
      <span className="leading-tight">
        <span className="block font-mono text-[13px] font-semibold uppercase tracking-[0.12em] text-text-high">
          Gym OS
        </span>
        <span className="block text-xs text-text-muted">Operations console</span>
      </span>
    </div>
  );
}

export default BrandMark;
