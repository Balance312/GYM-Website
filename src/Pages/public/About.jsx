import PageHeader from '../../Components/common/PageHeader';

const RESPONSIBILITIES = [
  {
    title: 'For administrators',
    description:
      'Manage members, trainers, memberships, and the session calendar, and keep specializations and plans current.',
  },
  {
    title: 'For trainers',
    description:
      'Work from a personal schedule, confirm and complete sessions, and keep training records and workout prescriptions up to date.',
  },
  {
    title: 'For members',
    description:
      'Review membership status, book sessions with available trainers, and follow the workout plan set by your trainer.',
  },
];

function About() {
  return (
    <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 lg:px-8">
      <PageHeader
        eyebrow="About"
        title="One operational record for the whole gym"
        description="The Gym Management System replaces scattered spreadsheets and chat messages with a single, role-aware console."
      />

      <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
        {RESPONSIBILITIES.map((item) => (
          <section
            key={item.title}
            className="rounded border border-line-default bg-surface-card-mid p-5"
          >
            <h2 className="font-display text-base font-semibold text-text-high">{item.title}</h2>
            <p className="mt-2 text-sm leading-6 text-text-muted">{item.description}</p>
          </section>
        ))}
      </div>

      <section className="mt-10 max-w-3xl">
        <h2 className="font-display text-xl font-semibold text-text-high">How sessions work</h2>
        <ol className="mt-4 space-y-3 text-sm leading-6 text-text-muted">
          <li>
            <span className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-primary">
              1.
            </span>{' '}
            A member purchases a membership covering the session date.
          </li>
          <li>
            <span className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-primary">
              2.
            </span>{' '}
            The member books a slot from the trainer's declared availability.
          </li>
          <li>
            <span className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-primary">
              3.
            </span>{' '}
            The trainer confirms the session, then completes it or marks a no-show afterwards.
          </li>
          <li>
            <span className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-primary">
              4.
            </span>{' '}
            A training record and workout prescription are attached for the member to follow.
          </li>
        </ol>
      </section>
    </div>
  );
}

export default About;
