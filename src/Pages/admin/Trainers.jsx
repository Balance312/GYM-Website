import { useEffect, useState } from 'react';
import { CalendarClock, Pencil, Plus, UserX } from 'lucide-react';
import PageHeader from '../../Components/common/PageHeader';
import DataTable from '../../Components/common/DataTable';
import Button from '../../Components/ui/Button';
import Input from '../../Components/ui/Input';
import Select from '../../Components/ui/Select';
import Modal from '../../Components/ui/Modal';
import FeedbackBanner from '../../Components/common/FeedbackBanner';
import ConfirmDialog from '../../Components/common/ConfirmDialog';
import StatusBadge from '../../Components/common/StatusBadge';
import TrainerFormModal from '../../Components/admin/TrainerFormModal';
import TrainerAvailabilityModal from '../../Components/admin/TrainerAvailabilityModal';
import {
  assignSpecialization,
  deactivateTrainer,
  listTrainers,
  reactivateTrainer,
} from '../../services/trainerService';
import { listSpecializations } from '../../services/specializationService';
import { ApiError } from '../../services/api';
import { formatAmount } from '../../utils/helpers';
import { TRAINER_SORT_OPTIONS } from '../../utils/constants';

const EMPTY_FILTERS = { name: '', specialization: '' };
const PAGE_SIZE = 10;

function AdminTrainers() {
  const [page, setPage] = useState(0);
  const [sort, setSort] = useState('name,asc');
  const [result, setResult] = useState({ content: [], totalElements: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [appliedFilters, setAppliedFilters] = useState(EMPTY_FILTERS);
  const [draftName, setDraftName] = useState('');
  const [draftSpecialization, setDraftSpecialization] = useState('');

  const [specializations, setSpecializations] = useState([]);

  const [formModal, setFormModal] = useState({ open: false, trainer: null });
  const [availabilityTrainer, setAvailabilityTrainer] = useState(null);

  const [trainerToToggle, setTrainerToToggle] = useState(null);
  const [toggleError, setToggleError] = useState('');
  const [isToggling, setIsToggling] = useState(false);

  const [specializeTrainer, setSpecializeTrainer] = useState(null);
  const [specializationId, setSpecializationId] = useState('');
  const [specializeError, setSpecializeError] = useState('');
  const [isSpecializing, setIsSpecializing] = useState(false);

  useEffect(() => {
    let active = true;

    listTrainers({
      name: appliedFilters.name,
      specialization: appliedFilters.specialization,
      page,
      size: PAGE_SIZE,
      sort,
    }).then(
      (data) => {
        if (!active) return;
        setResult(data);
        setLoading(false);
      },
      (requestError) => {
        if (!active) return;
        setError(
          requestError instanceof ApiError
            ? requestError.message
            : 'Trainers could not be loaded.',
        );
        setLoading(false);
      },
    );

    return () => {
      active = false;
    };
  }, [page, sort, appliedFilters, reloadKey]);

  useEffect(() => {
    let active = true;

    listSpecializations().then(
      (data) => {
        if (active) setSpecializations(data);
      },
      () => {
        if (active) setSpecializations([]);
      },
    );

    return () => {
      active = false;
    };
  }, []);

  function retry() {
    setLoading(true);
    setError('');
    setReloadKey((key) => key + 1);
  }

  function applyFilters() {
    setLoading(true);
    setError('');
    setPage(0);
    setAppliedFilters({ name: draftName.trim(), specialization: draftSpecialization });
  }

  function clearFilters() {
    setDraftName('');
    setDraftSpecialization('');
    setLoading(true);
    setError('');
    setPage(0);
    setAppliedFilters(EMPTY_FILTERS);
  }

  async function handleSaved() {
    setFormModal({ open: false, trainer: null });
    retry();
  }

  async function handleToggle() {
    setIsToggling(true);
    setToggleError('');
    try {
      if (trainerToToggle.active) {
        await deactivateTrainer(trainerToToggle.id);
      } else {
        await reactivateTrainer(trainerToToggle.id);
      }
      setTrainerToToggle(null);
      retry();
    } catch (requestError) {
      setToggleError(
        requestError instanceof ApiError
          ? requestError.message
          : 'The account status could not be changed. Try again.',
      );
    } finally {
      setIsToggling(false);
    }
  }

  function openSpecialize(trainer) {
    setSpecializeTrainer(trainer);
    setSpecializationId(trainer.specializationId ? String(trainer.specializationId) : '');
    setSpecializeError('');
  }

  async function handleSpecialize(event) {
    event.preventDefault();
    setSpecializeError('');

    if (!specializationId) {
      setSpecializeError('Choose a specialization.');
      return;
    }

    setIsSpecializing(true);
    try {
      await assignSpecialization(specializeTrainer.id, Number(specializationId));
      setSpecializeTrainer(null);
      retry();
    } catch (requestError) {
      setSpecializeError(
        requestError instanceof ApiError
          ? requestError.message
          : 'The specialization could not be assigned. Try again.',
      );
    } finally {
      setIsSpecializing(false);
    }
  }

  const columns = [
    {
      key: 'name',
      label: 'Trainer',
      render: (trainer) => (
        <div>
          <p className="font-medium text-text-high">{`${trainer.firstName} ${trainer.lastName}`}</p>
          <p className="font-mono text-xs text-text-muted">
            {trainer.specializationName ?? 'No specialization'}
          </p>
        </div>
      ),
    },
    { key: 'email', label: 'Email', className: 'font-mono text-text-default' },
    { key: 'phoneNumber', label: 'Phone', className: 'font-mono text-text-default' },
    {
      key: 'sessionFee',
      label: 'Fee',
      className: 'font-mono',
      render: (trainer) => formatAmount(trainer.sessionFee),
    },
    {
      key: 'experienceYears',
      label: 'Experience',
      className: 'font-mono',
      render: (trainer) => `${trainer.experienceYears} yrs`,
    },
    {
      key: 'active',
      label: 'Status',
      render: (trainer) => (
        <StatusBadge
          label={trainer.active ? 'Active' : 'Deactivated'}
          tone={trainer.active ? 'success' : 'neutral'}
        />
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      className: 'whitespace-nowrap',
      render: (trainer) => {
        const displayName = `${trainer.firstName} ${trainer.lastName}`;
        return (
          <div className="flex flex-wrap gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setFormModal({ open: true, trainer })}
            >
              <Pencil className="size-4" aria-hidden="true" />
              Edit
            </Button>
            <Button variant="secondary" size="sm" onClick={() => openSpecialize(trainer)}>
              Specialization
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setToggleError('');
                setTrainerToToggle(trainer);
              }}
              className={
                trainer.active ? 'border-danger/50 text-danger hover:border-danger hover:text-danger' : ''
              }
            >
              {trainer.active ? (
                <>
                  <UserX className="size-4" aria-hidden="true" />
                  Deactivate
                </>
              ) : (
                'Reactivate'
              )}
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setAvailabilityTrainer(trainer)}
              aria-label={`Working hours for ${displayName}`}
            >
              <CalendarClock className="size-4" aria-hidden="true" />
              Hours
            </Button>
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Staff console"
        title="Trainers"
        description="Trainer accounts, pricing, specializations, and the working hours that open booking slots."
        actions={
          <Button onClick={() => setFormModal({ open: true, trainer: null })}>
            <Plus className="size-4" aria-hidden="true" />
            Add trainer
          </Button>
        }
      />

      <div className="flex flex-wrap items-end gap-4 rounded border border-line-default bg-surface-card-low p-4">
        <div className="w-full max-w-xs">
          <Input
            label="Search by name"
            type="search"
            placeholder="e.g. Omar"
            value={draftName}
            onChange={(event) => setDraftName(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') applyFilters();
            }}
          />
        </div>

        <div className="w-64">
          <Select
            label="Specialization"
            value={draftSpecialization}
            onChange={(event) => setDraftSpecialization(event.target.value)}
          >
            <option value="">All specializations</option>
            {specializations.map((specialization) => (
              <option key={specialization.id} value={specialization.id}>
                {specialization.name}
              </option>
            ))}
          </Select>
        </div>

        <div className="w-64">
          <Select
            label="Sort by"
            value={sort}
            onChange={(event) => {
              setPage(0);
              setSort(event.target.value);
            }}
          >
            {TRAINER_SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </div>

        <div className="flex gap-2">
          <Button variant="secondary" onClick={applyFilters}>
            Apply
          </Button>
          <Button variant="ghost" onClick={clearFilters}>
            Clear
          </Button>
        </div>
      </div>

      <DataTable
        columns={columns}
        rows={result.content}
        rowKey={(trainer) => trainer.id}
        caption="Trainers"
        loading={loading}
        error={error}
        onRetry={retry}
        emptyTitle={
          appliedFilters.name || appliedFilters.specialization
            ? 'No trainers match your filters'
            : 'No trainers yet'
        }
        emptyMessage={
          appliedFilters.name || appliedFilters.specialization
            ? 'Adjust the filters and try again.'
            : 'Add the first trainer to open booking slots.'
        }
        emptyAction={
          appliedFilters.name || appliedFilters.specialization ? (
            <Button variant="secondary" size="sm" onClick={clearFilters}>
              Clear filters
            </Button>
          ) : (
            <Button size="sm" onClick={() => setFormModal({ open: true, trainer: null })}>
              Add trainer
            </Button>
          )
        }
        pagination={{
          page,
          size: PAGE_SIZE,
          totalPages: result.totalPages,
          totalElements: result.totalElements,
          onPage: (nextPage) => {
            setLoading(true);
            setError('');
            setPage(nextPage);
          },
        }}
        itemLabel="trainers"
      />

      <TrainerFormModal
        open={formModal.open}
        trainer={formModal.trainer}
        onClose={() => setFormModal({ open: false, trainer: null })}
        onSaved={handleSaved}
      />

      <TrainerAvailabilityModal
        open={Boolean(availabilityTrainer)}
        trainer={availabilityTrainer}
        onClose={() => setAvailabilityTrainer(null)}
      />

      <Modal
        open={Boolean(specializeTrainer)}
        onClose={() => !isSpecializing && setSpecializeTrainer(null)}
        title={`Specialization · ${specializeTrainer ? `${specializeTrainer.firstName} ${specializeTrainer.lastName}` : ''}`}
        description="A trainer holds one specialization at a time. Assigning a new one replaces the current one."
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setSpecializeTrainer(null)}
              disabled={isSpecializing}
            >
              Cancel
            </Button>
            <Button form="assign-specialization-form" type="submit" isLoading={isSpecializing}>
              {isSpecializing ? 'Assigning…' : 'Assign'}
            </Button>
          </>
        }
      >
        <form
          id="assign-specialization-form"
          onSubmit={handleSpecialize}
          noValidate
          className="space-y-4"
        >
          {specializeError && <FeedbackBanner variant="error">{specializeError}</FeedbackBanner>}

          <Select
            label="Specialization"
            value={specializationId}
            onChange={(event) => {
              setSpecializationId(event.target.value);
              setSpecializeError('');
            }}
            disabled={isSpecializing}
            required
          >
            <option value="">
              {specializations.length > 0 ? 'Select…' : 'No specializations defined yet'}
            </option>
            {specializations.map((specialization) => (
              <option key={specialization.id} value={specialization.id}>
                {specialization.name}
              </option>
            ))}
          </Select>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(trainerToToggle)}
        title={trainerToToggle?.active ? 'Deactivate this trainer?' : 'Reactivate this trainer?'}
        message={
          trainerToToggle
            ? trainerToToggle.active
              ? `${trainerToToggle.firstName} ${trainerToToggle.lastName} will no longer be bookable, and existing bookings may need to be cancelled.`
              : `${trainerToToggle.firstName} ${trainerToToggle.lastName} will become bookable again.`
            : ''
        }
        confirmLabel={trainerToToggle?.active ? 'Deactivate trainer' : 'Reactivate trainer'}
        destructive={Boolean(trainerToToggle?.active)}
        isSubmitting={isToggling}
        error={toggleError}
        onConfirm={handleToggle}
        onClose={() => setTrainerToToggle(null)}
      />
    </div>
  );
}

export default AdminTrainers;
