import EmptyState from './EmptyState';
import Loading from './Loading';
import FeedbackBanner from './FeedbackBanner';
import Button from '../ui/Button';
import Pagination from '../ui/Pagination';
import Table from '../ui/Table';

function DataTable({
  columns,
  rows,
  rowKey,
  caption,
  loading = false,
  error = null,
  onRetry,
  emptyTitle = 'Nothing here yet',
  emptyMessage = 'When data arrives it will appear in this table.',
  emptyAction,
  pagination,
  itemLabel = 'items',
}) {
  if (loading) return <Loading />;

  if (error) {
    return (
      <div className="space-y-3">
        <FeedbackBanner variant="error">{error}</FeedbackBanner>
        {onRetry && (
          <div className="flex justify-center">
            <Button variant="secondary" size="sm" onClick={onRetry}>
              Try again
            </Button>
          </div>
        )}
      </div>
    );
  }

  if (!rows || rows.length === 0) {
    return <EmptyState title={emptyTitle} message={emptyMessage} action={emptyAction} />;
  }

  return (
    <div className="space-y-4">
      <Table columns={columns} caption={caption}>
        {rows.map((row) => (
          <tr key={rowKey(row)} className="align-middle transition-colors hover:bg-surface-card-mid/60">
            {columns.map((column) => (
              <td key={column.key} className={`px-4 py-3 text-sm text-text-default ${column.className ?? ''}`}>
                {column.render ? column.render(row) : row[column.key]}
              </td>
            ))}
          </tr>
        ))}
      </Table>

      {pagination && <Pagination {...pagination} itemLabel={itemLabel} />}
    </div>
  );
}

export default DataTable;
