import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Users } from 'lucide-react';
import PageHeader from '../../Components/common/PageHeader';
import DataTable from '../../Components/common/DataTable';
import Button from '../../Components/ui/Button';
import Input from '../../Components/ui/Input';
import FeedbackBanner from '../../Components/common/FeedbackBanner';
import useTrainerProfile from '../../hooks/useTrainerProfile';
import { listTrainerSessions } from '../../services/sessionService';
import { ApiError } from '../../services/api';
import { formatCount, formatDateTime, isFuture } from '../../utils/helpers';

function TrainerMembers() {
  const navigate = useNavigate();
  const { trainer, loading: trainerLoading, error: trainerError, retry: retryTrainer } =
    useTrainerProfile();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (!trainer?.id) return undefined;
    let active = true;

    listTrainerSessions(trainer.id).then(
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
            : 'Your members could not be loaded.',
        );
        setLoading(false);
      },
    );

    return () => {
      active = false;
    };
  }, [trainer?.id, reloadKey]);

  function retry() {
    setLoading(true);
    setError('');
    setReloadKey((key) => key + 1);
  }

  const members = useMemo(() => {
    const byMember = new Map();

    sessions.forEach((session) => {
      const existing = byMember.get(session.memberId) ?? {
        memberId: session.memberId,
        name: session.memberName,
        sessionCount: 0,
        nextSession: null,
        lastSession: null,
      };

      existing.sessionCount += 1;

      if (
        ['SCHEDULED', 'CONFIRMED'].includes(session.status) &&
        isFuture(session.endTime) &&
        (!existing.nextSession || new Date(session.startTime) < new Date(existing.nextSession.startTime))
      ) {
        existing.nextSession = session;
      }

      if (!existing.lastSession || new Date(session.startTime) > new Date(existing.lastSession.startTime)) {
        existing.lastSession = session;
      }

      byMember.set(session.memberId, existing);
    });

    return [...byMember.values()].sort((a, b) => a.name.localeCompare(b.name));
  }, [sessions]);

  const filtered = search.trim()
    ? members.filter((member) => member.name.toLowerCase().includes(search.trim().toLowerCase()))
    : members;

  const columns = [
    { key: 'name', label: 'Member', className: 'font-medium text-text-high' },
    {
      key: 'sessionCount',
      label: 'Sessions',
      className: 'font-mono',
      render: (member) => formatCount(member.sessionCount),
    },
    {
      key: 'nextSession',
      label: 'Next session',
      render: (member) =>
        member.nextSession ? (
          <span className="font-mono text-xs text-text-default">
            {formatDateTime(member.nextSession.startTime)}
          </span>
        ) : (
          <span className="font-mono text-xs text-text-muted">—</span>
        ),
    },
    {
      key: 'lastSession',
      label: 'Last session',
      render: (member) => (
        <span className="font-mono text-xs text-text-muted">
          {member.lastSession ? formatDateTime(member.lastSession.startTime) : '—'}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (member) => (
        <Button
          variant="secondary"
          size="sm"
          onClick={() => navigate(`/trainer/members/${member.memberId}`)}
        >
          View
        </Button>
      ),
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

  const isLoading = trainerLoading || (trainer && loading);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Trainer workspace"
        title="Your members"
        description="Members appear here once they share a session with you."
      />

      {isLoading ? (
        <p className="text-sm text-text-muted" role="status">
          Loading members…
        </p>
      ) : (
        <>
          <div className="flex flex-wrap items-end gap-4">
            <div className="w-full max-w-xs">
              <Input
                label="Search members"
                type="search"
                placeholder="By name"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
            <p className="flex items-center gap-2 pb-3 font-mono text-xs text-text-muted">
              <Users className="size-4" aria-hidden="true" />
              {`${formatCount(filtered.length)} of ${formatCount(members.length)} members`}
            </p>
          </div>

          <DataTable
            columns={columns}
            rows={filtered}
            rowKey={(member) => member.memberId}
            caption="Members you train"
            loading={loading}
            error={error}
            onRetry={retry}
            emptyTitle={search ? 'No members match your search' : 'No members yet'}
            emptyMessage={
              search
                ? 'Try a different name.'
                : 'Once a member books a session with you, they will appear here.'
            }
            emptyAction={
              search ? (
                <Button variant="secondary" size="sm" onClick={() => setSearch('')}>
                  Clear search
                </Button>
              ) : (
                <Link
                  to="/trainer/sessions"
                  className="rounded bg-primary px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.08em] text-on-primary transition-colors hover:bg-primary-hover"
                >
                  View sessions
                </Link>
              )
            }
            itemLabel="members"
          />
        </>
      )}
    </div>
  );
}

export default TrainerMembers;
