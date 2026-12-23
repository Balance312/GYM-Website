import { Plus, Trash2 } from 'lucide-react';
import Button from '../ui/Button';
import Input from '../ui/Input';

const EMPTY_EXERCISE = { exerciseName: '', sets: '1', repetitions: '1', notes: '' };

function ExerciseEditor({ exercises, onChange, errors = [], disabled = false }) {
  function update(index, patch) {
    onChange(exercises.map((exercise, i) => (i === index ? { ...exercise, ...patch } : exercise)));
  }

  function addExercise() {
    onChange([...exercises, { ...EMPTY_EXERCISE }]);
  }

  function removeExercise(index) {
    onChange(exercises.filter((_, i) => i !== index));
  }

  return (
    <fieldset>
      <legend className="mb-2 block text-sm font-medium text-text-default">
        Prescribed exercises
      </legend>

      {exercises.length === 0 && (
        <p className="rounded border border-line-default bg-surface-card-low px-3 py-3 text-sm text-text-muted">
          No exercises added yet.
        </p>
      )}

      <div className="space-y-4">
        {exercises.map((exercise, index) => (
          <div
            key={index}
            className="rounded border border-line-default bg-surface-card-low p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-text-muted">
                {`Exercise ${index + 1}`}
              </p>
              <button
                type="button"
                onClick={() => removeExercise(index)}
                disabled={disabled}
                className="rounded p-1.5 text-text-muted transition-colors hover:bg-surface-bright hover:text-danger disabled:cursor-not-allowed disabled:opacity-50"
                aria-label={`Remove exercise ${index + 1}`}
              >
                <Trash2 className="size-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-[minmax(0,1fr)_100px_100px]">
              <Input
                label="Exercise name"
                value={exercise.exerciseName}
                onChange={(event) => update(index, { exerciseName: event.target.value })}
                error={errors[index]?.exerciseName}
                disabled={disabled}
                required
              />
              <Input
                label="Sets"
                type="number"
                min="1"
                inputMode="numeric"
                value={exercise.sets}
                onChange={(event) => update(index, { sets: event.target.value })}
                error={errors[index]?.sets}
                disabled={disabled}
                required
              />
              <Input
                label="Repetitions"
                type="number"
                min="1"
                inputMode="numeric"
                value={exercise.repetitions}
                onChange={(event) => update(index, { repetitions: event.target.value })}
                error={errors[index]?.repetitions}
                disabled={disabled}
                required
              />
            </div>

            <div className="mt-4">
              <Input
                label="Notes"
                value={exercise.notes}
                onChange={(event) => update(index, { notes: event.target.value })}
                error={errors[index]?.notes}
                disabled={disabled}
                hint="Optional guidance for the member."
              />
            </div>
          </div>
        ))}
      </div>

      <Button variant="secondary" size="sm" className="mt-4" onClick={addExercise} disabled={disabled}>
        <Plus className="size-4" aria-hidden="true" />
        Add exercise
      </Button>
    </fieldset>
  );
}

export default ExerciseEditor;
