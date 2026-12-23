import { useState } from 'react';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Modal from '../ui/Modal';
import FeedbackBanner from '../common/FeedbackBanner';
import ExerciseEditor from './ExerciseEditor';
import { ApiError } from '../../services/api';
import { createTrainingRecord } from '../../services/trainingRecordService';
import { createPrescriptions } from '../../services/prescriptionService';
import {
  toPrescriptionPayload,
  validateExercises,
  validateProgressNotes,
  validateSummary,
} from '../../utils/exerciseValidators';

const INITIAL_EXERCISES = [
  { exerciseName: '', sets: '1', repetitions: '1', notes: '' },
];

function TrainingRecordModal({ open, onClose, sessionId, onSaved }) {
  const [summary, setSummary] = useState('');
  const [progressNotes, setProgressNotes] = useState('');
  const [exercises, setExercises] = useState(INITIAL_EXERCISES);
  const [exerciseErrors, setExerciseErrors] = useState([]);
  const [formError, setFormError] = useState('');
  const [summaryError, setSummaryError] = useState('');
  const [notesError, setNotesError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  function reset() {
    setSummary('');
    setProgressNotes('');
    setExercises(INITIAL_EXERCISES);
    setExerciseErrors([]);
    setFormError('');
    setSummaryError('');
    setNotesError('');
    setIsSubmitting(false);
  }

  function handleClose() {
    if (isSubmitting) return;
    reset();
    onClose();
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError('');

    const nextSummaryError = validateSummary(summary);
    const nextNotesError = validateProgressNotes(progressNotes);
    const { errors, hasError } = validateExercises(exercises);

    setSummaryError(nextSummaryError);
    setNotesError(nextNotesError);
    setExerciseErrors(errors);

    if (nextSummaryError || nextNotesError || hasError) return;

    setIsSubmitting(true);
    try {
      const record = await createTrainingRecord(sessionId, {
        summary: summary.trim(),
        progressNotes: progressNotes.trim() || null,
      });

      if (exercises.length > 0) {
        await createPrescriptions(record.id, toPrescriptionPayload(exercises));
      }

      reset();
      onSaved(record);
    } catch (requestError) {
      setFormError(
        requestError instanceof ApiError
          ? requestError.message
          : 'The training record could not be saved. Try again.',
      );
      setIsSubmitting(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Add training record"
      description="Records can only be added to completed sessions, and only once per session."
      footer={
        <>
          <Button variant="secondary" onClick={handleClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button form="training-record-form" type="submit" isLoading={isSubmitting}>
            {isSubmitting ? 'Saving…' : 'Save record'}
          </Button>
        </>
      }
    >
      <form id="training-record-form" onSubmit={handleSubmit} noValidate className="space-y-5">
        {formError && <FeedbackBanner variant="error">{formError}</FeedbackBanner>}

        <Input
          label="Session summary"
          value={summary}
          onChange={(event) => {
            setSummary(event.target.value);
            setSummaryError('');
          }}
          error={summaryError}
          disabled={isSubmitting}
          hint="What happened in this session, in the member's terms."
          required
        />

        <div>
          <label
            htmlFor="training-record-notes"
            className="mb-1.5 block text-sm font-medium text-text-default"
          >
            Progress notes
          </label>
          <textarea
            id="training-record-notes"
            rows="3"
            value={progressNotes}
            onChange={(event) => {
              setProgressNotes(event.target.value);
              setNotesError('');
            }}
            aria-invalid={notesError ? true : undefined}
            aria-describedby={notesError ? 'training-record-notes-error' : undefined}
            disabled={isSubmitting}
            className={[
              'block w-full rounded border bg-surface-card-low px-3 py-2 text-sm text-text-high transition-colors duration-150',
              'focus:outline-none disabled:cursor-not-allowed disabled:opacity-50',
              notesError
                ? 'border-danger hover:border-danger focus:border-danger'
                : 'border-line-default hover:border-line-strong focus:border-line-strong',
            ].join(' ')}
          />
          {notesError && (
            <p id="training-record-notes-error" className="mt-1.5 text-[13px] leading-4 text-danger">
              {notesError}
            </p>
          )}
        </div>

        <ExerciseEditor
          exercises={exercises}
          onChange={setExercises}
          errors={exerciseErrors}
          disabled={isSubmitting}
        />
      </form>
    </Modal>
  );
}

export default TrainingRecordModal;
