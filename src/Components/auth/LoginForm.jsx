import { useRef, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import Button from '../ui/Button';
import Input from '../ui/Input';
import PasswordField from './PasswordField';
import FeedbackBanner from '../common/FeedbackBanner';
import { ApiError } from '../../services/api';
import useAuth from '../../hooks/useAuth';
import { ROLE_HOME } from '../../utils/constants';
import { validateEmail, validateLoginForm, validatePassword } from '../../utils/validators';

const INITIAL_VALUES = { email: '', password: '' };

function LoginForm() {
  const { signIn, isAuthenticated, role } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [values, setValues] = useState(INITIAL_VALUES);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const emailRef = useRef(null);
  const passwordRef = useRef(null);
  const fieldRefs = { email: emailRef, password: passwordRef };

  if (isAuthenticated) {
    return <Navigate to={ROLE_HOME[role] ?? '/'} replace />;
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => (previous[name] ? { ...previous, [name]: undefined } : previous));
    setFormError('');
  }

  function handleBlur(event) {
    const { name, value } = event.target;
    const message = name === 'email' ? validateEmail(value) : validatePassword(value);
    setErrors((previous) => ({ ...previous, [name]: message }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError('');

    const nextErrors = validateLoginForm(values);
    setErrors(nextErrors);

    const firstInvalidField = ['email', 'password'].find((field) => nextErrors[field]);
    if (firstInvalidField) {
      fieldRefs[firstInvalidField].current?.focus();
      return;
    }

    setIsSubmitting(true);
    try {
      const session = await signIn({ email: values.email.trim(), password: values.password });
      const destination = location.state?.from ?? ROLE_HOME[session.role] ?? '/';
      navigate(destination, { replace: true });
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.fieldErrors) {
          setErrors((previous) => ({ ...previous, ...error.fieldErrors }));
          const firstServerField = ['email', 'password'].find((field) => error.fieldErrors[field]);
          if (firstServerField) fieldRefs[firstServerField].current?.focus();
        } else if (error.status === 401) {
          setFormError('Incorrect email or password. Check your details and try again.');
        } else if (error.status === 403) {
          setFormError(error.message);
        } else {
          setFormError(error.message);
        }
      } else {
        setFormError('The sign-in request was interrupted. Try again.');
      }
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {formError && <FeedbackBanner variant="error">{formError}</FeedbackBanner>}

      <Input
        ref={emailRef}
        id="login-email"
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
        required
        disabled={isSubmitting}
      />

      <PasswordField
        ref={passwordRef}
        id="login-password"
        label="Password"
        name="password"
        autoComplete="current-password"
        placeholder="Enter your password"
        value={values.password}
        onChange={handleChange}
        onBlur={handleBlur}
        error={errors.password}
        required
        disabled={isSubmitting}
      />

      <div className="pt-1">
        <Button type="submit" className="w-full" isLoading={isSubmitting}>
          {isSubmitting ? 'Signing in…' : 'Sign in'}
        </Button>
      </div>

      <p className="text-[13px] leading-5 text-text-muted">
        Access is managed by your gym administrator. Contact them if you cannot sign in.
      </p>
    </form>
  );
}

export default LoginForm;
