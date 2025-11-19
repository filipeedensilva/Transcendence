// Centralized message constants for auth flows
// Keep short, user-facing text here for future i18n.
export const MESSAGES = {
  EMAIL_REQUIRED: 'Enter an email address',
  EMAIL_INVALID: 'Enter a valid email address',
  USERNAME_REQUIRED: 'Choose a username',
  USERNAME_TOO_SHORT: 'Username must be at least 3 characters',
  USERNAME_TOO_LONG: 'Username must be at most 20 characters',
  USERNAME_INVALID_CHARS: 'Username contains invalid characters. Allowed: a–z 0–9 . _ -',
  USERNAME_ALLOWED_HELP: 'Allowed: a–z, 0–9, dot, underscore, hyphen',
  PASSWORD_REQUIRED: 'Enter a password',
  PASSWORD_MISMATCH: 'Passwords do not match',
  PASSWORD_TOO_SHORT: 'Password must be at least 6 characters',
  LOGIN_FAILED: 'Login failed.',
  SIGNUP_FAILED: 'Signup failed.',
  NETWORK_ERROR: 'Network error. Is the backend running?',
  EMAIL_EXISTS: 'Email already exists',
  USERNAME_EXISTS: 'Username already exists',
  ALIAS_REQUIRED: 'Pick an alias to play',
  ALIAS_SPACES_FORBIDDEN: 'Alias cannot contain spaces',
  ALIAS_SPACES_NOT_ALLOWED: 'Spaces are not allowed',
  GUEST_FAILED: 'Could not create guest.',
  FORGOT_PASSWORD_PLACEHOLDER: 'Forgot password flow not implemented yet.',
};

export type MessageKey = keyof typeof MESSAGES;
