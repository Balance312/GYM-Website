import { Link } from 'react-router-dom';
import BrandMark from './BrandMark';

function Footer() {
  return (
    <footer className="border-t border-line-subtle bg-surface-ground">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-6 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <div>
          <BrandMark />
          <p className="mt-3 max-w-sm text-sm leading-6 text-text-muted">
            Operations console for gym staff, trainers, and members.
          </p>
        </div>

        <nav className="flex flex-wrap gap-x-6 gap-y-2" aria-label="Footer navigation">
          <Link to="/plans" className="text-sm text-text-muted hover:text-text-default">
            Membership plans
          </Link>
          <Link to="/about" className="text-sm text-text-muted hover:text-text-default">
            About
          </Link>
          <Link to="/contact" className="text-sm text-text-muted hover:text-text-default">
            Contact
          </Link>
          <Link to="/login" className="text-sm text-text-muted hover:text-text-default">
            Sign in
          </Link>
        </nav>
      </div>
    </footer>
  );
}

export default Footer;
