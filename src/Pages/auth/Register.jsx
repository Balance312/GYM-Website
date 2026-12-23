/**
 * Registration route for new members, composed inside the shared AuthLayout.
 */
import { Link } from 'react-router-dom';
import BrandMark from '../../Components/common/BrandMark';
import RegisterForm from '../../Components/auth/RegisterForm';

function Register() {
  return (
    <div className="w-full max-w-[440px]">
      <div className="mb-10 lg:hidden">
        <BrandMark />
      </div>

      <header>
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-text-muted">
          New account
        </p>
        <h1 className="mt-2 font-display text-[28px] font-semibold leading-9 text-text-high sm:text-[32px] sm:leading-10">
          Create your account
        </h1>
        <p className="mt-2 text-sm leading-6 text-text-muted">
          Register to manage your membership, sessions, and training records.
        </p>
      </header>

      <div className="mt-8">
        <RegisterForm />
      </div>

      <p className="mt-6 text-sm text-text-muted">
        Already have an account?{' '}
        <Link
          to="/login"
          className="font-medium text-primary underline-offset-4 hover:text-primary-hover hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}

export default Register;
