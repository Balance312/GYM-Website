import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarCheck, CalendarClock, CircleCheck, UserX } from 'lucide-react';
import PageHeader from '../../Components/common/PageHeader';
import Card from '../../Components/ui/Card';
import Loading from '../../Components/common/Loading';
import FeedbackBanner from '../../Components/common/FeedbackBanner';
import EmptyState from '../../Components/common/EmptyState';
import Button from '../../Components/ui/Button';
import { SessionStatusBadge } from '../../Components/common/StatusBadges';
import useTrainerProfile from '../../hooks/useTrainerProfile';
import { listTrainerSessions } from '../../services/sessionService';
import { ApiError } from '../../services/api';
import { formatCount, formatDateTime, isFuture, isToday } from '../../utils/helpers';

const OPEN_STATUSES = ['SCHEDULED', 'CONFIRMED'];

function TrainerDashboard() {
  const { trainer, loading: trainerLoading, error: trainerError, retry: retryTrainer } =
    useTrainerProfile();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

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
            : 'Your sessions could not be loaded.',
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
    return <Loading label="Loading your workspace…" />;
  }

  if (error) {
    return (
      <div className="space-y-4">
        <FeedbackBanner variant="error">{error}</FeedbackBanner>
        <div className="flex justify-center">
          <Button variant="secondary" size="sm" onClick={retry}>
            Try again
          </Button>
        </div>
      </div>
    );
  }

  const upcoming = sessions
    .filter((session) => OPEN_STATUSES.includes(session.status) && isFuture(session.endTime))
    .sort((a, b) => new Date(a.startTime) - new Date(b.startTime));
  const todays = sessions
    .filter((session) => isToday(session.startTime))
    .sort((a, b) => new Date(a.startTime) - new Date(b.startTime));
  const completed = sessions.filter((session) => session.status === 'COMPLETED');
  const noShows = sessions.filter((session) => session.status === 'NO_SHOW');

  const metrics = [
    {
      label: 'Upcoming sessions',
      value: upcoming.length,
      icon: CalendarClock,
      tone: 'text-info',
    },
    { label: 'Completed sessions', value: completed.length, icon: CircleCheck, tone: 'text-success' },
    { label: 'No-shows recorded', value: noShows.length, icon: UserX, tone: 'text-warning' },
    { label: 'Sessions on record', value: sessions.length, icon: CalendarCheck, tone: 'text-text-muted' },
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={trainer.specializationName ?? 'Trainer workspace'}
        title={`${trainer.firstName} ${trainer.lastName}`}
        description="Your schedule, session outcomes, and members in one view."
        actions={
          <Link
            to="/trainer/sessions"
            className="rounded bg-primary px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.08em] text-on-primary transition-colors hover:bg-primary-hover"
          >
            Open sessions
          </Link>
        }
      />

      <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <Card key={metric.label}>
              <div className="flex items-start justify-between gap-3">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-text-muted">
                  {metric.label}
                </p>
                <Icon className={`size-4 shrink-0 ${metric.tone}`} aria-hidden="true" />
              </div>
              <p className="mt-3 font-mono text-[28px] font-bold leading-8 text-text-high">
                {formatCount(metric.value)}
              </p>
            </Card>
          );
        })}
      </div>

      <Card
        title="Today's schedule"
        description={`Sessions booked for ${formatDateTime(`${new Date().toISOString().slice(0, 10)}T00:00:00`)}.`}
      >
        {todays.length === 0 ? (
          <EmptyState
            title="No sessions today"
            message="Sessions booked by members will appear here on the day."
            action={
              <Link
                to="/trainer/sessions"
                className="rounded bg-primary px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.08em] text-on-primary transition-colors hover:bg-primary-hover"
              >
                View all sessions
              </Link>
            }
          />
        ) : (
          <ul className="divide-y divide-line-subtle">
            {todays.map((session) => (
              <li key={session.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div className="flex items-center gap-3">
                  <CalendarCheck className="size-4 shrink-0 text-text-muted" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-medium text-text-high">{session.memberName}</p>
                    <p className="font-mono text-xs text-text-muted">
                      {`${formatDateTime(session.startTime)} – ${formatDateTime(session.endTime)}`}
                    </p>
                  </div>
                </div>
                <SessionStatusBadge status={session.status} />
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card
        title="Next up"
        description="Scheduled and confirmed sessions still ahead of you."
        actions={
          <Link
            to="/trainer/sessions"
            className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-primary hover:text-primary-hover"
          >
            Manage sessions
          </Link>
        }
      >
        {upcoming.length === 0 ? (
          <p className="text-sm text-text-muted">No upcoming sessions right now.</p>
        ) : (
          <ul className="divide-y divide-line-subtle">
            {upcoming.slice(0, 5).map((session) => (
              <li key={session.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <p className="text-sm font-medium text-text-high">{session.memberName}</p>
                  <p className="font-mono text-xs text-text-muted">
                    {formatDateTime(session.startTime)}
                  </p>
                </div>
                <SessionStatusBadge status={session.status} />
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

export default TrainerDashboard;
