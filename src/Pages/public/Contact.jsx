import { Link } from 'react-router-dom';
import PageHeader from '../../Components/common/PageHeader';

function Contact() {
  return (
    <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 lg:px-8">
      <PageHeader
        eyebrow="Contact"
        title="Get in touch with the gym"
        description="This console does not publish contact details. Reach the gym directly for account, membership, or scheduling questions."
      />

      <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
        <section className="rounded border border-line-default bg-surface-card-mid p-5">
          <h2 className="font-display text-base font-semibold text-text-high">
            Account and membership questions
          </h2>
          <p className="mt-2 text-sm leading-6 text-text-muted">
            Speak to the front desk to activate, pause, or change a membership, or to correct
            account details on file.
          </p>
        </section>

        <section className="rounded border border-line-default bg-surface-card-mid p-5">
          <h2 className="font-display text-base font-semibold text-text-high">
            Session and trainer questions
          </h2>
          <p className="mt-2 text-sm leading-6 text-text-muted">
            For session times, cancellations, or trainer availability, sign in to your console or
            ask the gym staff to adjust the schedule.
          </p>
        </section>
      </div>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link
          to="/login"
          className="rounded bg-primary px-5 py-3 font-mono text-xs font-semibold uppercase tracking-[0.1em] text-on-primary transition-colors hover:bg-primary-hover"
        >
          Sign in to your console
        </Link>
        <Link
          to="/register"
          className="rounded border border-line-default bg-surface-card-mid px-5 py-3 font-mono text-xs font-semibold uppercase tracking-[0.1em] text-text-default transition-colors hover:border-line-strong"
        >
          Create an account
        </Link>
      </div>
    </div>
  );
}

export default Contact;
