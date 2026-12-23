import { Link } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import { ROLE_HOME } from '../utils/constants';
import BrandMark from '../Components/common/BrandMark';

function NotFound() {
  const { isAuthenticated, role } = useAuth();
  const destination = isAuthenticated ? (ROLE_HOME[role] ?? '/') : '/';

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-surface-base px-4 py-16 text-center">
      <BrandMark />

      <p className="mt-10 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-primary">
        Error 404
      </p>
      <h1 className="mt-3 font-display text-3xl font-semibold text-text-high sm:text-4xl">
        This page does not exist
      </h1>
      <p className="mt-3 max-w-md text-sm leading-6 text-text-muted">
        The address may be mistyped, or the page may have moved. Use the navigation to get back on
        track.
      </p>

      <Link
        to={destination}
        className="mt-8 rounded bg-primary px-5 py-3 font-mono text-xs font-semibold uppercase tracking-[0.1em] text-on-primary transition-colors hover:bg-primary-hover"
      >
        {isAuthenticated ? 'Back to console' : 'Back to home'}
      </Link>
    </div>
  );
}

export default NotFound;
