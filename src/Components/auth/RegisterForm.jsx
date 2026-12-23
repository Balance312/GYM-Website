import { useRef, useState } from 'react';
import Input from '../ui/Input';
import Select from '../ui/Select';
import Button from '../ui/Button';
import PasswordField from './PasswordField';
import FeedbackBanner from '../common/FeedbackBanner';
import { ApiError } from '../../services/api';
import { registerMember } from '../../services/authService';
import { REGISTER_FIELD_VALIDATORS, validateRegisterForm } from '../../utils/validators';
import { GENDER_OPTIONS } from '../../utils/constants';
import { toDateString } from '../../utils/helpers';

const INITIAL_VALUES = {
  firstName: '',
  lastName: '',
  email: '',
  phoneNumber: '',
  gender: '',
  dateOfBirth: '',
  password: '',
  confirmPassword: '',
};

const FIELD_ORDER = [
  'firstName',
  'lastName',
  'email',
  'phoneNumber',
  'gender',
  'dateOfBirth',
  'password',
  'confirmPassword',
];

function RegisterForm() {
  const [values, setValues] = useState(INITIAL_VALUES);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const firstNameRef = useRef(null);
  const lastNameRef = useRef(null);
  const emailRef = useRef(null);
  const phoneNumberRef = useRef(null);
  const genderRef = useRef(null);
  const dateOfBirthRef = useRef(null);
  const passwordRef = useRef(null);
  const confirmPasswordRef = useRef(null);

  const fieldRefs = {
    firstName: firstNameRef,
    lastName: lastNameRef,
    email: emailRef,
    phoneNumber: phoneNumberRef,
    gender: genderRef,
    dateOfBirth: dateOfBirthRef,
    password: passwordRef,
    confirmPassword: confirmPasswordRef,
  };

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => {
      const next = { ...previous };
      delete next[name];
      if (name === 'password') delete next.confirmPassword;
      return next;
    });
    setFormError('');
    setSuccessMessage('');
  }

  function handleBlur(event) {
    const { name } = event.target;
    const validator = REGISTER_FIELD_VALIDATORS[name];
    if (!validator) return;
    setErrors((previous) => ({ ...previous, [name]: validator(values) }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError('');
    setSuccessMessage('');

    const nextErrors = validateRegisterForm(values);
    setErrors(nextErrors);

    const firstInvalidField = FIELD_ORDER.find((field) => nextErrors[field]);
    if (firstInvalidField) {
      fieldRefs[firstInvalidField].current?.focus();
      return;
    }

    setIsSubmitting(true);
    try {
      await registerMember({
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        email: values.email.trim(),
        phoneNumber: values.phoneNumber.trim(),
        gender: values.gender,
        dateOfBirth: values.dateOfBirth,
        password: values.password,
      });
      setSuccessMessage('Account created. Sign in with your new credentials.');
      setValues((previous) => ({ ...previous, password: '', confirmPassword: '' }));
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.fieldErrors) {
          setErrors((previous) => ({ ...previous, ...error.fieldErrors }));
          const firstServerField = FIELD_ORDER.find((field) => error.fieldErrors[field]);
          if (firstServerField) fieldRefs[firstServerField].current?.focus();
        } else {
          setFormError(error.message);
        }
      } else {
        setFormError('The registration request was interrupted. Try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {formError && <FeedbackBanner variant="error">{formError}</FeedbackBanner>}
      {successMessage && <FeedbackBanner variant="success">{successMessage}</FeedbackBanner>}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          ref={fieldRefs.firstName}
          id="register-first-name"
          label="First name"
          name="firstName"
          autoComplete="given-name"
          placeholder="Sara"
          value={values.firstName}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.firstName}
          disabled={isSubmitting}
          required
        />
        <Input
          ref={fieldRefs.lastName}
          id="register-last-name"
          label="Last name"
          name="lastName"
          autoComplete="family-name"
          placeholder="Haddad"
          value={values.lastName}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.lastName}
          disabled={isSubmitting}
          required
        />
      </div>

      <Input
        ref={fieldRefs.email}
        id="register-email"
        label="Email address"
        name="email"
        type="email"
        autoComplete="email"
        inputMode="email"
        spellCheck="false"
        autoCapitalize="none"
        placeholder="name@example.com"
        value={values.email}
        onChange={handleChange}
        onBlur={handleBlur}
        error={errors.email}
        disabled={isSubmitting}
        required
      />

      <Input
        ref={fieldRefs.phoneNumber}
        id="register-phone"
        label="Phone number"
        name="phoneNumber"
        type="tel"
        autoComplete="tel"
        inputMode="tel"
        placeholder="01012345678"
        hint="Egyptian mobile numbers only."
        value={values.phoneNumber}
        onChange={handleChange}
        onBlur={handleBlur}
        error={errors.phoneNumber}
        disabled={isSubmitting}
        required
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Select
          ref={fieldRefs.gender}
          id="register-gender"
          label="Gender"
          name="gender"
          value={values.gender}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.gender}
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
          ref={fieldRefs.dateOfBirth}
          id="register-date-of-birth"
          label="Date of birth"
          name="dateOfBirth"
          type="date"
          autoComplete="bday"
          max={toDateString()}
          value={values.dateOfBirth}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.dateOfBirth}
          disabled={isSubmitting}
          required
        />
      </div>

      <PasswordField
        ref={fieldRefs.password}
        id="register-password"
        label="Password"
        name="password"
        autoComplete="new-password"
        placeholder="Create a password"
        hint="Use at least 8 characters."
        value={values.password}
        onChange={handleChange}
        onBlur={handleBlur}
        error={errors.password}
        disabled={isSubmitting}
        required
      />

      <PasswordField
        ref={fieldRefs.confirmPassword}
        id="register-confirm-password"
        label="Confirm password"
        name="confirmPassword"
        autoComplete="new-password"
        placeholder="Re-enter your password"
        toggleLabel="confirmation password"
        value={values.confirmPassword}
        onChange={handleChange}
        onBlur={handleBlur}
        error={errors.confirmPassword}
        disabled={isSubmitting}
        required
      />

      <div className="pt-1">
        <Button type="submit" className="w-full" isLoading={isSubmitting}>
          {isSubmitting ? 'Creating account…' : 'Create account'}
        </Button>
      </div>
    </form>
  );
}

export default RegisterForm;
