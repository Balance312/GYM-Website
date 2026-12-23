/**
 * Password input with an accessible visibility toggle.
 * The toggle label distinguishes the field when several password inputs
 * appear on the same form (e.g. "Show confirmation password").
 */
import { forwardRef, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import Input from '../ui/Input';

const PasswordField = forwardRef(function PasswordField(
  { toggleLabel = 'password', ...props },
  ref,
) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <Input
      ref={ref}
      type={isVisible ? 'text' : 'password'}
      trailing={
        <button
          type="button"
          onClick={() => setIsVisible((visible) => !visible)}
          aria-label={`${isVisible ? 'Hide' : 'Show'} ${toggleLabel}`}
          aria-pressed={isVisible}
          className="flex size-9 items-center justify-center rounded text-text-muted transition-colors duration-150 hover:text-text-default"
        >
          {isVisible ? (
            <EyeOff className="size-4" aria-hidden="true" />
          ) : (
            <Eye className="size-4" aria-hidden="true" />
          )}
        </button>
      }
      {...props}
    />
  );
});

export default PasswordField;
