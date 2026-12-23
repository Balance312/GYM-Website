import { useEffect, useState } from 'react';
import PageHeader from '../../Components/common/PageHeader';
import DataTable from '../../Components/common/DataTable';
import Button from '../../Components/ui/Button';
import Input from '../../Components/ui/Input';
import Select from '../../Components/ui/Select';
import FeedbackBanner from '../../Components/common/FeedbackBanner';
import { SessionStatusBadge } from '../../Components/common/StatusBadges';
import TrainingRecordModal from '../../Components/trainer/TrainingRecordModal';
import useTrainerProfile from '../../hooks/useTrainerProfile';
import {
  completeSession,
  confirmSession,
  listTrainerSessions,
  markNoShow,
} from '../../services/sessionService';
import { ApiError } from '../../services/api';
import { formatAmount, formatDateTime } from '../../utils/helpers';
import { SESSION_STATUS } from '../../utils/constants';

const EMPTY_FILTERS = { status: '', startDate: '', endDate: '' };

function TrainerSessions() {
  const { trainer, loading: trainerLoading, error: trainerError, retry: retryTrainer } =
    useTrainerProfile();
  const [sessions, setSessions] = useState([]);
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
  const [recordSession, setRecordSession] = useState(null);

  useEffect(() => {
    if (!trainer?.id) return undefined;
    let active = true;

    listTrainerSessions(trainer.id, appliedFilters).then(
      (data) => {
        if (!active) return;
        setSessions(data);
        setLoading(false);
      },
      (requestError) => {
        if (!active) return;
        setError(
          requestError instanceof ApiError
            ? requestError.message
            : 'Your sessions could not be loaded.',
        );
        setLoading(false);
      },
    );

    return () => {
      active = false;
    };
  }, [trainer?.id, appliedFilters, reloadKey]);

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
            <Button
              size="sm"
              isLoading={isPending}
              disabled={busy}
              onClick={() => runAction(session.id, () => confirmSession(session.id))}
            >
              Confirm
            </Button>
          );
        }

        if (session.status === 'CONFIRMED') {
          return (
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                isLoading={isPending}
                disabled={busy}
                onClick={() => runAction(session.id, () => completeSession(session.id))}
              >
                Complete
              </Button>
              <Button
                variant="secondary"
                size="sm"
                disabled={busy}
                onClick={() => runAction(session.id, () => markNoShow(session.id))}
              >
                No-show
              </Button>
            </div>
          );
        }

        if (session.status === 'COMPLETED') {
          return (
            <Button
              variant="secondary"
              size="sm"
              disabled={busy}
              onClick={() => {
                setActionError('');
                setRecordSession(session);
              }}
            >
              Add record
            </Button>
          );
        }

        return <span className="font-mono text-xs text-text-muted">—</span>;
      },
    },
  ];

  if (trainerError) {
    return (
      <div className="space-y-4">
        <FeedbackBanner variant="error">{trainerError}</FeedbackBanner>
        <div className="flex justify-center">
          <Button variant="secondary" size="sm" onClick={retryTrainer}>
            Try again
          </Button>
        </div>
      </div>
    );
  }

  if (trainerLoading || (trainer && loading)) {
    return (
      <div className="space-y-6">
        <PageHeader eyebrow="Trainer workspace" title="Your sessions" />
        <p className="text-sm text-text-muted" role="status">
          Loading sessions…
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Trainer workspace"
        title="Your sessions"
        description="Confirm bookings, complete sessions, mark no-shows, and attach training records."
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
        emptyMessage="Adjust the filters, or ask the front desk to schedule a session for you."
        itemLabel="sessions"
      />

      <TrainingRecordModal
        open={Boolean(recordSession)}
        sessionId={recordSession?.id ?? null}
        onClose={() => setRecordSession(null)}
        onSaved={() => {
          setRecordSession(null);
          retry();
        }}
      />
    </div>
  );
}

export default TrainerSessions;
