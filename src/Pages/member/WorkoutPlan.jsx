import { useEffect, useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import PageHeader from '../../Components/common/PageHeader';
import Loading from '../../Components/common/Loading';
import FeedbackBanner from '../../Components/common/FeedbackBanner';
import EmptyState from '../../Components/common/EmptyState';
import Button from '../../Components/ui/Button';
import { getMyProfile } from '../../services/memberService';
import {
  listMemberTrainingRecords,
} from '../../services/trainingRecordService';
import { listRecordPrescriptions } from '../../services/prescriptionService';
import { ApiError } from '../../services/api';
import { formatDateTime } from '../../utils/helpers';

function MemberWorkoutPlan() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedId, setExpandedId] = useState(null);

  const [prescriptions, setPrescriptions] = useState([]);
  const [prescriptionsLoading, setPrescriptionsLoading] = useState(false);
  const [prescriptionsError, setPrescriptionsError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    getMyProfile()
      .then((member) => listMemberTrainingRecords(member.id))
      .then((data) => {
        if (!active) return;
        setRecords(data);
        setLoading(false);
      })
      .catch((requestError) => {
        if (!active) return;
        setError(
          requestError instanceof ApiError
            ? requestError.message
            : 'Your training records could not be loaded.',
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

  function toggleRecord(recordId) {
    if (expandedId === recordId) {
      setExpandedId(null);
      setPrescriptions([]);
      setPrescriptionsError('');
      return;
    }

    setExpandedId(recordId);
    setPrescriptions([]);
    setPrescriptionsError('');
    setPrescriptionsLoading(true);

    listRecordPrescriptions(recordId)
      .then((data) => {
        setPrescriptions(data);
        setPrescriptionsLoading(false);
      })
      .catch((requestError) => {
        setPrescriptionsError(
          requestError instanceof ApiError
            ? requestError.message
            : 'The workout plan could not be loaded.',
        );
        setPrescriptionsLoading(false);
      });
  }

  if (loading) return <Loading label="Loading your training records…" />;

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
    <div className="space-y-6">
      <PageHeader
        eyebrow="Member portal"
        title="Workout plan"
        description="Training records written by your trainers after completed sessions, with the exercises prescribed for you."
      />

      {records.length === 0 ? (
        <EmptyState
          title="No training records yet"
          message="After your trainer completes a session, the training record and your workout prescription will appear here."
        />
      ) : (
        <ul className="space-y-4">
          {records.map((record) => {
            const isExpanded = expandedId === record.id;
            return (
              <li
                key={record.id}
                className="rounded border border-line-default bg-surface-card-mid"
              >
                <button
                  type="button"
                  onClick={() => toggleRecord(record.id)}
                  aria-expanded={isExpanded}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-surface-card-high"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-text-high">
                      {record.summary}
                    </p>
                    <p className="mt-1 font-mono text-xs text-text-muted">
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
                  <div className="border-t border-line-default px-5 py-4">
                    {record.progressNotes && (
                      <p className="text-sm leading-6 text-text-muted">{record.progressNotes}</p>
                    )}

                    <h3 className="mt-4 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-text-muted">
                      Prescribed exercises
                    </h3>

                    {prescriptionsLoading && <Loading label="Loading exercises…" />}

                    {prescriptionsError && (
                      <div className="mt-2">
                        <FeedbackBanner variant="error">{prescriptionsError}</FeedbackBanner>
                      </div>
                    )}

                    {!prescriptionsLoading && !prescriptionsError && prescriptions.length === 0 && (
                      <p className="mt-2 text-sm text-text-muted">
                        No exercises were prescribed for this session.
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
    </div>
  );
}

export default MemberWorkoutPlan;
