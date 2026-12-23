import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import PageHeader from '../../Components/common/PageHeader';
import DataTable from '../../Components/common/DataTable';
import Button from '../../Components/ui/Button';
import Select from '../../Components/ui/Select';
import Input from '../../Components/ui/Input';
import ConfirmDialog from '../../Components/common/ConfirmDialog';
import { SessionStatusBadge } from '../../Components/common/StatusBadges';
import BookingModal from '../../Components/common/BookingModal';
import { cancelSession, listMemberSessions } from '../../services/sessionService';
import { getMyProfile } from '../../services/memberService';
import { ApiError } from '../../services/api';
import { formatAmount, formatDateTime, isWithinCancellationWindow } from '../../utils/helpers';
import { CANCELLATION_WINDOW_HOURS, SESSION_STATUS } from '../../utils/constants';

const CANCELABLE_STATUSES = ['SCHEDULED', 'CONFIRMED'];

function MemberSessions() {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const [draftStatus, setDraftStatus] = useState('');
  const [draftFrom, setDraftFrom] = useState('');
  const [draftTo, setDraftTo] = useState('');
  const [dateError, setDateError] = useState('');
  const [appliedFilters, setAppliedFilters] = useState({
    status: '',
    startDate: '',
    endDate: '',
  });

  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [sessionToCancel, setSessionToCancel] = useState(null);
  const [cancelError, setCancelError] = useState('');
  const [isCancelling, setIsCancelling] = useState(false);

  useEffect(() => {
    let active = true;

    getMyProfile()
      .then((member) => listMemberSessions(member.id, appliedFilters))
      .then((data) => {
        if (!active) return;
        setSessions(data);
        setLoading(false);
      })
      .catch((requestError) => {
        if (!active) return;
        setError(
          requestError instanceof ApiError
            ? requestError.message
            : 'Your sessions could not be loaded.',
        );
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadKey, appliedFilters]);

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
    setAppliedFilters({ status: draftStatus, startDate: draftFrom, endDate: draftTo });
  }

  function clearFilters() {
    setDraftStatus('');
    setDraftFrom('');
    setDraftTo('');
    setDateError('');
    setLoading(true);
    setError('');
    setAppliedFilters({ status: '', startDate: '', endDate: '' });
  }

  function cancelEligibility(session) {
    if (!CANCELABLE_STATUSES.includes(session.status)) {
      return {
        eligible: false,
        reason:
          session.status === 'CANCELLED'
            ? 'This session is already cancelled.'
            : 'Only scheduled or confirmed sessions can be cancelled.',
      };
    }
    if (isWithinCancellationWindow(session.startTime, CANCELLATION_WINDOW_HOURS)) {
      return {
        eligible: false,
        reason: `Sessions can only be cancelled at least ${CANCELLATION_WINDOW_HOURS} hours before the start time.`,
      };
    }
    return { eligible: true, reason: '' };
  }

  async function handleCancel() {
    setIsCancelling(true);
    setCancelError('');
    try {
      await cancelSession(sessionToCancel.id);
      setSessionToCancel(null);
      retry();
    } catch (requestError) {
      setCancelError(
        requestError instanceof ApiError
          ? requestError.message
          : 'The cancellation was interrupted. Try again.',
      );
    } finally {
      setIsCancelling(false);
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
    { key: 'trainerName', label: 'Trainer', className: 'text-text-high font-medium' },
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
        const { eligible, reason } = cancelEligibility(session);
        return (
          <Button
            variant="secondary"
            size="sm"
            disabled={!eligible}
            title={eligible ? undefined : reason}
            onClick={() => {
              setCancelError('');
              setSessionToCancel(session);
            }}
          >
            Cancel
          </Button>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Member portal"
        title="Your sessions"
        description={`Book sessions with available trainers and cancel at least ${CANCELLATION_WINDOW_HOURS} hours in advance.`}
        actions={
          <Button onClick={() => setIsBookingOpen(true)} disabled={loading}>
            <Plus className="size-4" aria-hidden="true" />
            Book a session
          </Button>
        }
      />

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
        rows={sessions}
        rowKey={(session) => session.id}
        caption="Your training sessions"
        loading={loading}
        error={error}
        onRetry={retry}
        emptyTitle="No sessions found"
        emptyMessage="Adjust the filters, or book a new session to get started."
        emptyAction={
          <Button size="sm" onClick={() => setIsBookingOpen(true)}>
            Book a session
          </Button>
        }
        itemLabel="sessions"
      />

      <BookingModal
        open={isBookingOpen}
        onClose={() => setIsBookingOpen(false)}
        onBooked={() => {
          setIsBookingOpen(false);
          retry();
        }}
      />

      <ConfirmDialog
        open={Boolean(sessionToCancel)}
        title="Cancel this session?"
        message={
          sessionToCancel
            ? `${formatDateTime(sessionToCancel.startTime)} with ${sessionToCancel.trainerName} will be cancelled.`
            : ''
        }
        confirmLabel="Cancel session"
        destructive
        isSubmitting={isCancelling}
        error={cancelError}
        onConfirm={handleCancel}
        onClose={() => setSessionToCancel(null)}
      />
    </div>
  );
}

export default MemberSessions;
