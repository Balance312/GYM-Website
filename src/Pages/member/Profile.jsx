import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../../Components/common/PageHeader';
import Card from '../../Components/ui/Card';
import Loading from '../../Components/common/Loading';
import FeedbackBanner from '../../Components/common/FeedbackBanner';
import Button from '../../Components/ui/Button';
import Input from '../../Components/ui/Input';
import Modal from '../../Components/ui/Modal';
import ConfirmDialog from '../../Components/common/ConfirmDialog';
import useAuth from '../../hooks/useAuth';
import { deactivateMember, getMyProfile, updateMember } from '../../services/memberService';
import { ApiError } from '../../services/api';
import { formatDate, formatDateTime } from '../../utils/helpers';
import {
  validateEmail,
  validateName,
  validatePhoneNumber,
} from '../../utils/validators';

function MemberProfile() {
  const { updateUser, signOut } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [formValues, setFormValues] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
  });
  const [formErrors, setFormErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const [isDeactivateOpen, setIsDeactivateOpen] = useState(false);
  const [deactivateError, setDeactivateError] = useState('');
  const [isDeactivating, setIsDeactivating] = useState(false);

  useEffect(() => {
    let active = true;

    getMyProfile().then(
      (data) => {
        if (!active) return;
        setProfile(data);
        setLoading(false);
      },
      (requestError) => {
        if (!active) return;
        setError(
          requestError instanceof ApiError
            ? requestError.message
            : 'Your profile could not be loaded.',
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

  function openEdit() {
    setFormValues({
      firstName: profile.firstName,
      lastName: profile.lastName,
      email: profile.email,
      phoneNumber: profile.phoneNumber,
    });
    setFormErrors({});
    setFormError('');
    setIsEditOpen(true);
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setFormValues((previous) => ({ ...previous, [name]: value }));
    setFormErrors((previous) => (previous[name] ? { ...previous, [name]: undefined } : previous));
    setFormError('');
  }

  async function handleSave(event) {
    event.preventDefault();
    setFormError('');

    const nextErrors = {
      firstName: validateName(formValues.firstName, 'first name'),
      lastName: validateName(formValues.lastName, 'last name'),
      email: validateEmail(formValues.email),
      phoneNumber: validatePhoneNumber(formValues.phoneNumber),
    };
    setFormErrors(nextErrors);

    if (Object.values(nextErrors).some(Boolean)) return;

    setIsSaving(true);
    try {
      const updated = await updateMember(profile.id, {
        firstName: formValues.firstName.trim(),
        lastName: formValues.lastName.trim(),
        email: formValues.email.trim(),
        phoneNumber: formValues.phoneNumber.trim(),
      });
      setProfile(updated);
      updateUser({
        firstName: updated.firstName,
        lastName: updated.lastName,
        email: updated.email,
        phoneNumber: updated.phoneNumber,
      });
      setIsEditOpen(false);
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.fieldErrors) {
        setFormErrors((previous) => ({ ...previous, ...requestError.fieldErrors }));
      } else {
        setFormError(
          requestError instanceof ApiError
            ? requestError.message
            : 'Your changes could not be saved. Try again.',
        );
      }
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDeactivate() {
    setIsDeactivating(true);
    setDeactivateError('');
    try {
      await deactivateMember(profile.id);
      signOut();
      navigate('/login', { replace: true });
    } catch (requestError) {
      setDeactivateError(
        requestError instanceof ApiError
          ? requestError.message
          : 'Your account could not be deactivated. Try again.',
      );
      setIsDeactivating(false);
    }
  }

  if (loading) return <Loading label="Loading your profile…" />;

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

  const details = [
    { label: 'Email', value: profile.email, mono: true },
    { label: 'Phone number', value: profile.phoneNumber, mono: true },
    { label: 'Gender', value: profile.gender === 'MALE' ? 'Male' : 'Female' },
    { label: 'Date of birth', value: formatDate(`${profile.dateOfBirth}T00:00:00`), mono: true },
    { label: 'Member since', value: formatDateTime(profile.createdAt), mono: true },
    {
      label: 'Account status',
      value: profile.active ? 'Active' : 'Deactivated',
      highlight: profile.active,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Member portal"
        title="Profile"
        description="Your personal details as held by the gym."
        actions={
          <Button onClick={openEdit} disabled={!profile.active}>
            Edit profile
          </Button>
        }
      />

      <Card
        title={`${profile.firstName} ${profile.lastName}`}
        description={`Member #${profile.id}`}
      >
        <dl className="grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2">
          {details.map((detail) => (
            <div key={detail.label}>
              <dt className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-text-muted">
                {detail.label}
              </dt>
              <dd
                className={`mt-1 text-sm ${
                  detail.mono ? 'font-mono text-text-default' : 'text-text-high'
                } ${detail.highlight === false ? 'text-warning' : ''}`}
              >
                {detail.value || '—'}
              </dd>
            </div>
          ))}
        </dl>
      </Card>

      <section className="rounded border border-danger/30 bg-surface-card-mid px-5 py-4">
        <h2 className="font-display text-base font-semibold text-text-high">Deactivate account</h2>
        <p className="mt-1 max-w-2xl text-sm leading-6 text-text-muted">
          Deactivating signs you out immediately and blocks new session bookings. The gym
          administrator can reactivate your account later.
        </p>
        <Button
          variant="secondary"
          className="mt-4 border-danger/50 text-danger hover:border-danger hover:text-danger"
          onClick={() => {
            setDeactivateError('');
            setIsDeactivateOpen(true);
          }}
          disabled={!profile.active}
        >
          Deactivate my account
        </Button>
      </section>

      <Modal
        open={isEditOpen}
        onClose={() => !isSaving && setIsEditOpen(false)}
        title="Edit profile"
        description="Name, email, and phone number can be updated. Other details are held by the gym."
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsEditOpen(false)} disabled={isSaving}>
              Cancel
            </Button>
            <Button form="profile-form" type="submit" isLoading={isSaving}>
              {isSaving ? 'Saving…' : 'Save changes'}
            </Button>
          </>
        }
      >
        <form id="profile-form" onSubmit={handleSave} noValidate className="space-y-4">
          {formError && <FeedbackBanner variant="error">{formError}</FeedbackBanner>}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="First name"
              name="firstName"
              autoComplete="given-name"
              value={formValues.firstName}
              onChange={handleChange}
              error={formErrors.firstName}
              disabled={isSaving}
              required
            />
            <Input
              label="Last name"
              name="lastName"
              autoComplete="family-name"
              value={formValues.lastName}
              onChange={handleChange}
              error={formErrors.lastName}
              disabled={isSaving}
              required
            />
          </div>

          <Input
            label="Email address"
            name="email"
            type="email"
            autoComplete="email"
            value={formValues.email}
            onChange={handleChange}
            error={formErrors.email}
            disabled={isSaving}
            required
          />

          <Input
            label="Phone number"
            name="phoneNumber"
            type="tel"
            autoComplete="tel"
            value={formValues.phoneNumber}
            onChange={handleChange}
            error={formErrors.phoneNumber}
            disabled={isSaving}
            required
          />
        </form>
      </Modal>

      <ConfirmDialog
        open={isDeactivateOpen}
        title="Deactivate your account?"
        message="You will be signed out and unable to book sessions until the administrator reactivates your account."
        confirmLabel="Deactivate account"
        destructive
        isSubmitting={isDeactivating}
        error={deactivateError}
        onConfirm={handleDeactivate}
        onClose={() => setIsDeactivateOpen(false)}
      />
    </div>
  );
}

export default MemberProfile;
