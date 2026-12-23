import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronDown, ChevronRight } from 'lucide-react';
import PageHeader from '../../Components/common/PageHeader';
import Card from '../../Components/ui/Card';
import Loading from '../../Components/common/Loading';
import FeedbackBanner from '../../Components/common/FeedbackBanner';
import EmptyState from '../../Components/common/EmptyState';
import Button from '../../Components/ui/Button';
import { SessionStatusBadge } from '../../Components/common/StatusBadges';
import PrescriptionModal from '../../Components/trainer/PrescriptionModal';
import useTrainerProfile from '../../hooks/useTrainerProfile';
import { listTrainerSessions } from '../../services/sessionService';
import {
  listMemberTrainingRecords,
} from '../../services/trainingRecordService';
import { listRecordPrescriptions } from '../../services/prescriptionService';
import { ApiError } from '../../services/api';
import { formatAmount, formatDateTime, isFuture } from '../../utils/helpers';

function TrainerMemberDetails() {
  const { memberId } = useParams();
  const { trainer, loading: trainerLoading, error: trainerError, retry: retryTrainer } =
    useTrainerProfile();

  const [sessions, setSessions] = useState([]);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const [expandedId, setExpandedId] = useState(null);
  const [prescriptions, setPrescriptions] = useState([]);
  const [prescriptionsLoading, setPrescriptionsLoading] = useState(false);
  const [prescriptionsError, setPrescriptionsError] = useState('');
  const [prescriptionRecord, setPrescriptionRecord] = useState(null);

  useEffect(() => {
    if (!trainer?.id) return undefined;
    let active = true;

    Promise.all([
      listTrainerSessions(trainer.id),
      listMemberTrainingRecords(memberId),
    ]).then(
      ([sessionData, recordData]) => {
        if (!active) return;
        setSessions(sessionData.filter((session) => String(session.memberId) === String(memberId)));
        setRecords(recordData);
        setLoading(false);
      },
      (requestError) => {
        if (!active) return;
        setError(
          requestError instanceof ApiError
            ? requestError.message
            : 'This member could not be loaded.',
        );
        setLoading(false);
      },
    );

    return () => {
      active = false;
    };
  }, [trainer?.id, memberId, reloadKey]);

  function retry() {
    setLoading(true);
    setError('');
    setReloadKey((key) => key + 1);
  }

  function fetchPrescriptions(recordId) {
    setPrescriptions([]);
    setPrescriptionsError('');
    setPrescriptionsLoading(true);

    listRecordPrescriptions(recordId).then(
      (data) => {
        setPrescriptions(data);
        setPrescriptionsLoading(false);
      },
      (requestError) => {
        setPrescriptionsError(
          requestError instanceof ApiError
            ? requestError.message
            : 'The prescribed exercises could not be loaded.',
        );
        setPrescriptionsLoading(false);
      },
    );
  }

  function toggleRecord(recordId) {
    if (expandedId === recordId) {
      setExpandedId(null);
      setPrescriptions([]);
      setPrescriptionsError('');
      return;
    }

    setExpandedId(recordId);
    fetchPrescriptions(recordId);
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

  if (trainerLoading || (trainer && loading)) return <Loading label="Loading this member…" />;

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

  const memberName = sessions[0]?.memberName ?? `Member #${memberId}`;
  const upcoming = sessions
    .filter(
      (session) =>
        ['SCHEDULED', 'CONFIRMED'].includes(session.status) && isFuture(session.endTime),
    )
    .sort((a, b) => new Date(a.startTime) - new Date(b.startTime));

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/trainer/members"
          className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-primary hover:text-primary-hover"
        >
          ← All members
        </Link>
        <div className="mt-3">
          <PageHeader
            eyebrow="Trainer workspace"
            title={memberName}
            description="Sessions you share with this member, and the training records you have written."
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <Card title="Sessions together">
          <p className="font-mono text-[28px] font-bold leading-8 text-text-high">
            {sessions.length}
          </p>
          <p className="mt-1 text-sm text-text-muted">on record with this member</p>
        </Card>
        <Card title="Upcoming">
          <p className="font-mono text-[28px] font-bold leading-8 text-text-high">
            {upcoming.length}
          </p>
          <p className="mt-1 text-sm text-text-muted">scheduled or confirmed</p>
        </Card>
        <Card title="Training records">
          <p className="font-mono text-[28px] font-bold leading-8 text-text-high">{records.length}</p>
          <p className="mt-1 text-sm text-text-muted">written after sessions</p>
        </Card>
      </div>

      <Card title="Shared sessions" description="Every session you have with this member.">
        {sessions.length === 0 ? (
          <p className="text-sm text-text-muted">No sessions recorded with this member yet.</p>
        ) : (
          <ul className="divide-y divide-line-subtle">
            {sessions
              .slice()
              .sort((a, b) => new Date(b.startTime) - new Date(a.startTime))
              .map((session) => (
                <li
                  key={session.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3"
                >
                  <div>
                    <p className="text-sm font-medium text-text-high">
                      {formatDateTime(session.startTime)}
                    </p>
                    <p className="font-mono text-xs text-text-muted">
                      {`${formatAmount(session.fee)} · ends ${formatDateTime(session.endTime)}`}
                    </p>
                  </div>
                  <SessionStatusBadge status={session.status} />
                </li>
              ))}
          </ul>
        )}
      </Card>

      <Card
        title="Training records"
        description="Open a record to review or extend the prescribed exercises."
        actions={
          <Link
            to="/trainer/workout-plans"
            className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-primary hover:text-primary-hover"
          >
            Workout plans
          </Link>
        }
      >
        {records.length === 0 ? (
          <EmptyState
            title="No training records yet"
            message="After you complete a session with this member, add a training record from the sessions page."
            action={
              <Link
                to="/trainer/sessions"
                className="rounded bg-primary px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.08em] text-on-primary transition-colors hover:bg-primary-hover"
              >
                Go to sessions
              </Link>
            }
          />
        ) : (
          <ul className="space-y-4">
            {records.map((record) => {
              const isExpanded = expandedId === record.id;
              return (
                <li
                  key={record.id}
                  className="rounded border border-line-default bg-surface-card-low"
                >
                  <button
                    type="button"
                    onClick={() => toggleRecord(record.id)}
                    aria-expanded={isExpanded}
                    className="flex w-full items-center justify-between gap-4 px-4 py-3 text-left transition-colors hover:bg-surface-card-mid"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-text-high">{record.summary}</p>
                      <p className="mt-0.5 font-mono text-xs text-text-muted">
                        {`Session #${record.sessionId} · ${formatDateTime(record.createdAt)}`}
                      </p>
                    </div>
                    {isExpanded ? (
                      <ChevronDown className="size-4 shrink-0 text-text-muted" aria-hidden="true" />
                    ) : (
                      <ChevronRight className="size-4 shrink-0 text-text-muted" aria-hidden="true" />
                    )}
                  </button>

                  {isExpanded && (
                    <div className="border-t border-line-default px-4 py-4">
                      {record.progressNotes && (
                        <p className="text-sm leading-6 text-text-muted">{record.progressNotes}</p>
                      )}

                      <div className="mt-3 flex items-center justify-between gap-3">
                        <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-text-muted">
                          Prescribed exercises
                        </h3>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => {
                            setPrescriptionsError('');
                            setPrescriptionRecord(record);
                          }}
                        >
                          Add exercises
                        </Button>
                      </div>

                      {prescriptionsLoading && (
                        <p className="mt-2 text-sm text-text-muted" role="status">
                          Loading exercises…
                        </p>
                      )}

                      {prescriptionsError && (
                        <div className="mt-2">
                          <FeedbackBanner variant="error">{prescriptionsError}</FeedbackBanner>
                        </div>
                      )}

                      {!prescriptionsLoading && !prescriptionsError && prescriptions.length === 0 && (
                        <p className="mt-2 text-sm text-text-muted">
                          No exercises prescribed for this record yet.
                        </p>
                      )}

                      {!prescriptionsLoading && prescriptions.length > 0 && (
                        <ul className="mt-2 divide-y divide-line-subtle">
                          {prescriptions.map((prescription) => (
                            <li
                              key={prescription.id}
                              className="flex flex-wrap items-baseline justify-between gap-3 py-3"
                            >
                              <div>
                                <p className="text-sm font-medium text-text-high">
                                  {prescription.exerciseName}
                                </p>
                                {prescription.notes && (
                                  <p className="mt-0.5 text-sm text-text-muted">
                                    {prescription.notes}
                                  </p>
                                )}
                              </div>
                              <p className="font-mono text-xs text-text-default">
                                {`${prescription.sets} × ${prescription.repetitions}`}
                              </p>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      <PrescriptionModal
        open={Boolean(prescriptionRecord)}
        recordId={prescriptionRecord?.id ?? null}
        onClose={() => setPrescriptionRecord(null)}
        onSaved={() => {
          setPrescriptionRecord(null);
          if (expandedId) fetchPrescriptions(expandedId);
        }}
      />
    </div>
  );
}

export default TrainerMemberDetails;
