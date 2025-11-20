// src/i18n/en.ts
export const en = {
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

  APP_TITLE: 'Storage Room Showdown',

  AUTH_LOGIN_TITLE: 'Storage Room Showdown',
  AUTH_SIGNUP_TITLE: 'Create Account',
  AUTH_GUEST_TITLE: 'Play without account',

  AUTH_EMAIL_LABEL_LOGIN: 'Email Address',
  AUTH_EMAIL_LABEL_SIGNUP: 'Email',
  AUTH_EMAIL_PLACEHOLDER: 'you@example.com',

  AUTH_USERNAME_LABEL: 'Username',
  AUTH_USERNAME_PLACEHOLDER: 'your_username',

  AUTH_PASSWORD_LABEL: 'Password',
  AUTH_PASSWORD_PLACEHOLDER_LOGIN: '••••••••',

  AUTH_REMEMBER_ME: 'Remember me',
  AUTH_FORGOT_PASSWORD_LINK: 'Forgot password?',

  AUTH_SIGN_IN_BUTTON: 'Sign In',
  AUTH_SIGN_IN_WORKING: 'Signing in…',

  AUTH_OAUTH_DIVIDER: 'or continue with',
  AUTH_OAUTH_GOOGLE: 'Google',
  AUTH_OAUTH_42: '42',

  AUTH_NO_ACCOUNT_PROMPT: "Don't have an account?",
  AUTH_NO_ACCOUNT_ACTION: 'Sign up',
  AUTH_NO_ACCOUNT_ALT_PROMPT: 'Don’t want an account?',
  AUTH_NO_ACCOUNT_ALT_ACTION: 'Play',

  AUTH_PW1_LABEL: 'Password',
  AUTH_PW1_PLACEHOLDER: 'Create a password',
  AUTH_PW2_LABEL: 'Re-type password',
  AUTH_PW2_PLACEHOLDER: 'Re-type password',

  AUTH_SIGNUP_SUBMIT_BUTTON: 'Create account',
  AUTH_SIGNUP_WORKING: 'Creating account…',

  AUTH_BACK_TO_SIGN_IN: 'Back to sign in',

  AUTH_ALIAS_LABEL: 'Alias',
  AUTH_ALIAS_PLACEHOLDER: 'Your alias',
  AUTH_GUEST_PLAY_BUTTON: 'Play',
  AUTH_GUEST_JOINING: 'Joining…',

  // plus the dashboard / lobby / user keys we listed before

  LANGUAGE_LABEL: 'Language',
  LANGUAGE_EN: 'English',
  LANGUAGE_PT: 'Portuguese',
} as const;

// Keys are the same for all languages:
export type MessageKey = keyof typeof en;

// For any language, values are just strings, not specific literals
export type Messages = { [K in MessageKey]: string };
