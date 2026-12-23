/**
 * Client-side validation helpers shared across auth forms.
 * Server responses remain authoritative; these only prevent avoidable requests.
 */

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const EGYPTIAN_PHONE_PATTERN = /^(\+20|0020|0)1[0125][0-9]{8}$/;

const MIN_PASSWORD_LENGTH = 8;

/**
 * @param {string} value Raw email input.
 * @returns {string} An error message, or an empty string when valid.
 */
export function validateEmail(value) {
  const email = value.trim();
  if (!email) return 'Enter your email address.';
  if (!EMAIL_PATTERN.test(email)) return 'Enter a valid email address.';
  return '';
}

/**
 * Login passwords are only required: existing accounts may predate any
 * minimum-length policy, so length is enforced at registration, not sign-in.
 *
 * @param {string} value Raw password input.
 * @returns {string} An error message, or an empty string when valid.
 */
export function validatePassword(value) {
  if (!value) return 'Enter your password.';
  return '';
}

/**
 * @param {string} value Raw name input.
 * @param {string} label Field label used in the error copy, e.g. "first name".
 * @returns {string} An error message, or an empty string when valid.
 */
export function validateName(value, label) {
  if (!value.trim()) return `Enter your ${label}.`;
  return '';
}

/**
 * @param {string} value Raw password input from a registration form.
 * @returns {string} An error message, or an empty string when valid.
 */
export function validateNewPassword(value) {
  if (!value) return 'Create a password.';
  if (value.length < MIN_PASSWORD_LENGTH) {
    return `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
  }
  return '';
}

/**
 * @param {string} password Original password value.
 * @param {string} confirmation Repeated password value.
 * @returns {string} An error message, or an empty string when valid.
 */
export function validatePasswordConfirmation(password, confirmation) {
  if (!confirmation) return 'Re-enter your password.';
  if (password !== confirmation) return 'Passwords do not match.';
  return '';
}

export function validatePhoneNumber(value) {
  const phone = value.trim();
  if (!phone) return 'Enter your phone number.';
  if (!EGYPTIAN_PHONE_PATTERN.test(phone)) {
    return 'Enter a valid Egyptian phone number (e.g. 01012345678).';
  }
  return '';
}

export function validateGender(value) {
  if (!value) return 'Select your gender.';
  return '';
}

export function validateDateOfBirth(value) {
  if (!value) return 'Enter your date of birth.';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Enter a valid date.';
  if (date.getTime() >= Date.now()) return 'Date of birth must be in the past.';
  return '';
}

/**
 * Validates the login form as a whole.
 *
 * @param {{ email: string, password: string }} values
 * @returns {Record<string, string>} Errors keyed by field name; empty when valid.
 */
export function validateLoginForm(values) {
  const errors = {};

  const emailError = validateEmail(values.email);
  if (emailError) errors.email = emailError;

  const passwordError = validatePassword(values.password);
  if (passwordError) errors.password = passwordError;

  return errors;
}

/**
 * Per-field registration validators, used for blur feedback and reused by the
 * form-level check so both paths enforce identical rules.
 */
export const REGISTER_FIELD_VALIDATORS = {
  firstName: (values) => validateName(values.firstName, 'first name'),
  lastName: (values) => validateName(values.lastName, 'last name'),
  email: (values) => validateEmail(values.email),
  phoneNumber: (values) => validatePhoneNumber(values.phoneNumber),
  gender: (values) => validateGender(values.gender),
  dateOfBirth: (values) => validateDateOfBirth(values.dateOfBirth),
  password: (values) => validateNewPassword(values.password),
  confirmPassword: (values) =>
    validatePasswordConfirmation(values.password, values.confirmPassword),
};

/**
 * Validates the registration form as a whole.
 *
 * @param {{ firstName: string, lastName: string, email: string, password: string, confirmPassword: string }} values
 * @returns {Record<string, string>} Errors keyed by field name; empty when valid.
 */
export function validateRegisterForm(values) {
  const errors = {};

  for (const [field, validateField] of Object.entries(REGISTER_FIELD_VALIDATORS)) {
    const message = validateField(values);
    if (message) errors[field] = message;
  }

  return errors;
}

export const MEMBER_CREATE_FIELDS = [
  'firstName',
  'lastName',
  'email',
  'phoneNumber',
  'gender',
  'dateOfBirth',
  'password',
];

export function validateMemberForm(values) {
  const errors = {};

  MEMBER_CREATE_FIELDS.forEach((field) => {
    const message = REGISTER_FIELD_VALIDATORS[field](values);
    if (message) errors[field] = message;
  });

  return errors;
}
