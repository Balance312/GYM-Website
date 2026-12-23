import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarCheck, CalendarClock, BadgeCheck } from 'lucide-react';
import PageHeader from '../../Components/common/PageHeader';
import Card from '../../Components/ui/Card';
import Loading from '../../Components/common/Loading';
import FeedbackBanner from '../../Components/common/FeedbackBanner';
import EmptyState from '../../Components/common/EmptyState';
import Button from '../../Components/ui/Button';
import { SessionStatusBadge, MembershipStatusBadge } from '../../Components/common/StatusBadges';
import useAuth from '../../hooks/useAuth';
import { getMyProfile, listMemberships } from '../../services/memberService';
import { listMemberSessions } from '../../services/sessionService';
import { ApiError } from '../../services/api';
import { formatAmount, formatDateTime, formatCount, isFuture } from '../../utils/helpers';

const UPCOMING_STATUSES = ['SCHEDULED', 'CONFIRMED'];

function MemberDashboard() {
  const { user } = useAuth();
  const [memberships, setMemberships] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    getMyProfile()
      .then((member) => Promise.all([listMemberships(member.id), listMemberSessions(member.id)]))
      .then(([membershipData, sessionData]) => {
        if (!active) return;
        setMemberships(membershipData);
        setSessions(sessionData);
        setLoading(false);
      })
      .catch((requestError) => {
        if (!active) return;
        setError(
          requestError instanceof ApiError
            ? requestError.message
            : 'Your dashboard could not be loaded.',
        );
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadKey]);

  function retry() {
    setLoading(true);
    setError('');
    setReloadKey((key) => key + 1);
  }

  const activeMembership =
    memberships.find((membership) => membership.status === 'ACTIVE') ??
    memberships.find((membership) => membership.status === 'UPCOMING') ??
    null;

  const upcoming = sessions
    .filter(
      (session) => UPCOMING_STATUSES.includes(session.status) && isFuture(session.endTime),
    )
    .sort((a, b) => new Date(a.startTime) - new Date(b.startTime));

  const recent = [...sessions]
    .sort((a, b) => new Date(b.startTime) - new Date(a.startTime))
    .slice(0, 5);

  const nextSession = upcoming[0] ?? null;

  if (loading) return <Loading label="Loading your dashboard…" />;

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

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={`Signed in as ${user?.email ?? ''}`}
        title={`Welcome back, ${user?.firstName ?? ''}`}
        description="Your membership status, upcoming sessions, and latest training activity."
        actions={
          <Link
            to="/member/sessions"
            className="rounded bg-primary px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.08em] text-on-primary transition-colors hover:bg-primary-hover"
          >
            Book a session
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <Card title="Membership">
          {activeMembership ? (
            <div className="space-y-2">
              <MembershipStatusBadge status={activeMembership.status} />
              <p className="font-display text-base font-semibold text-text-high">
                {activeMembership.planName}
              </p>
              <p className="font-mono text-xs text-text-muted">
                {`${formatDateTime(`${activeMembership.startDate}T00:00:00`)} → ${formatDateTime(
                  `${activeMembership.endDate}T23:59:00`,
                )}`}
              </p>
              <p className="font-mono text-xs text-text-muted">
                {`Paid ${formatAmount(activeMembership.pricePaid)}`}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-sm leading-6 text-text-muted">
                You have no membership covering today&apos;s date.
              </p>
              <Link
                to="/member/membership"
                className="inline-block font-mono text-xs font-semibold uppercase tracking-[0.08em] text-primary hover:text-primary-hover"
              >
                Purchase a plan
              </Link>
            </div>
          )}
        </Card>

        <Card title="Upcoming sessions">
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-[28px] font-bold leading-8 text-text-high">
              {formatCount(upcoming.length)}
            </span>
            <span className="text-sm text-text-muted">
              {upcoming.length === 1 ? 'session scheduled' : 'sessions scheduled'}
            </span>
          </div>
          {nextSession && (
            <p className="mt-3 flex items-start gap-2 text-sm text-text-muted">
              <CalendarClock className="mt-0.5 size-4 shrink-0 text-info" aria-hidden="true" />
              {`Next: ${formatDateTime(nextSession.startTime)} with ${nextSession.trainerName}`}
            </p>
          )}
        </Card>

        <Card title="Covered sessions">
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-[28px] font-bold leading-8 text-text-high">
              {formatCount(sessions.length)}
            </span>
            <span className="text-sm text-text-muted">on record</span>
          </div>
          <p className="mt-3 flex items-start gap-2 text-sm text-text-muted">
            <BadgeCheck className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
            Bookings, confirmations, and completed sessions all appear here.
          </p>
        </Card>
      </div>

      <Card
        title="Next sessions"
        description="Your soonest scheduled and confirmed bookings."
        actions={
          <Link
            to="/member/sessions"
            className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-primary hover:text-primary-hover"
          >
            Manage sessions
          </Link>
        }
      >
        {upcoming.length === 0 ? (
          <EmptyState
            title="No upcoming sessions"
            message="Book a session with an available trainer to see it here."
            action={
              <Link
                to="/member/sessions"
                className="rounded bg-primary px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.08em] text-on-primary transition-colors hover:bg-primary-hover"
              >
                Book a session
              </Link>
            }
          />
        ) : (
          <ul className="divide-y divide-line-subtle">
            {upcoming.slice(0, 4).map((session) => (
              <li key={session.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div className="flex items-center gap-3">
                  <CalendarCheck className="size-4 shrink-0 text-text-muted" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-medium text-text-high">{session.trainerName}</p>
                    <p className="font-mono text-xs text-text-muted">
                      {formatDateTime(session.startTime)}
                    </p>
                  </div>
                </div>
                <SessionStatusBadge status={session.status} />
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card title="Recent activity" description="Your latest sessions by date.">
        {recent.length === 0 ? (
          <p className="text-sm text-text-muted">No sessions recorded yet.</p>
        ) : (
          <ul className="divide-y divide-line-subtle">
            {recent.map((session) => (
              <li key={session.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <p className="text-sm font-medium text-text-high">{session.trainerName}</p>
                  <p className="font-mono text-xs text-text-muted">
                    {formatDateTime(session.startTime)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs text-text-muted">
                    {formatAmount(session.fee)}
                  </span>
                  <SessionStatusBadge status={session.status} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

export default MemberDashboard;
