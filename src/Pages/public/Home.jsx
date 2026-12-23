import { Link } from 'react-router-dom';
import {
  CalendarCheck,
  ClipboardList,
  ShieldCheck,
  Users,
} from 'lucide-react';

const CAPABILITIES = [
  {
    icon: CalendarCheck,
    title: 'Session scheduling',
    description:
      'Book, confirm, and cancel training sessions against real trainer availability, with conflict checks handled by the gym system.',
  },
  {
    icon: Users,
    title: 'Membership control',
    description:
      'Track membership plans, purchase dates, and expiry status so front-desk decisions are based on current records.',
  },
  {
    icon: ClipboardList,
    title: 'Training records',
    description:
      'Trainers log session outcomes and workout prescriptions that members can review after every completed session.',
  },
  {
    icon: ShieldCheck,
    title: 'Role-based access',
    description:
      'Administrators, trainers, and members each work in their own console, with only the actions their role allows.',
  },
];

function Home() {
  return (
    <div>
      <section className="border-b border-line-subtle bg-surface-ground">
        <div className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Gym operations console
          </p>
          <h1 className="mt-4 max-w-3xl font-display text-4xl font-bold leading-[1.1] text-text-high sm:text-5xl">
            Run memberships, sessions, and training records from one place.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-text-muted">
            This system keeps the gym floor and the front desk on the same page: who is active,
            who is training today, and what each member should be doing next.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/register"
              className="rounded bg-primary px-5 py-3 font-mono text-xs font-semibold uppercase tracking-[0.1em] text-on-primary transition-colors hover:bg-primary-hover"
            >
              Create a member account
            </Link>
            <Link
              to="/plans"
              className="rounded border border-line-default bg-surface-card-mid px-5 py-3 font-mono text-xs font-semibold uppercase tracking-[0.1em] text-text-default transition-colors hover:border-line-strong"
            >
              View membership plans
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 lg:px-8">
        <h2 className="font-display text-2xl font-semibold text-text-high">
          What the console handles
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-text-muted">
          Four operational workflows, each backed by the gym's own records.
        </p>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
          {CAPABILITIES.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.title}
                className="rounded border border-line-default bg-surface-card-mid p-5"
              >
                <span className="flex size-10 items-center justify-center rounded border border-line-accent bg-primary-dim text-primary">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-display text-lg font-semibold text-text-high">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-text-muted">{item.description}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section className="border-t border-line-subtle bg-surface-ground">
        <div className="mx-auto flex max-w-[1200px] flex-col items-start gap-6 px-4 py-14 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <div>
            <h2 className="font-display text-2xl font-semibold text-text-high">
              Ready to book your next session?
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-text-muted">
              Create an account to see available trainers, purchase a membership, and schedule
              sessions.
            </p>
          </div>
          <Link
            to="/register"
            className="shrink-0 rounded bg-primary px-5 py-3 font-mono text-xs font-semibold uppercase tracking-[0.1em] text-on-primary transition-colors hover:bg-primary-hover"
          >
            Get started
          </Link>
        </div>
      </section>
    </div>
  );
}

export default Home;
