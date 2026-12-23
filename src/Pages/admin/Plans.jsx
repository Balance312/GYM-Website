import { useEffect, useState } from 'react';
import { Archive, Plus } from 'lucide-react';
import PageHeader from '../../Components/common/PageHeader';
import DataTable from '../../Components/common/DataTable';
import Button from '../../Components/ui/Button';
import Input from '../../Components/ui/Input';
import Modal from '../../Components/ui/Modal';
import FeedbackBanner from '../../Components/common/FeedbackBanner';
import ConfirmDialog from '../../Components/common/ConfirmDialog';
import StatusBadge from '../../Components/common/StatusBadge';
import { archivePlan, createPlan, listPlans } from '../../services/planService';
import { ApiError } from '../../services/api';
import { formatAmount } from '../../utils/helpers';

const INITIAL_VALUES = { name: '', description: '', price: '', durationDays: '' };

function AdminPlans() {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [values, setValues] = useState(INITIAL_VALUES);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [planToArchive, setPlanToArchive] = useState(null);
  const [archiveError, setArchiveError] = useState('');
  const [isArchiving, setIsArchiving] = useState(false);

  useEffect(() => {
    let active = true;

    listPlans().then(
      (data) => {
        if (!active) return;
        setPlans(data);
        setLoading(false);
      },
      (requestError) => {
        if (!active) return;
        setError(
          requestError instanceof ApiError
            ? requestError.message
            : 'Membership plans could not be loaded.',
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
    setValues(INITIAL_VALUES);
    setFieldErrors({});
    setFormError('');
    setIsCreateOpen(true);
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((previous) => ({ ...previous, [name]: value }));
    setFieldErrors((previous) => (previous[name] ? { ...previous, [name]: undefined } : previous));
    setFormError('');
  }

  function validate() {
    const errors = {};
    if (!values.name.trim()) errors.name = 'Enter a plan name.';
    if (values.description.length > 500) {
      errors.description = 'Description must not exceed 500 characters.';
    }

    const price = Number(values.price);
    if (!values.price || Number.isNaN(price) || price <= 0) {
      errors.price = 'Enter a price greater than zero.';
    }

    const duration = Number(values.durationDays);
    if (!values.durationDays || !Number.isInteger(duration) || duration < 1) {
      errors.durationDays = 'Enter a duration of at least 1 day.';
    }

    return errors;
  }

  async function handleCreate(event) {
    event.preventDefault();
    setFormError('');

    const errors = validate();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setIsSubmitting(true);
    try {
      await createPlan({
        name: values.name.trim(),
        description: values.description.trim() || null,
        price: Number(values.price),
        durationDays: Number(values.durationDays),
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
            : 'The plan could not be created. Try again.',
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleArchive() {
    setIsArchiving(true);
    setArchiveError('');
    try {
      await archivePlan(planToArchive.id);
      setPlanToArchive(null);
      retry();
    } catch (requestError) {
      setArchiveError(
        requestError instanceof ApiError
          ? requestError.message
          : 'The plan could not be archived. Try again.',
      );
    } finally {
      setIsArchiving(false);
    }
  }

  const columns = [
    { key: 'name', label: 'Plan', className: 'font-medium text-text-high' },
    {
      key: 'price',
      label: 'Price',
      className: 'font-mono',
      render: (plan) => formatAmount(plan.price),
    },
    {
      key: 'durationDays',
      label: 'Duration',
      className: 'font-mono',
      render: (plan) => `${plan.durationDays} days`,
    },
    {
      key: 'description',
      label: 'Description',
      className: 'text-text-muted',
      render: (plan) => plan.description || '—',
    },
    {
      key: 'active',
      label: 'Status',
      render: (plan) => (
        <StatusBadge
          label={plan.active ? 'Active' : 'Archived'}
          tone={plan.active ? 'success' : 'neutral'}
        />
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (plan) =>
        plan.active ? (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setArchiveError('');
              setPlanToArchive(plan);
            }}
          >
            <Archive className="size-4" aria-hidden="true" />
            Archive
          </Button>
        ) : (
          <span className="font-mono text-xs text-text-muted">—</span>
        ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Staff console"
        title="Membership plans"
        description="Plans set the price and length of every membership purchase. Archiving hides a plan from new purchases; existing memberships keep their original terms."
        actions={
          <Button onClick={openCreate}>
            <Plus className="size-4" aria-hidden="true" />
            New plan
          </Button>
        }
      />

      <DataTable
        columns={columns}
        rows={plans}
        rowKey={(plan) => plan.id}
        caption="Membership plans"
        loading={loading}
        error={error}
        onRetry={retry}
        emptyTitle="No plans yet"
        emptyMessage="Create the first membership plan to start selling memberships."
        emptyAction={
          <Button size="sm" onClick={openCreate}>
            New plan
          </Button>
        }
        itemLabel="plans"
      />

      <Modal
        open={isCreateOpen}
        onClose={() => !isSubmitting && setIsCreateOpen(false)}
        title="Create a membership plan"
        description="Price and duration are applied by the system to every purchase of this plan."
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setIsCreateOpen(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button form="plan-form" type="submit" isLoading={isSubmitting}>
              {isSubmitting ? 'Creating…' : 'Create plan'}
            </Button>
          </>
        }
      >
        <form id="plan-form" onSubmit={handleCreate} noValidate className="space-y-4">
          {formError && <FeedbackBanner variant="error">{formError}</FeedbackBanner>}

          <Input
            label="Plan name"
            name="name"
            placeholder="e.g. Annual unlimited"
            value={values.name}
            onChange={handleChange}
            error={fieldErrors.name}
            disabled={isSubmitting}
            required
          />

          <div>
            <label
              htmlFor="plan-description"
              className="mb-1.5 block text-sm font-medium text-text-default"
            >
              Description
            </label>
            <textarea
              id="plan-description"
              name="description"
              rows="3"
              value={values.description}
              onChange={handleChange}
              aria-invalid={fieldErrors.description ? true : undefined}
              aria-describedby={fieldErrors.description ? 'plan-description-error' : undefined}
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
                id="plan-description-error"
                className="mt-1.5 text-[13px] leading-4 text-danger"
              >
                {fieldErrors.description}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Price"
              name="price"
              type="number"
              min="0"
              step="0.01"
              inputMode="decimal"
              placeholder="0.00"
              value={values.price}
              onChange={handleChange}
              error={fieldErrors.price}
              disabled={isSubmitting}
              required
            />
            <Input
              label="Duration (days)"
              name="durationDays"
              type="number"
              min="1"
              inputMode="numeric"
              placeholder="30"
              value={values.durationDays}
              onChange={handleChange}
              error={fieldErrors.durationDays}
              disabled={isSubmitting}
              required
            />
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(planToArchive)}
        title="Archive this plan?"
        message={
          planToArchive
            ? `${planToArchive.name} will no longer be offered for new purchases. Memberships already bought keep their terms.`
            : ''
        }
        confirmLabel="Archive plan"
        destructive
        isSubmitting={isArchiving}
        error={archiveError}
        onConfirm={handleArchive}
        onClose={() => setPlanToArchive(null)}
      />
    </div>
  );
}

export default AdminPlans;
