const EXERCISE_NAME_MAX = 100;
const NOTES_MAX = 500;
const SUMMARY_MAX = 1000;
const PROGRESS_NOTES_MAX = 2000;

export function validateSummary(summary) {
  if (!summary.trim()) return 'Enter a summary for this session.';
  if (summary.trim().length > SUMMARY_MAX) {
    return `Summary must not exceed ${SUMMARY_MAX} characters.`;
  }
  return '';
}

export function validateProgressNotes(notes) {
  if (notes.length > PROGRESS_NOTES_MAX) {
    return `Progress notes must not exceed ${PROGRESS_NOTES_MAX} characters.`;
  }
  return '';
}

export function validateExercises(exercises) {
  const errors = [];
  let hasError = false;

  exercises.forEach((exercise) => {
    const row = {};
    const name = exercise.exerciseName.trim();
    const sets = Number(exercise.sets);
    const repetitions = Number(exercise.repetitions);

    if (!name) {
      row.exerciseName = 'Enter the exercise name.';
      hasError = true;
    } else if (name.length > EXERCISE_NAME_MAX) {
      row.exerciseName = `Name must not exceed ${EXERCISE_NAME_MAX} characters.`;
      hasError = true;
    }

    if (!Number.isInteger(sets) || sets < 1) {
      row.sets = 'Sets must be at least 1.';
      hasError = true;
    }

    if (!Number.isInteger(repetitions) || repetitions < 1) {
      row.repetitions = 'Repetitions must be at least 1.';
      hasError = true;
    }

    if (exercise.notes.length > NOTES_MAX) {
      row.notes = `Notes must not exceed ${NOTES_MAX} characters.`;
      hasError = true;
    }

    errors.push(row);
  });

  return { errors, hasError };
}

export function toPrescriptionPayload(exercises) {
  return exercises.map((exercise) => ({
    exerciseName: exercise.exerciseName.trim(),
    sets: Number(exercise.sets),
    repetitions: Number(exercise.repetitions),
    notes: exercise.notes.trim() || null,
  }));
}
