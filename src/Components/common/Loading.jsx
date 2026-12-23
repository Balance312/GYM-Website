import { Loader2 } from 'lucide-react';

function Loading({ label = 'Loading…' }) {
  return (
    <div className="flex items-center justify-center gap-2.5 px-4 py-14 text-text-muted" role="status">
      <Loader2 className="size-5 animate-spin" aria-hidden="true" />
      <span className="text-sm">{label}</span>
    </div>
  );
}

export default Loading;
