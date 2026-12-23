import { useEffect, useState } from 'react';
import PageHeader from '../../Components/common/PageHeader';
import Card from '../../Components/ui/Card';
import Loading from '../../Components/common/Loading';
import FeedbackBanner from '../../Components/common/FeedbackBanner';
import Button from '../../Components/ui/Button';
import { listAvailability } from '../../services/availabilityService';
import useTrainerProfile from '../../hooks/useTrainerProfile';
import { ApiError } from '../../services/api';
import { formatDate } from '../../utils/helpers';
import { WEEKDAYS } from '../../utils/constants';

function TrainerProfile() {
  const { trainer, loading: trainerLoading, error: trainerError, retry: retryTrainer } =
    useTrainerProfile();
  const [availability, setAvailability] = useState([]);
  const [availabilityLoading, setAvailabilityLoading] = useState(true);
  const [availabilityError, setAvailabilityError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!trainer?.id) return undefined;
    let active = true;

    listAvailability(trainer.id).then(
      (data) => {
        if (!active) return;
        setAvailability(data);
        setAvailabilityLoading(false);
      },
      (requestError) => {
        if (!active) return;
        setAvailabilityError(
          requestError instanceof ApiError
            ? requestError.message
            : 'Your availability could not be loaded.',
        );
        setAvailabilityLoading(false);
      },
    );

    return () => {
      active = false;
    };
  }, [trainer?.id, reloadKey]);

  function retryAvailability() {
    setAvailabilityLoading(true);
    setAvailabilityError('');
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

  if (trainerLoading || (trainer && availabilityLoading)) {
    return <Loading label="Loading your profile…" />;
  }

  if (availabilityError) {
    return (
      <div className="space-y-4">
        <FeedbackBanner variant="error">{availabilityError}</FeedbackBanner>
        <div className="flex justify-center">
          <Button variant="secondary" size="sm" onClick={retryAvailability}>
            Try again
          </Button>
        </div>
      </div>
    );
  }

  const details = [
    { label: 'Email', value: trainer.email, mono: true },
    { label: 'Phone number', value: trainer.phoneNumber, mono: true },
    { label: 'Gender', value: trainer.gender === 'MALE' ? 'Male' : 'Female' },
    {
      label: 'Date of birth',
      value: trainer.dateOfBirth ? formatDate(`${trainer.dateOfBirth}T00:00:00`) : '—',
      mono: true,
    },
    { label: 'Certification number', value: trainer.certificationNumber, mono: true },
    { label: 'Session fee', value: trainer.sessionFee, mono: true },
    { label: 'Experience', value: `${trainer.experienceYears} years`, mono: true },
    { label: 'Specialization', value: trainer.specializationName ?? '—' },
    {
      label: 'Account status',
      value: trainer.active ? 'Active' : 'Deactivated',
      highlight: trainer.active,
    },
    { label: 'Member since', value: trainer.createdAt ? formatDate(trainer.createdAt) : '—', mono: true },
  ];

  const dayOrder = new Map(WEEKDAYS.map((day, index) => [day.value, index]));
  const sortedAvailability = [...availability].sort((a, b) => {
    const dayDiff = (dayOrder.get(a.dayOfWeek) ?? 99) - (dayOrder.get(b.dayOfWeek) ?? 99);
    return dayDiff !== 0 ? dayDiff : a.startTime.localeCompare(b.startTime);
  });

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Trainer workspace"
        title="Profile"
        description="Your details as held by the gym. Contact the administrator to change them."
      />

      <Card
        title={`${trainer.firstName} ${trainer.lastName}`}
        description={`Trainer #${trainer.id}${trainer.specializationName ? ` · ${trainer.specializationName}` : ''}`}
      >
        <dl className="grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2">
          {details.map((detail) => (
            <div key={detail.label}>
              <dt className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-text-muted">
                {detail.label}
              </dt>
              <dd
                className={`mt-1 text-sm ${detail.mono ? 'font-mono text-text-default' : 'text-text-high'} ${
                  detail.highlight === false ? 'text-warning' : ''
                }`}
              >
                {detail.value || '—'}
              </dd>
            </div>
          ))}
        </dl>
      </Card>

      <Card
        title="Working hours"
        description="The availability the gym has declared for you. Members can only book inside these hours."
      >
        {sortedAvailability.length === 0 ? (
          <p className="text-sm text-text-muted">
            No working hours are set for you yet. Ask the administrator to add availability.
          </p>
        ) : (
          <ul className="divide-y divide-line-subtle">
            {sortedAvailability.map((entry) => (
              <li
                key={entry.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <span className="text-sm font-medium text-text-high">
                  {WEEKDAYS.find((day) => day.value === entry.dayOfWeek)?.label ?? entry.dayOfWeek}
                </span>
                <span className="font-mono text-xs text-text-default">
                  {`${entry.startTime} – ${entry.endTime}`}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

export default TrainerProfile;
