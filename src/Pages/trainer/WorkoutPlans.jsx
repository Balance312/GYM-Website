import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ChevronRight } from 'lucide-react';
import PageHeader from '../../Components/common/PageHeader';
import Card from '../../Components/ui/Card';
import Select from '../../Components/ui/Select';
import Loading from '../../Components/common/Loading';
import FeedbackBanner from '../../Components/common/FeedbackBanner';
import EmptyState from '../../Components/common/EmptyState';
import Button from '../../Components/ui/Button';
import PrescriptionModal from '../../Components/trainer/PrescriptionModal';
import useTrainerProfile from '../../hooks/useTrainerProfile';
import { listTrainerSessions } from '../../services/sessionService';
import { listMemberTrainingRecords } from '../../services/trainingRecordService';
import { listRecordPrescriptions } from '../../services/prescriptionService';
import { ApiError } from '../../services/api';
import { formatDateTime } from '../../utils/helpers';

const ALL_MEMBERS = 'all';

function TrainerWorkoutPlans() {
  const { trainer, loading: trainerLoading, error: trainerError, retry: retryTrainer } =
    useTrainerProfile();

  const [sessions, setSessions] = useState([]);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [selectedMember, setSelectedMember] = useState(ALL_MEMBERS);

  const [expandedId, setExpandedId] = useState(null);
  const [prescriptions, setPrescriptions] = useState([]);
  const [prescriptionsLoading, setPrescriptionsLoading] = useState(false);
  const [prescriptionsError, setPrescriptionsError] = useState('');
  const [prescriptionRecord, setPrescriptionRecord] = useState(null);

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
            : 'Your workout plans could not be loaded.',
        );
        setLoading(false);
      },
    );

    return () => {
      active = false;
    };
  }, [trainer?.id, reloadKey]);

  const members = useMemo(() => {
    const byMember = new Map();
    sessions.forEach((session) => {
      if (!byMember.has(session.memberId)) {
        byMember.set(session.memberId, session.memberName);
      }
    });
    return [...byMember.entries()]
      .map(([id, name]) => ({ id, name }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [sessions]);

  useEffect(() => {
    if (!trainer?.id || members.length === 0 || loading) return undefined;
    let active = true;

    const targets =
      selectedMember === ALL_MEMBERS
        ? members.map((member) => member.id)
        : [Number(selectedMember)];

    Promise.all(targets.map((id) => listMemberTrainingRecords(id)))
      .then((results) => {
        if (!active) return;
        const merged = results.flat().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        setRecords(merged);
      })
      .catch((requestError) => {
        if (!active) return;
        setError(
          requestError instanceof ApiError
            ? requestError.message
            : 'The workout plans could not be loaded.',
        );
      });

    return () => {
      active = false;
    };
  }, [trainer?.id, members, selectedMember, loading, reloadKey]);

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

  if (trainerLoading || (trainer && loading)) return <Loading label="Loading workout plans…" />;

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

  const memberNameById = new Map(members.map((member) => [member.id, member.name]));

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Trainer workspace"
        title="Workout plans"
        description="Training records you have written for your members, and the exercises attached to each one."
      />

      <div className="flex flex-wrap items-end gap-4">
        <div className="w-full max-w-xs">
          <Select
            label="Member"
            value={selectedMember}
            onChange={(event) => {
              setSelectedMember(event.target.value);
              setExpandedId(null);
              setPrescriptions([]);
            }}
          >
            <option value={ALL_MEMBERS}>All members</option>
            {members.map((member) => (
              <option key={member.id} value={member.id}>
                {member.name}
              </option>
            ))}
          </Select>
        </div>
        <p className="pb-3 font-mono text-xs text-text-muted">
          {`${records.length} training ${records.length === 1 ? 'record' : 'records'}`}
        </p>
      </div>

      {records.length === 0 ? (
        <EmptyState
          title="No training records yet"
          message="Complete a session, then add a training record from the sessions page. Prescribed exercises will appear here."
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
              <li key={record.id} className="rounded border border-line-default bg-surface-card-mid">
                <button
                  type="button"
                  onClick={() => toggleRecord(record.id)}
                  aria-expanded={isExpanded}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-surface-card-high"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-text-high">{record.summary}</p>
                    <p className="mt-1 font-mono text-xs text-text-muted">
                      {`${memberNameById.get(record.memberId) ?? `Member #${record.memberId}`} · Session #${record.sessionId} · ${formatDateTime(record.createdAt)}`}
                    </p>
                  </div>
                  {isExpanded ? (
                    <ChevronDown className="size-4 shrink-0 text-text-muted" aria-hidden="true" />
                  ) : (
                    <ChevronRight className="size-4 shrink-0 text-text-muted" aria-hidden="true" />
                  )}
                </button>

                {isExpanded && (
                  <div className="border-t border-line-default px-5 py-4">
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
                                <p className="mt-0.5 text-sm text-text-muted">{prescription.notes}</p>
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

      <Card title="How plans reach members">
        <p className="text-sm leading-6 text-text-muted">
          Every exercise you attach here is immediately visible to the member under their workout
          plan, together with the session it came from. Records are written once per completed
          session; exercises can be added any time afterwards.
        </p>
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

export default TrainerWorkoutPlans;
