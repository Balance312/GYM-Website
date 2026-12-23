import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import PageHeader from '../../Components/common/PageHeader';
import DataTable from '../../Components/common/DataTable';
import Button from '../../Components/ui/Button';
import Input from '../../Components/ui/Input';
import Select from '../../Components/ui/Select';
import Modal from '../../Components/ui/Modal';
import FeedbackBanner from '../../Components/common/FeedbackBanner';
import { MembershipStatusBadge } from '../../Components/common/StatusBadges';
import {
  getMyProfile,
  listMemberships,
  purchaseMembership,
} from '../../services/memberService';
import { listPlans } from '../../services/planService';
import { ApiError } from '../../services/api';
import { formatAmount, formatDate, toDateString } from '../../utils/helpers';

function MemberMembership() {
  const [memberId, setMemberId] = useState(null);
  const [memberships, setMemberships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const [isPurchaseOpen, setIsPurchaseOpen] = useState(false);
  const [plans, setPlans] = useState([]);
  const [planId, setPlanId] = useState('');
  const [startDate, setStartDate] = useState(toDateString());
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let active = true;

    getMyProfile()
      .then((member) => {
        if (!active) return null;
        setMemberId(member.id);
        return listMemberships(member.id);
      })
      .then((data) => {
        if (!active || !data) return;
        setMemberships(data);
        setLoading(false);
      })
      .catch((requestError) => {
        if (!active) return;
        setError(
          requestError instanceof ApiError
            ? requestError.message
            : 'Your memberships could not be loaded.',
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

  async function openPurchase() {
    setFormError('');
    setPlanId('');
    setStartDate(toDateString());
    setIsPurchaseOpen(true);

    try {
      const data = await listPlans();
      setPlans(data.filter((plan) => plan.active));
    } catch (requestError) {
      setFormError(
        requestError instanceof ApiError
          ? requestError.message
          : 'Membership plans could not be loaded.',
      );
    }
  }

  async function handlePurchase(event) {
    event.preventDefault();
    setFormError('');

    if (!planId) {
      setFormError('Choose a membership plan.');
      return;
    }
    if (startDate < toDateString()) {
      setFormError('The start date cannot be in the past.');
      return;
    }

    setIsSubmitting(true);
    try {
      await purchaseMembership(memberId, {
        planId: Number(planId),
        startDate,
      });
      setIsPurchaseOpen(false);
      retry();
    } catch (requestError) {
      setFormError(
        requestError instanceof ApiError
          ? requestError.message
          : 'The purchase was interrupted. Try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  const columns = [
    { key: 'planName', label: 'Plan', className: 'font-medium text-text-high' },
    {
      key: 'startDate',
      label: 'Start date',
      className: 'font-mono',
      render: (membership) => formatDate(`${membership.startDate}T00:00:00`),
    },
    {
      key: 'endDate',
      label: 'End date',
      className: 'font-mono',
      render: (membership) => formatDate(`${membership.endDate}T00:00:00`),
    },
    {
      key: 'pricePaid',
      label: 'Price paid',
      className: 'font-mono',
      render: (membership) => formatAmount(membership.pricePaid),
    },
    {
      key: 'status',
      label: 'Status',
      render: (membership) => <MembershipStatusBadge status={membership.status} />,
    },
    {
      key: 'purchasedAt',
      label: 'Purchased',
      className: 'font-mono text-text-muted',
      render: (membership) => formatDate(membership.purchasedAt),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Member portal"
        title="Membership"
        description="Your plan history, current coverage, and new purchases. Sessions can only be booked on dates covered by a membership."
        actions={
          <Button onClick={openPurchase}>
            <Plus className="size-4" aria-hidden="true" />
            Purchase a plan
          </Button>
        }
      />

      <DataTable
        columns={columns}
        rows={memberships}
        rowKey={(membership) => membership.id}
        caption="Your membership records"
        loading={loading}
        error={error}
        onRetry={retry}
        emptyTitle="No memberships yet"
        emptyMessage="Purchase a plan to start booking sessions."
        emptyAction={
          <Button size="sm" onClick={openPurchase}>
            Purchase a plan
          </Button>
        }
        itemLabel="memberships"
      />

      <Modal
        open={isPurchaseOpen}
        onClose={() => !isSubmitting && setIsPurchaseOpen(false)}
        title="Purchase a membership"
        description="The plan price and duration are applied by the gym system; overlapping dates are rejected."
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setIsPurchaseOpen(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              form="purchase-form"
              type="submit"
              isLoading={isSubmitting}
              disabled={!plans.length}
            >
              {isSubmitting ? 'Processing…' : 'Purchase plan'}
            </Button>
          </>
        }
      >
        <form id="purchase-form" onSubmit={handlePurchase} noValidate className="space-y-4">
          {formError && <FeedbackBanner variant="error">{formError}</FeedbackBanner>}

          {plans.length === 0 && !formError && (
            <p className="text-sm text-text-muted">Loading available plans…</p>
          )}

          <Select
            label="Plan"
            value={planId}
            onChange={(event) => setPlanId(event.target.value)}
            disabled={isSubmitting || plans.length === 0}
            required
          >
            <option value="">
              {plans.length > 0 ? 'Select a plan…' : 'No active plans available'}
            </option>
            {plans.map((plan) => (
              <option key={plan.id} value={plan.id}>
                {`${plan.name} — ${formatAmount(plan.price)} / ${plan.durationDays} days`}
              </option>
            ))}
          </Select>

          <Input
            label="Start date"
            type="date"
            min={toDateString()}
            value={startDate}
            onChange={(event) => setStartDate(event.target.value)}
            disabled={isSubmitting}
            required
          />
        </form>
      </Modal>
    </div>
  );
}

export default MemberMembership;
