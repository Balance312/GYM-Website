import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarDays,
  CalendarClock,
  ClipboardList,
  CreditCard,
  Trophy,
  Users,
} from 'lucide-react';
import PageHeader from '../../Components/common/PageHeader';
import Card from '../../Components/ui/Card';
import Loading from '../../Components/common/Loading';
import FeedbackBanner from '../../Components/common/FeedbackBanner';
import Button from '../../Components/ui/Button';
import { listMembers } from '../../services/memberService';
import { listTrainers } from '../../services/trainerService';
import { listAllSessions } from '../../services/sessionService';
import { listPlans } from '../../services/planService';
import { ApiError } from '../../services/api';
import { formatCount } from '../../utils/helpers';

function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    Promise.all([
      listMembers({ page: 0, size: 1 }),
      listTrainers({ page: 0, size: 1 }),
      listAllSessions({ page: 0, size: 1 }),
      listAllSessions({ status: 'SCHEDULED', page: 0, size: 1 }),
      listAllSessions({ status: 'CONFIRMED', page: 0, size: 1 }),
      listPlans(),
    ]).then(
      ([members, trainers, sessions, scheduled, confirmed, plans]) => {
        if (!active) return;
        setStats({
          members: members.totalElements,
          trainers: trainers.totalElements,
          sessions: sessions.totalElements,
          scheduled: scheduled.totalElements,
          confirmed: confirmed.totalElements,
          activePlans: plans.filter((plan) => plan.active).length,
        });
        setLoading(false);
      },
      (requestError) => {
        if (!active) return;
        setError(
          requestError instanceof ApiError
            ? requestError.message
            : 'The dashboard could not be loaded.',
        );
        setLoading(false);
      },
    );

    return () => {
      active = false;
    };
  }, [reloadKey]);

  function retry() {
    setLoading(true);
    setError('');
    setReloadKey((key) => key + 1);
  }

  if (loading) return <Loading label="Loading the console…" />;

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

  const tiles = [
    { label: 'Members', value: stats.members, icon: Users, to: '/admin/members', tone: 'text-primary' },
    {
      label: 'Trainers',
      value: stats.trainers,
      icon: Trophy,
      to: '/admin/trainers',
      tone: 'text-info',
    },
    {
      label: 'Sessions booked',
      value: stats.sessions,
      icon: CalendarDays,
      to: '/admin/sessions',
      tone: 'text-success',
    },
    {
      label: 'Active plans',
      value: stats.activePlans,
      icon: CreditCard,
      to: '/admin/plans',
      tone: 'text-warning',
    },
  ];

  const pipeline = [
    { label: 'Scheduled, awaiting confirmation', value: stats.scheduled },
    { label: 'Confirmed, awaiting the session', value: stats.confirmed },
    {
      label: 'Open sessions',
      value: stats.scheduled + stats.confirmed,
      emphasis: true,
    },
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Staff console"
        title="Operations overview"
        description="Live counts drawn from the gym's own records. There are no separate statistics endpoints, so every figure below comes from the same lists your staff work in."
      />

      <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
        {tiles.map((tile) => {
          const Icon = tile.icon;
          return (
            <Link key={tile.label} to={tile.to} className="group block">
              <Card className="transition-colors group-hover:border-line-strong">
                <div className="flex items-start justify-between gap-3">
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-text-muted">
                    {tile.label}
                  </p>
                  <Icon className={`size-4 shrink-0 ${tile.tone}`} aria-hidden="true" />
                </div>
                <p className="mt-3 font-mono text-[28px] font-bold leading-8 text-text-high">
                  {formatCount(tile.value)}
                </p>
                <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.08em] text-primary opacity-0 transition-opacity group-hover:opacity-100">
                  Open →
                </p>
              </Card>
            </Link>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card title="Session pipeline" description="Where bookings currently stand.">
          <ul className="divide-y divide-line-subtle">
            {pipeline.map((item) => (
              <li key={item.label} className="flex items-center justify-between gap-4 py-3">
                <span
                  className={`text-sm ${item.emphasis ? 'font-medium text-text-high' : 'text-text-muted'}`}
                >
                  {item.label}
                </span>
                <span
                  className={`font-mono ${item.emphasis ? 'text-lg font-bold text-text-high' : 'text-sm text-text-default'}`}
                >
                  {formatCount(item.value)}
                </span>
              </li>
            ))}
          </ul>
        </Card>

        <Card title="Quick actions" description="Jump straight into the workflow you need.">
          <div className="flex flex-wrap gap-3">
            <Link
              to="/admin/members"
              className="rounded bg-primary px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.08em] text-on-primary transition-colors hover:bg-primary-hover"
            >
              Manage members
            </Link>
            <Link
              to="/admin/sessions"
              className="rounded border border-line-default bg-surface-card-low px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.08em] text-text-default transition-colors hover:border-line-strong"
            >
              <CalendarClock className="mr-1.5 inline size-4" aria-hidden="true" />
              Session calendar
            </Link>
            <Link
              to="/admin/plans"
              className="rounded border border-line-default bg-surface-card-low px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.08em] text-text-default transition-colors hover:border-line-strong"
            >
              <ClipboardList className="mr-1.5 inline size-4" aria-hidden="true" />
              Membership plans
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}

export default AdminDashboard;
