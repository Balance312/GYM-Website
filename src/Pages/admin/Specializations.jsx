import { useEffect, useState } from 'react';
import { Plus, Trash2, Users } from 'lucide-react';
import PageHeader from '../../Components/common/PageHeader';
import DataTable from '../../Components/common/DataTable';
import Button from '../../Components/ui/Button';
import Input from '../../Components/ui/Input';
import Modal from '../../Components/ui/Modal';
import FeedbackBanner from '../../Components/common/FeedbackBanner';
import ConfirmDialog from '../../Components/common/ConfirmDialog';
import StatusBadge from '../../Components/common/StatusBadge';
import {
  createSpecialization,
  deleteSpecialization,
  listSpecializationTrainers,
  listSpecializations,
} from '../../services/specializationService';
import { ApiError } from '../../services/api';
import { formatAmount } from '../../utils/helpers';

function AdminSpecializations() {
  const [specializations, setSpecializations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [specializationToDelete, setSpecializationToDelete] = useState(null);
  const [deleteError, setDeleteError] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  const [trainersFor, setTrainersFor] = useState(null);
  const [trainers, setTrainers] = useState([]);
  const [trainersLoading, setTrainersLoading] = useState(false);
  const [trainersError, setTrainersError] = useState('');

  useEffect(() => {
    let active = true;

    listSpecializations().then(
      (data) => {
        if (!active) return;
        setSpecializations(data);
        setLoading(false);
      },
      (requestError) => {
        if (!active) return;
        setError(
          requestError instanceof ApiError
            ? requestError.message
            : 'Specializations could not be loaded.',
        );
        setLoading(false);
      },
    );

    return () => {
      active = false;
    };
  }, [reloadKey]);

  function retry() {
    setLoading(true);
    setError('');
    setReloadKey((key) => key + 1);
  }

  function openCreate() {
    setName('');
    setDescription('');
    setFieldErrors({});
    setFormError('');
    setIsCreateOpen(true);
  }

  async function handleCreate(event) {
    event.preventDefault();
    setFormError('');

    const errors = {};
    if (!name.trim()) errors.name = 'Enter a specialization name.';
    if (!description.trim()) errors.description = 'Enter a description.';
    else if (description.trim().length > 150) {
      errors.description = 'Description must not exceed 150 characters.';
    }
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setIsSubmitting(true);
    try {
      await createSpecialization({
        name: name.trim(),
        description: description.trim() || null,
      });
      setIsCreateOpen(false);
      retry();
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.fieldErrors) {
        setFieldErrors((previous) => ({ ...previous, ...requestError.fieldErrors }));
      } else {
        setFormError(
          requestError instanceof ApiError
            ? requestError.message
            : 'The specialization could not be created. Try again.',
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDelete() {
    setIsDeleting(true);
    setDeleteError('');
    try {
      await deleteSpecialization(specializationToDelete.id);
      setSpecializationToDelete(null);
      retry();
    } catch (requestError) {
      setDeleteError(
        requestError instanceof ApiError
          ? requestError.message
          : 'The specialization could not be deleted. Try again.',
      );
    } finally {
      setIsDeleting(false);
    }
  }

  function openTrainers(specialization) {
    setTrainersFor(specialization);
    setTrainers([]);
    setTrainersError('');
    setTrainersLoading(true);

    listSpecializationTrainers(specialization.id).then(
      (data) => {
        setTrainers(data);
        setTrainersLoading(false);
      },
      (requestError) => {
        setTrainersError(
          requestError instanceof ApiError
            ? requestError.message
            : 'The trainers could not be loaded.',
        );
        setTrainersLoading(false);
      },
    );
  }

  const columns = [
    { key: 'name', label: 'Specialization', className: 'font-medium text-text-high' },
    {
      key: 'description',
      label: 'Description',
      className: 'text-text-muted',
      render: (specialization) => specialization.description || '—',
    },
    {
      key: 'actions',
      label: 'Actions',
      className: 'whitespace-nowrap',
      render: (specialization) => (
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" onClick={() => openTrainers(specialization)}>
            <Users className="size-4" aria-hidden="true" />
            Trainers
          </Button>
          <Button
            variant="secondary"
            size="sm"
            className="border-danger/50 text-danger hover:border-danger hover:text-danger"
            onClick={() => {
              setDeleteError('');
              setSpecializationToDelete(specialization);
            }}
          >
            <Trash2 className="size-4" aria-hidden="true" />
            Delete
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Staff console"
        title="Specializations"
        description="Specializations categorize trainers and let members filter by discipline."
        actions={
          <Button onClick={openCreate}>
            <Plus className="size-4" aria-hidden="true" />
            New specialization
          </Button>
        }
      />

      <DataTable
        columns={columns}
        rows={specializations}
        rowKey={(specialization) => specialization.id}
        caption="Trainer specializations"
        loading={loading}
        error={error}
        onRetry={retry}
        emptyTitle="No specializations yet"
        emptyMessage="Create the first specialization to categorize your trainers."
        emptyAction={
          <Button size="sm" onClick={openCreate}>
            New specialization
          </Button>
        }
        itemLabel="specializations"
      />

      <Modal
        open={isCreateOpen}
        onClose={() => !isSubmitting && setIsCreateOpen(false)}
        title="Create a specialization"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setIsCreateOpen(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button form="specialization-form" type="submit" isLoading={isSubmitting}>
              {isSubmitting ? 'Creating…' : 'Create specialization'}
            </Button>
          </>
        }
      >
        <form id="specialization-form" onSubmit={handleCreate} noValidate className="space-y-4">
          {formError && <FeedbackBanner variant="error">{formError}</FeedbackBanner>}

          <Input
            label="Name"
            name="name"
            placeholder="e.g. Strength training"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              setFieldErrors({});
              setFormError('');
            }}
            error={fieldErrors.name}
            disabled={isSubmitting}
            required
          />

          <div>
            <label
              htmlFor="specialization-description"
              className="mb-1.5 block text-sm font-medium text-text-default"
            >
              Description
            </label>
            <textarea
              id="specialization-description"
              rows="3"
              value={description}
              onChange={(event) => {
                setDescription(event.target.value);
                setFieldErrors((previous) =>
                  previous.description ? { ...previous, description: undefined } : previous,
                );
                setFormError('');
              }}
              aria-invalid={fieldErrors.description ? true : undefined}
              aria-describedby={fieldErrors.description ? 'specialization-description-error' : undefined}
              disabled={isSubmitting}
              className={[
                'block w-full rounded border bg-surface-card-low px-3 py-2 text-sm text-text-high transition-colors duration-150',
                'focus:outline-none disabled:cursor-not-allowed disabled:opacity-50',
                fieldErrors.description
                  ? 'border-danger hover:border-danger focus:border-danger'
                  : 'border-line-default hover:border-line-strong focus:border-line-strong',
              ].join(' ')}
            />
            {fieldErrors.description && (
              <p
                id="specialization-description-error"
                className="mt-1.5 text-[13px] leading-4 text-danger"
              >
                {fieldErrors.description}
              </p>
            )}
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(trainersFor)}
        onClose={() => setTrainersFor(null)}
        title={`Trainers in ${trainersFor?.name ?? ''}`}
        description="Trainers currently assigned to this specialization."
        footer={
          <Button variant="secondary" onClick={() => setTrainersFor(null)}>
            Close
          </Button>
        }
      >
        {trainersLoading && (
          <p className="text-sm text-text-muted" role="status">
            Loading trainers…
          </p>
        )}

        {trainersError && <FeedbackBanner variant="error">{trainersError}</FeedbackBanner>}

        {!trainersLoading && !trainersError && trainers.length === 0 && (
          <p className="text-sm text-text-muted">No trainers hold this specialization yet.</p>
        )}

        {!trainersLoading && trainers.length > 0 && (
          <ul className="divide-y divide-line-subtle">
            {trainers.map((trainer) => (
              <li key={trainer.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <p className="text-sm font-medium text-text-high">
                    {`${trainer.firstName} ${trainer.lastName}`}
                  </p>
                  <p className="font-mono text-xs text-text-muted">
                    {`${formatAmount(trainer.sessionFee)} per session · ${trainer.experienceYears} years`}
                  </p>
                </div>
                <StatusBadge
                  label={trainer.active ? 'Active' : 'Deactivated'}
                  tone={trainer.active ? 'success' : 'neutral'}
                />
              </li>
            ))}
          </ul>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(specializationToDelete)}
        title="Delete this specialization?"
        message={
          specializationToDelete
            ? `${specializationToDelete.name} will be removed. Trainers assigned to it must be reassigned first.`
            : ''
        }
        confirmLabel="Delete specialization"
        destructive
        isSubmitting={isDeleting}
        error={deleteError}
        onConfirm={handleDelete}
        onClose={() => setSpecializationToDelete(null)}
      />
    </div>
  );
}

export default AdminSpecializations;
