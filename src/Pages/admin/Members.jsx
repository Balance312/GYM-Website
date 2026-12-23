import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import PageHeader from '../../Components/common/PageHeader';
import DataTable from '../../Components/common/DataTable';
import Button from '../../Components/ui/Button';
import Input from '../../Components/ui/Input';
import Select from '../../Components/ui/Select';
import Modal from '../../Components/ui/Modal';
import FeedbackBanner from '../../Components/common/FeedbackBanner';
import ConfirmDialog from '../../Components/common/ConfirmDialog';
import StatusBadge from '../../Components/common/StatusBadge';
import { MembershipStatusBadge } from '../../Components/common/StatusBadges';
import {
  createMember,
  deactivateMember,
  listMembers,
  listMemberships,
  purchaseMembership,
  reactivateMember,
} from '../../services/memberService';
import { listPlans } from '../../services/planService';
import { ApiError } from '../../services/api';
import { formatDate, formatAmount, formatDateTime, toDateString } from '../../utils/helpers';
import {
  GENDER_OPTIONS,
  MEMBER_SORT_OPTIONS,
} from '../../utils/constants';
import { REGISTER_FIELD_VALIDATORS, validateMemberForm } from '../../utils/validators';

const EMPTY_FILTERS = { name: '' };
const PAGE_SIZE = 10;

const INITIAL_MEMBER_VALUES = {
  firstName: '',
  lastName: '',
  email: '',
  phoneNumber: '',
  gender: '',
  dateOfBirth: '',
  password: '',
};

function AdminMembers() {
  const [page, setPage] = useState(0);
  const [sort, setSort] = useState('name,asc');
  const [result, setResult] = useState({ content: [], totalElements: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [appliedFilters, setAppliedFilters] = useState(EMPTY_FILTERS);
  const [draftName, setDraftName] = useState('');

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [values, setValues] = useState(INITIAL_MEMBER_VALUES);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [memberToToggle, setMemberToToggle] = useState(null);
  const [toggleError, setToggleError] = useState('');
  const [isToggling, setIsToggling] = useState(false);

  const [membershipsFor, setMembershipsFor] = useState(null);
  const [memberships, setMemberships] = useState([]);
  const [membershipsLoading, setMembershipsLoading] = useState(false);
  const [membershipsError, setMembershipsError] = useState('');

  const [plans, setPlans] = useState([]);
  const [planId, setPlanId] = useState('');
  const [startDate, setStartDate] = useState(toDateString());
  const [purchaseError, setPurchaseError] = useState('');
  const [isPurchasing, setIsPurchasing] = useState(false);

  useEffect(() => {
    let active = true;

    listMembers({
      name: appliedFilters.name,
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
            : 'Members could not be loaded.',
        );
        setLoading(false);
      },
    );

    return () => {
      active = false;
    };
  }, [page, sort, appliedFilters, reloadKey]);

  function retry() {
    setLoading(true);
    setError('');
    setReloadKey((key) => key + 1);
  }

  function applySearch() {
    setLoading(true);
    setError('');
    setPage(0);
    setAppliedFilters({ name: draftName.trim() });
  }

  function clearSearch() {
    setDraftName('');
    setLoading(true);
    setError('');
    setPage(0);
    setAppliedFilters(EMPTY_FILTERS);
  }

  function openCreate() {
    setValues(INITIAL_MEMBER_VALUES);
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

  async function handleCreate(event) {
    event.preventDefault();
    setFormError('');

    const nextErrors = validateMemberForm(values);
    setFieldErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) return;

    setIsSubmitting(true);
    try {
      await createMember({
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        email: values.email.trim(),
        phoneNumber: values.phoneNumber.trim(),
        gender: values.gender,
        dateOfBirth: values.dateOfBirth,
        password: values.password,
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
            : 'The member could not be created. Try again.',
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleToggle() {
    setIsToggling(true);
    setToggleError('');
    try {
      if (memberToToggle.active) {
        await deactivateMember(memberToToggle.id);
      } else {
        await reactivateMember(memberToToggle.id);
      }
      setMemberToToggle(null);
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

  function openMemberships(member) {
    setMembershipsFor(member);
    setMemberships([]);
    setMembershipsError('');
    setMembershipsLoading(true);
    setPlanId('');
    setStartDate(toDateString());
    setPurchaseError('');

    Promise.all([listMemberships(member.id), listPlans()]).then(
      ([membershipData, planData]) => {
        setMemberships(membershipData);
        setPlans(planData.filter((plan) => plan.active));
        setMembershipsLoading(false);
      },
      (requestError) => {
        setMembershipsError(
          requestError instanceof ApiError
            ? requestError.message
            : 'Memberships could not be loaded.',
        );
        setMembershipsLoading(false);
      },
    );
  }

  async function handlePurchase(event) {
    event.preventDefault();
    setPurchaseError('');

    if (!planId) {
      setPurchaseError('Choose a membership plan.');
      return;
    }
    if (startDate < toDateString()) {
      setPurchaseError('The start date cannot be in the past.');
      return;
    }

    setIsPurchasing(true);
    try {
      await purchaseMembership(membershipsFor.id, {
        planId: Number(planId),
        startDate,
      });
      const updated = await listMemberships(membershipsFor.id);
      setMemberships(updated);
      setPlanId('');
    } catch (requestError) {
      setPurchaseError(
        requestError instanceof ApiError
          ? requestError.message
          : 'The purchase was interrupted. Try again.',
      );
    } finally {
      setIsPurchasing(false);
    }
  }

  const columns = [
    {
      key: 'name',
      label: 'Member',
      render: (member) => (
        <div>
          <p className="font-medium text-text-high">{`${member.firstName} ${member.lastName}`}</p>
          <p className="font-mono text-xs text-text-muted">{`#${member.id}`}</p>
        </div>
      ),
    },
    { key: 'email', label: 'Email', className: 'font-mono text-text-default' },
    { key: 'phoneNumber', label: 'Phone', className: 'font-mono text-text-default' },
    {
      key: 'active',
      label: 'Status',
      render: (member) => (
        <StatusBadge
          label={member.active ? 'Active' : 'Deactivated'}
          tone={member.active ? 'success' : 'neutral'}
        />
      ),
    },
    {
      key: 'createdAt',
      label: 'Registered',
      className: 'font-mono text-text-muted',
      render: (member) => formatDateTime(member.createdAt),
    },
    {
      key: 'actions',
      label: 'Actions',
      className: 'whitespace-nowrap',
      render: (member) => (
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" onClick={() => openMemberships(member)}>
            Memberships
          </Button>
          <Button
            variant="secondary"
            size="sm"
            className={
              member.active
                ? 'border-danger/50 text-danger hover:border-danger hover:text-danger'
                : ''
            }
            onClick={() => {
              setToggleError('');
              setMemberToToggle(member);
            }}
          >
            {member.active ? 'Deactivate' : 'Reactivate'}
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Staff console"
        title="Members"
        description="Every registered member, their account status, and their membership history."
        actions={
          <Button onClick={openCreate}>
            <Plus className="size-4" aria-hidden="true" />
            Add member
          </Button>
        }
      />

      <div className="flex flex-wrap items-end gap-4 rounded border border-line-default bg-surface-card-low p-4">
        <div className="w-full max-w-xs">
          <Input
            label="Search by name"
            type="search"
            placeholder="e.g. Sara"
            value={draftName}
            onChange={(event) => setDraftName(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') applySearch();
            }}
          />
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
            {MEMBER_SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </div>

        <div className="flex gap-2">
          <Button variant="secondary" onClick={applySearch}>
            Apply
          </Button>
          <Button variant="ghost" onClick={clearSearch}>
            Clear
          </Button>
        </div>
      </div>

      <DataTable
        columns={columns}
        rows={result.content}
        rowKey={(member) => member.id}
        caption="Registered members"
        loading={loading}
        error={error}
        onRetry={retry}
        emptyTitle={appliedFilters.name ? 'No members match your search' : 'No members yet'}
        emptyMessage={
          appliedFilters.name
            ? 'Try a different name.'
            : 'Add the first member to start selling memberships.'
        }
        emptyAction={
          appliedFilters.name ? (
            <Button variant="secondary" size="sm" onClick={clearSearch}>
              Clear search
            </Button>
          ) : (
            <Button size="sm" onClick={openCreate}>
              Add member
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
        itemLabel="members"
      />

      <Modal
        open={isCreateOpen}
        onClose={() => !isSubmitting && setIsCreateOpen(false)}
        title="Add a member"
        description="Creates the member record and their sign-in account in one step."
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setIsCreateOpen(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button form="create-member-form" type="submit" isLoading={isSubmitting}>
              {isSubmitting ? 'Creating…' : 'Create member'}
            </Button>
          </>
        }
      >
        <form id="create-member-form" onSubmit={handleCreate} noValidate className="space-y-4">
          {formError && <FeedbackBanner variant="error">{formError}</FeedbackBanner>}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="First name"
              name="firstName"
              autoComplete="given-name"
              value={values.firstName}
              onChange={handleChange}
              onBlur={(event) =>
                setFieldErrors((previous) => ({
                  ...previous,
                  firstName: REGISTER_FIELD_VALIDATORS.firstName({ ...values, firstName: event.target.value }),
                }))
              }
              error={fieldErrors.firstName}
              disabled={isSubmitting}
              required
            />
            <Input
              label="Last name"
              name="lastName"
              autoComplete="family-name"
              value={values.lastName}
              onChange={handleChange}
              onBlur={(event) =>
                setFieldErrors((previous) => ({
                  ...previous,
                  lastName: REGISTER_FIELD_VALIDATORS.lastName({ ...values, lastName: event.target.value }),
                }))
              }
              error={fieldErrors.lastName}
              disabled={isSubmitting}
              required
            />
          </div>

          <Input
            label="Email address"
            name="email"
            type="email"
            autoComplete="email"
            value={values.email}
            onChange={handleChange}
            onBlur={(event) =>
              setFieldErrors((previous) => ({
                ...previous,
                email: REGISTER_FIELD_VALIDATORS.email({ ...values, email: event.target.value }),
              }))
            }
            error={fieldErrors.email}
            disabled={isSubmitting}
            required
          />

          <Input
            label="Phone number"
            name="phoneNumber"
            type="tel"
            autoComplete="tel"
            placeholder="01012345678"
            value={values.phoneNumber}
            onChange={handleChange}
            onBlur={(event) =>
              setFieldErrors((previous) => ({
                ...previous,
                phoneNumber: REGISTER_FIELD_VALIDATORS.phoneNumber({
                  ...values,
                  phoneNumber: event.target.value,
                }),
              }))
            }
            error={fieldErrors.phoneNumber}
            disabled={isSubmitting}
            required
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Gender"
              name="gender"
              value={values.gender}
              onChange={handleChange}
              onBlur={(event) =>
                setFieldErrors((previous) => ({
                  ...previous,
                  gender: REGISTER_FIELD_VALIDATORS.gender({ ...values, gender: event.target.value }),
                }))
              }
              error={fieldErrors.gender}
              disabled={isSubmitting}
              required
            >
              <option value="">Select…</option>
              {GENDER_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>

            <Input
              label="Date of birth"
              name="dateOfBirth"
              type="date"
              max={toDateString()}
              value={values.dateOfBirth}
              onChange={handleChange}
              onBlur={(event) =>
                setFieldErrors((previous) => ({
                  ...previous,
                  dateOfBirth: REGISTER_FIELD_VALIDATORS.dateOfBirth({
                    ...values,
                    dateOfBirth: event.target.value,
                  }),
                }))
              }
              error={fieldErrors.dateOfBirth}
              disabled={isSubmitting}
              required
            />
          </div>

          <Input
            label="Password"
            name="password"
            type="password"
            autoComplete="new-password"
            hint="The member signs in with this password. Use at least 8 characters."
            value={values.password}
            onChange={handleChange}
            onBlur={(event) =>
              setFieldErrors((previous) => ({
                ...previous,
                password: REGISTER_FIELD_VALIDATORS.password({
                  ...values,
                  password: event.target.value,
                }),
              }))
            }
            error={fieldErrors.password}
            disabled={isSubmitting}
            required
          />
        </form>
      </Modal>

      <Modal
        open={Boolean(membershipsFor)}
        onClose={() => setMembershipsFor(null)}
        title={`Memberships · ${membershipsFor ? `${membershipsFor.firstName} ${membershipsFor.lastName}` : ''}`}
        description="Purchase a plan on behalf of the member, or review what they already hold."
        footer={
          <>
            <Button variant="secondary" onClick={() => setMembershipsFor(null)}>
              Close
            </Button>
            <Button
              form="admin-purchase-form"
              type="submit"
              isLoading={isPurchasing}
              disabled={membershipsLoading || plans.length === 0}
            >
              {isPurchasing ? 'Processing…' : 'Purchase plan'}
            </Button>
          </>
        }
      >
        {membershipsLoading && (
          <p className="text-sm text-text-muted" role="status">
            Loading memberships…
          </p>
        )}

        {membershipsError && <FeedbackBanner variant="error">{membershipsError}</FeedbackBanner>}

        {!membershipsLoading && !membershipsError && memberships.length === 0 && (
          <p className="text-sm text-text-muted">
            This member has no memberships yet. Sessions cannot be booked without one.
          </p>
        )}

        {!membershipsLoading && memberships.length > 0 && (
          <ul className="mb-5 divide-y divide-line-subtle">
            {memberships.map((membership) => (
              <li
                key={membership.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <div>
                  <p className="text-sm font-medium text-text-high">{membership.planName}</p>
                  <p className="font-mono text-xs text-text-muted">
                    {`${formatDate(`${membership.startDate}T00:00:00`)} → ${formatDate(
                      `${membership.endDate}T00:00:00`,
                    )} · ${formatAmount(membership.pricePaid)}`}
                  </p>
                </div>
                <MembershipStatusBadge status={membership.status} />
              </li>
            ))}
          </ul>
        )}

        <form id="admin-purchase-form" onSubmit={handlePurchase} noValidate className="space-y-4">
          {purchaseError && <FeedbackBanner variant="error">{purchaseError}</FeedbackBanner>}

          <Select
            label="Plan"
            value={planId}
            onChange={(event) => setPlanId(event.target.value)}
            disabled={isPurchasing || plans.length === 0}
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
            disabled={isPurchasing}
            required
          />
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(memberToToggle)}
        title={memberToToggle?.active ? 'Deactivate this member?' : 'Reactivate this member?'}
        message={
          memberToToggle
            ? memberToToggle.active
              ? `${memberToToggle.firstName} ${memberToToggle.lastName} will be signed out and blocked from booking sessions until reactivated. Deactivation is refused while they still have upcoming scheduled or confirmed sessions — cancel those first.`
              : `${memberToToggle.firstName} ${memberToToggle.lastName} will be able to sign in and book sessions again.`
            : ''
        }
        confirmLabel={memberToToggle?.active ? 'Deactivate member' : 'Reactivate member'}
        destructive={Boolean(memberToToggle?.active)}
        isSubmitting={isToggling}
        error={toggleError}
        onConfirm={handleToggle}
        onClose={() => setMemberToToggle(null)}
      />
    </div>
  );
}

export default AdminMembers;
