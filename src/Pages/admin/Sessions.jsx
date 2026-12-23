import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import PageHeader from '../../Components/common/PageHeader';
import DataTable from '../../Components/common/DataTable';
import Button from '../../Components/ui/Button';
import Input from '../../Components/ui/Input';
import Select from '../../Components/ui/Select';
import FeedbackBanner from '../../Components/common/FeedbackBanner';
import { SessionStatusBadge } from '../../Components/common/StatusBadges';
import BookingModal from '../../Components/common/BookingModal';
import { cancelSession, confirmSession, listAllSessions } from '../../services/sessionService';
import { ApiError } from '../../services/api';
import { formatAmount, formatDateTime } from '../../utils/helpers';
import { SESSION_SORT_OPTIONS, SESSION_STATUS } from '../../utils/constants';

const EMPTY_FILTERS = { status: '', startDate: '', endDate: '' };
const PAGE_SIZE = 10;

function AdminSessions() {
  const [page, setPage] = useState(0);
  const [sort, setSort] = useState('startTime,asc');
  const [result, setResult] = useState({ content: [], totalElements: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [appliedFilters, setAppliedFilters] = useState(EMPTY_FILTERS);

  const [draftStatus, setDraftStatus] = useState('');
  const [draftFrom, setDraftFrom] = useState('');
  const [draftTo, setDraftTo] = useState('');
  const [dateError, setDateError] = useState('');

  const [pendingId, setPendingId] = useState(null);
  const [actionError, setActionError] = useState('');
  const [isBookingOpen, setIsBookingOpen] = useState(false);

  useEffect(() => {
    let active = true;

    listAllSessions({
      ...appliedFilters,
      page,
      size: PAGE_SIZE,
      sort,
    }).then(
      (data) => {
        if (!active) return;
        setResult(data);
        setLoading(false);
      },
      (requestError) => {
        if (!active) return;
        setError(
          requestError instanceof ApiError
            ? requestError.message
            : 'Sessions could not be loaded.',
        );
        setLoading(false);
      },
    );

    return () => {
      active = false;
    };
  }, [page, sort, appliedFilters, reloadKey]);

  function retry() {
    setLoading(true);
    setError('');
    setReloadKey((key) => key + 1);
  }

  function applyFilters() {
    if (draftFrom && draftTo && draftFrom > draftTo) {
      setDateError('The start date must not be after the end date.');
      return;
    }
    setDateError('');
    setLoading(true);
    setError('');
    setPage(0);
    setAppliedFilters({ status: draftStatus, startDate: draftFrom, endDate: draftTo });
  }

  function clearFilters() {
    setDraftStatus('');
    setDraftFrom('');
    setDraftTo('');
    setDateError('');
    setLoading(true);
    setError('');
    setPage(0);
    setAppliedFilters(EMPTY_FILTERS);
  }

  async function runAction(sessionId, request) {
    setPendingId(sessionId);
    setActionError('');
    try {
      await request();
      retry();
    } catch (requestError) {
      setActionError(
        requestError instanceof ApiError
          ? requestError.message
          : 'The status change was interrupted. Try again.',
      );
    } finally {
      setPendingId(null);
    }
  }

  const columns = [
    {
      key: 'startTime',
      label: 'Date and time',
      render: (session) => (
        <div>
          <p className="font-medium text-text-high">{formatDateTime(session.startTime)}</p>
          <p className="font-mono text-xs text-text-muted">
            {`ends ${formatDateTime(session.endTime)}`}
          </p>
        </div>
      ),
    },
    { key: 'memberName', label: 'Member', className: 'font-medium text-text-high' },
    { key: 'trainerName', label: 'Trainer', className: 'text-text-default' },
    {
      key: 'fee',
      label: 'Fee',
      className: 'font-mono',
      render: (session) => formatAmount(session.fee),
    },
    {
      key: 'status',
      label: 'Status',
      render: (session) => <SessionStatusBadge status={session.status} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (session) => {
        const isPending = pendingId === session.id;
        const busy = pendingId !== null;

        if (session.status === 'SCHEDULED') {
          return (
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                isLoading={isPending}
                disabled={busy}
                onClick={() => runAction(session.id, () => confirmSession(session.id))}
              >
                Confirm
              </Button>
              <Button
                variant="secondary"
                size="sm"
                disabled={busy}
                onClick={() => runAction(session.id, () => cancelSession(session.id))}
              >
                Cancel
              </Button>
            </div>
          );
        }

        if (session.status === 'CONFIRMED') {
          return (
            <Button
              variant="secondary"
              size="sm"
              disabled={busy}
              onClick={() => runAction(session.id, () => cancelSession(session.id))}
            >
              Cancel
            </Button>
          );
        }

        return <span className="font-mono text-xs text-text-muted">—</span>;
      },
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Staff console"
        title="Sessions"
        description="The full booking calendar. Confirm or cancel bookings on behalf of the gym; completing sessions and writing records belongs to the trainer who owns them."
        actions={
          <Button onClick={() => setIsBookingOpen(true)}>
            <Plus className="size-4" aria-hidden="true" />
            Book a session
          </Button>
        }
      />

      {actionError && <FeedbackBanner variant="error">{actionError}</FeedbackBanner>}

      <div className="flex flex-wrap items-end gap-4 rounded border border-line-default bg-surface-card-low p-4">
        <div className="w-48">
          <Select
            label="Status"
            value={draftStatus}
            onChange={(event) => setDraftStatus(event.target.value)}
          >
            <option value="">All statuses</option>
            {Object.entries(SESSION_STATUS).map(([value, meta]) => (
              <option key={value} value={value}>
                {meta.label}
              </option>
            ))}
          </Select>
        </div>

        <div className="w-44">
          <Input
            label="From"
            type="date"
            value={draftFrom}
            onChange={(event) => setDraftFrom(event.target.value)}
            error={dateError || undefined}
          />
        </div>

        <div className="w-44">
          <Input
            label="To"
            type="date"
            value={draftTo}
            onChange={(event) => setDraftTo(event.target.value)}
            error={dateError || undefined}
          />
        </div>

        <div className="w-64">
          <Select
            label="Sort by"
            value={sort}
            onChange={(event) => {
              setPage(0);
              setSort(event.target.value);
            }}
          >
            {SESSION_SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </div>

        <div className="flex gap-2">
          <Button variant="secondary" onClick={applyFilters}>
            Apply
          </Button>
          <Button variant="ghost" onClick={clearFilters}>
            Clear
          </Button>
        </div>
      </div>

      <DataTable
        columns={columns}
        rows={result.content}
        rowKey={(session) => session.id}
        caption="All training sessions"
        loading={loading}
        error={error}
        onRetry={retry}
        emptyTitle="No sessions found"
        emptyMessage="Adjust the filters, or book a session to get started."
        emptyAction={
          <Button size="sm" onClick={() => setIsBookingOpen(true)}>
            Book a session
          </Button>
        }
        pagination={{
          page,
          size: PAGE_SIZE,
          totalPages: result.totalPages,
          totalElements: result.totalElements,
          onPage: (nextPage) => {
            setLoading(true);
            setError('');
            setPage(nextPage);
          },
        }}
        itemLabel="sessions"
      />

      <BookingModal
        open={isBookingOpen}
        onClose={() => setIsBookingOpen(false)}
        requireMemberSelection
        onBooked={() => {
          setIsBookingOpen(false);
          retry();
        }}
      />
    </div>
  );
}

export default AdminSessions;
