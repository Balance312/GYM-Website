/**
 * Login route. Composes the page heading and the login form inside AuthLayout.
 */
import { Link } from 'react-router-dom';
import BrandMark from '../../Components/common/BrandMark';
import LoginForm from '../../Components/auth/LoginForm';

function Login() {
  return (
    <div className="w-full max-w-[400px]">
      <div className="mb-10 lg:hidden">
        <BrandMark />
      </div>

      <header>
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-text-muted">
          Account access
        </p>
        <h1 className="mt-2 font-display text-[28px] font-semibold leading-9 text-text-high sm:text-[32px] sm:leading-10">
          Sign in
        </h1>
        <p className="mt-2 text-sm leading-6 text-text-muted">
          Enter your account details to continue to the gym console.
        </p>
      </header>

      <div className="mt-8">
        <LoginForm />
      </div>

      <p className="mt-6 text-sm text-text-muted">
        New to the gym?{' '}
        <Link
          to="/register"
          className="font-medium text-primary underline-offset-4 hover:text-primary-hover hover:underline"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}

export default Login;
