import { useEffect, useState } from 'react';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Select from '../ui/Select';
import Modal from '../ui/Modal';
import FeedbackBanner from '../common/FeedbackBanner';
import { ApiError } from '../../services/api';
import { createTrainer, updateTrainer } from '../../services/trainerService';
import { GENDER_OPTIONS } from '../../utils/constants';
import { toDateString } from '../../utils/helpers';
import {
  EGYPTIAN_PHONE_PATTERN,
  validateEmail,
  validateNewPassword,
} from '../../utils/validators';

const EMAIL_MAX = 150;
const NAME_MAX = 100;
const CERTIFICATION_MAX = 50;
const FEE_MAX = 3500;
const EXPERIENCE_MAX = 35;

const EMPTY_VALUES = {
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  phoneNumber: '',
  gender: '',
  dateOfBirth: '',
  certificationNumber: '',
  sessionFee: '',
  experienceYears: '',
};

function TrainerFormModal({ open, trainer, onClose, onSaved }) {
  const isEdit = Boolean(trainer);
  const [values, setValues] = useState(EMPTY_VALUES);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setFieldErrors({});
    setFormError('');
    setIsSubmitting(false);
    setValues(
      trainer
        ? {
            firstName: trainer.firstName ?? '',
            lastName: trainer.lastName ?? '',
            email: trainer.email ?? '',
            password: '',
            phoneNumber: trainer.phoneNumber ?? '',
            gender: trainer.gender ?? '',
            dateOfBirth: trainer.dateOfBirth ?? '',
            certificationNumber: trainer.certificationNumber ?? '',
            sessionFee: trainer.sessionFee ?? '',
            experienceYears: trainer.experienceYears ?? '',
          }
        : EMPTY_VALUES,
    );
  }, [open, trainer]);

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((previous) => ({ ...previous, [name]: value }));
    setFieldErrors((previous) => (previous[name] ? { ...previous, [name]: undefined } : previous));
    setFormError('');
  }

  function validate() {
    const errors = {};
    const firstName = values.firstName.trim();
    const lastName = values.lastName.trim();
    const certification = values.certificationNumber.trim();
    const fee = Number(values.sessionFee);
    const experience = Number(values.experienceYears);

    if (!firstName) errors.firstName = 'Enter a first name.';
    else if (firstName.length > NAME_MAX) errors.firstName = `Maximum ${NAME_MAX} characters.`;

    if (!lastName) errors.lastName = 'Enter a last name.';
    else if (lastName.length > NAME_MAX) errors.lastName = `Maximum ${NAME_MAX} characters.`;

    const emailError = validateEmail(values.email);
    if (emailError) errors.email = emailError;
    else if (values.email.trim().length > EMAIL_MAX) {
      errors.email = `Maximum ${EMAIL_MAX} characters.`;
    }

    if (!isEdit) {
      const passwordError = validateNewPassword(values.password);
      if (passwordError) errors.password = passwordError;
      else if (values.password.length > 72) errors.password = 'Maximum 72 characters.';

      if (!values.gender) errors.gender = 'Select a gender.';

      if (!values.dateOfBirth) errors.dateOfBirth = 'Enter a date of birth.';
      else if (new Date(values.dateOfBirth).getTime() >= Date.now()) {
        errors.dateOfBirth = 'Date of birth must be in the past.';
      }
    }

    const phone = values.phoneNumber.trim();
    if (!phone) errors.phoneNumber = 'Enter a phone number.';
    else if (!EGYPTIAN_PHONE_PATTERN.test(phone)) {
      errors.phoneNumber = 'Enter a valid Egyptian phone number (e.g. 01012345678).';
    }

    if (!certification) errors.certificationNumber = 'Enter a certification number.';
    else if (certification.length > CERTIFICATION_MAX) {
      errors.certificationNumber = `Maximum ${CERTIFICATION_MAX} characters.`;
    }

    if (!values.sessionFee || Number.isNaN(fee) || fee <= 0) {
      errors.sessionFee = 'Enter a session fee greater than zero.';
    } else if (fee > FEE_MAX) {
      errors.sessionFee = `Maximum ${FEE_MAX.toFixed(2)}.`;
    } else if (!/^\d+(\.\d{1,2})?$/.test(String(values.sessionFee).trim())) {
      errors.sessionFee = 'Use at most two decimal places.';
    }

    if (
      values.experienceYears === '' ||
      !Number.isInteger(experience) ||
      experience < 0 ||
      experience > EXPERIENCE_MAX
    ) {
      errors.experienceYears = `Enter whole years between 0 and ${EXPERIENCE_MAX}.`;
    }

    return errors;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError('');

    const errors = validate();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    const payload = {
      firstName: values.firstName.trim(),
      lastName: values.lastName.trim(),
      email: values.email.trim(),
      phoneNumber: values.phoneNumber.trim(),
      certificationNumber: values.certificationNumber.trim(),
      sessionFee: Number(values.sessionFee),
      experienceYears: Number(values.experienceYears),
      ...(isEdit
        ? {}
        : {
            password: values.password,
            gender: values.gender,
            dateOfBirth: values.dateOfBirth,
          }),
    };

    setIsSubmitting(true);
    try {
      if (isEdit) {
        await updateTrainer(trainer.id, payload);
      } else {
        await createTrainer(payload);
      }
      onSaved();
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.fieldErrors) {
        setFieldErrors((previous) => ({ ...previous, ...requestError.fieldErrors }));
      } else {
        setFormError(
          requestError instanceof ApiError
            ? requestError.message
            : 'The trainer could not be saved. Try again.',
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={() => !isSubmitting && onClose()}
      title={isEdit ? 'Edit trainer' : 'Add a trainer'}
      description={
        isEdit
          ? 'Update contact details, certification, and pricing for this trainer.'
          : 'Creates the trainer record and their sign-in account in one step.'
      }
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button form="trainer-form" type="submit" isLoading={isSubmitting}>
            {isSubmitting ? 'Saving…' : isEdit ? 'Save changes' : 'Create trainer'}
          </Button>
        </>
      }
    >
      <form id="trainer-form" onSubmit={handleSubmit} noValidate className="space-y-4">
        {formError && <FeedbackBanner variant="error">{formError}</FeedbackBanner>}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="First name"
            name="firstName"
            autoComplete="given-name"
            value={values.firstName}
            onChange={handleChange}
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
          error={fieldErrors.email}
          disabled={isSubmitting}
          required
        />

        {!isEdit && (
          <Input
            label="Password"
            name="password"
            type="password"
            autoComplete="new-password"
            hint="The trainer signs in with this password. Use at least 8 characters."
            value={values.password}
            onChange={handleChange}
            error={fieldErrors.password}
            disabled={isSubmitting}
            required
          />
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Phone number"
            name="phoneNumber"
            type="tel"
            autoComplete="tel"
            placeholder="01012345678"
            value={values.phoneNumber}
            onChange={handleChange}
            error={fieldErrors.phoneNumber}
            disabled={isSubmitting}
            required
          />
          <Input
            label="Certification number"
            name="certificationNumber"
            placeholder="e.g. NASM-00123"
            value={values.certificationNumber}
            onChange={handleChange}
            error={fieldErrors.certificationNumber}
            disabled={isSubmitting}
            required
          />
        </div>

        {!isEdit && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Gender"
              name="gender"
              value={values.gender}
              onChange={handleChange}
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
              error={fieldErrors.dateOfBirth}
              disabled={isSubmitting}
              required
            />
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Session fee"
            name="sessionFee"
            type="number"
            min="0"
            step="0.01"
            inputMode="decimal"
            placeholder="0.00"
            value={values.sessionFee}
            onChange={handleChange}
            error={fieldErrors.sessionFee}
            disabled={isSubmitting}
            required
          />
          <Input
            label="Experience (years)"
            name="experienceYears"
            type="number"
            min="0"
            max={EXPERIENCE_MAX}
            inputMode="numeric"
            value={values.experienceYears}
            onChange={handleChange}
            error={fieldErrors.experienceYears}
            disabled={isSubmitting}
            required
          />
        </div>
      </form>
    </Modal>
  );
}

export default TrainerFormModal;
