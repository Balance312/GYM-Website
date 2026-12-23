import { useState } from 'react';
import Button from '../ui/Button';
import Modal from '../ui/Modal';
import FeedbackBanner from '../common/FeedbackBanner';
import ExerciseEditor from './ExerciseEditor';
import { ApiError } from '../../services/api';
import { createPrescriptions } from '../../services/prescriptionService';
import { toPrescriptionPayload, validateExercises } from '../../utils/exerciseValidators';

const INITIAL_EXERCISES = [
  { exerciseName: '', sets: '1', repetitions: '1', notes: '' },
];

function PrescriptionModal({ open, onClose, recordId, onSaved }) {
  const [exercises, setExercises] = useState(INITIAL_EXERCISES);
  const [exerciseErrors, setExerciseErrors] = useState([]);
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  function reset() {
    setExercises(INITIAL_EXERCISES);
    setExerciseErrors([]);
    setFormError('');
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

    const { errors, hasError } = validateExercises(exercises);
    setExerciseErrors(errors);
    if (hasError) return;

    setIsSubmitting(true);
    try {
      await createPrescriptions(recordId, toPrescriptionPayload(exercises));
      reset();
      onSaved();
    } catch (requestError) {
      setFormError(
        requestError instanceof ApiError
          ? requestError.message
          : 'The exercises could not be saved. Try again.',
      );
      setIsSubmitting(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Add exercises"
      description="Exercises are appended to this training record and become part of the member's workout plan."
      footer={
        <>
          <Button variant="secondary" onClick={handleClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button form="prescription-form" type="submit" isLoading={isSubmitting}>
            {isSubmitting ? 'Saving…' : 'Save exercises'}
          </Button>
        </>
      }
    >
      <form id="prescription-form" onSubmit={handleSubmit} noValidate className="space-y-5">
        {formError && <FeedbackBanner variant="error">{formError}</FeedbackBanner>}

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

export default PrescriptionModal;
