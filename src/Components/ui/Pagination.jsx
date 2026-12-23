import { ChevronLeft, ChevronRight } from 'lucide-react';
import Button from './Button';

function Pagination({ page, size = 10, totalPages, totalElements, onPage, itemLabel = 'items' }) {
  if (!totalPages || totalPages <= 1) {
    return (
      <p className="font-mono text-xs text-text-muted">
        {totalElements === undefined ? '' : `${totalElements} ${itemLabel}`}
      </p>
    );
  }

  const from = page * size + 1;
  const to = Math.min((page + 1) * size, totalElements ?? (page + 1) * size);

  return (
    <nav className="flex flex-wrap items-center justify-between gap-3" aria-label="Pagination">
      <p className="font-mono text-xs text-text-muted" aria-live="polite">
        {`${from}–${to} of ${totalElements} ${itemLabel}`}
      </p>

      <div className="flex items-center gap-2">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => onPage(page - 1)}
          disabled={page <= 0}
          aria-label="Previous page"
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
          Prev
        </Button>

        <span className="font-mono text-xs text-text-muted">
          {`Page ${page + 1} of ${totalPages}`}
        </span>

        <Button
          variant="secondary"
          size="sm"
          onClick={() => onPage(page + 1)}
          disabled={page >= totalPages - 1}
          aria-label="Next page"
        >
          Next
          <ChevronRight className="size-4" aria-hidden="true" />
        </Button>
      </div>
    </nav>
  );
}

export default Pagination;
