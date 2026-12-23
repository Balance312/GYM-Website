import { Link } from 'react-router-dom';
import PageHeader from '../../Components/common/PageHeader';
import useAuth from '../../hooks/useAuth';
import { ROLE_HOME } from '../../utils/constants';

function MembershipPlans() {
  const { isAuthenticated, role } = useAuth();

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 lg:px-8">
      <PageHeader
        eyebrow="Membership plans"
        title="Plans and pricing are held in the gym's records"
        description="Plan names, prices, and durations are maintained by gym administrators, so this public page does not display figures that could go stale."
      />

      <div className="mt-10 max-w-2xl rounded border border-line-default bg-surface-card-mid p-6">
        <h2 className="font-display text-lg font-semibold text-text-high">
          See the current plans
        </h2>
        <p className="mt-2 text-sm leading-6 text-text-muted">
          {isAuthenticated
            ? 'Your console shows the live list of active membership plans, their prices, and durations, along with your own membership history.'
            : 'Sign in, or create a member account, to see the live list of active membership plans with current prices and durations.'}
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          {isAuthenticated ? (
            <Link
              to={ROLE_HOME[role] ?? '/'}
              className="rounded bg-primary px-5 py-3 font-mono text-xs font-semibold uppercase tracking-[0.1em] text-on-primary transition-colors hover:bg-primary-hover"
            >
              Open your console
            </Link>
          ) : (
            <>
              <Link
                to="/register"
                className="rounded bg-primary px-5 py-3 font-mono text-xs font-semibold uppercase tracking-[0.1em] text-on-primary transition-colors hover:bg-primary-hover"
              >
                Create an account
              </Link>
              <Link
                to="/login"
                className="rounded border border-line-default bg-surface-card-low px-5 py-3 font-mono text-xs font-semibold uppercase tracking-[0.1em] text-text-default transition-colors hover:border-line-strong"
              >
                Sign in
              </Link>
            </>
          )}
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-3">
        <section className="rounded border border-line-default bg-surface-card-low p-5">
          <h3 className="font-display text-base font-semibold text-text-high">
            Choose a plan
          </h3>
          <p className="mt-2 text-sm leading-6 text-text-muted">
            Purchase a plan from your member console. The system checks that the dates do not
            overlap an existing membership.
          </p>
        </section>
        <section className="rounded border border-line-default bg-surface-card-low p-5">
          <h3 className="font-display text-base font-semibold text-text-high">
            Stay covered
          </h3>
          <p className="mt-2 text-sm leading-6 text-text-muted">
            Sessions can only be booked on dates covered by an active membership, so renew before
            your current plan ends.
          </p>
        </section>
        <section className="rounded border border-line-default bg-surface-card-low p-5">
          <h3 className="font-display text-base font-semibold text-text-high">
            Track your status
          </h3>
          <p className="mt-2 text-sm leading-6 text-text-muted">
            Your membership list shows upcoming, active, and expired records with exact start and
            end dates.
          </p>
        </section>
      </div>
    </div>
  );
}

export default MembershipPlans;
