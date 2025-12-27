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
  PASSWORD_TOO_SHORT: 'Password must be at least 8 characters',
  PASSWORD_TOO_BIG: 'Password must have maximum 72 characters',
  PASSWORD_INVALID: 'Password must contain only standard keyboard characters',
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
  AUTH_GUEST_TITLE: 'Play without an account',

  AUTH_EMAIL_LABEL_LOGIN: 'Email Address',
  AUTH_EMAIL_LABEL_SIGNUP: 'Email',
  AUTH_EMAIL_PLACEHOLDER: 'user@example.com',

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

	// Signup

	AUTH_SIGNUP_SUBTITLE: 'Signing up with',
	AUTH_SIGNUP_CARD: 'Create Account',
	AUTH_SIGNUP_USERNAME: 'Username',
	AUTH_SIGNUP_USERNAME_PLACEHOLDER: 'your_username',
	AUTH_SIGNUP_EMAIL: 'Email',
	AUTH_SIGNUP_EMAIL_PLACEHOLDER: 'user@example.com',
	AUTH_SIGNUP_PASSWORD: 'Password',
	AUTH_SIGNUP_PASSWORD_PLACEHOLDER: 'Create a password',
	AUTH_SIGNUP_CONFIRM_PASSWORD: 'Re-type password',
	AUTH_INITIAL_CONFIRM: 'I agree to the ',
	AUTH_MIDDLE_CONFIRM: ' and the ',
	AUTH_FAILED_CONFIRM: 'You must agree to the Terms of Service and Privacy Policy',
	AUTH_CREATING_ACCOUNT: 'Creating account...',

	TERMS_OF_SERVICE: 'Terms of Service',
	PRIVACY_POLICY: 'Privacy Policy',

  // Dashboard: User summary
  DASHBOARD_AVATAR_ALT: "Avatar",
  DASHBOARD_DEFAULT_USERNAME: "PlayerOne",
  DASHBOARD_LOGOUT: "Logout",
  DASHBOARD_LOGOUT_TOOLTIP: "Log out and return to login",
  DASHBOARD_LOGOUT_CONFIRM: "Log out and return to login?",
  DASHBOARD_LOGOUT_FAILED: "Logout failed — but clearing cookie anyway",
  DASHBOARD_LOADING_GENERIC: 'Loading…',
  DASHBOARD_TOURNAMENTS_EMPTY: 'No tournaments yet.',
  DASHBOARD_MATCHES_EMPTY: 'No matches yet.',
  DASHBOARD_TOURNAMENTS_ERROR: 'Failed to load tournaments.',
  DASHBOARD_MATCHES_ERROR: 'Failed to load matches.',
  DASHBOARD_MATCH_VS_PREFIX: 'vs. {opponent}',
  DASHBOARD_CHIP_W: 'W {count}',
  DASHBOARD_CHIP_L: 'L {count}',

  // Dashboard: Sections
  DASHBOARD_LATEST_TOURNAMENT: "Latest tournament",
  DASHBOARD_RECENT_MATCHES: "Recent matches",

  // Dashboard: Create lobby
  DASHBOARD_CREATE_LOBBY: "Create a lobby",
  DASHBOARD_LOBBY_CODE_PLACEHOLDER: "Lobby code",
  DASHBOARD_GENERATE_CODE: "Generate new code",
  DASHBOARD_COPY_CODE: "Copy code",
  DASHBOARD_START_LOBBY: "Start lobby",
  DASHBOARD_ALERT_NEED_CODE: "Generate a lobby code first",
  DASHBOARD_ALERT_GO_TO_LOBBY: "Go to lobby {code}",

  // Dashboard: Join lobby
  DASHBOARD_JOIN_LOBBY: "Join a lobby",
  DASHBOARD_JOIN_CODE_PLACEHOLDER: "Enter code",
  DASHBOARD_JOIN_LOBBY_BTN: "Join lobby",
  DASHBOARD_JOIN_CODE_INVALID: "Enter a valid code (4–8 chars)",
  DASHBOARD_ALERT_JOIN_LOBBY: "Join lobby {code}",
  LOBBY_ALREADY_CREATED: "This lobby already exists!",
  LOBBY_DOESNT_EXIST: "This lobby doesn't exist!",
  LOBBY_ALERT_ALREADY_IN_TOURNAMENT: "This lobby is already in the middle of a tournament!",
  USER_ALREADY_IN_LOBBY: "Your user is already being used to play in a lobby!",

  // Dashboard: Local play
  DASHBOARD_LOCAL_PLAY: "Local play",
  DASHBOARD_PLAY_TO: "Play to",
  DASHBOARD_DIFFICULTY: "Difficulty",
  DASHBOARD_DIFFICULTY_EASY: "Easy",
  DASHBOARD_DIFFICULTY_MEDIUM: "Medium",
  DASHBOARD_DIFFICULTY_HARD: "Hard",
  DASHBOARD_LOCAL_START: "Start local match",
  DASHBOARD_LOCAL_ALERT: "Start local match → to {playTo}, difficulty {difficulty}",

  // Lobby: Header
  LOBBY_TITLE: "Lobby",
  LOBBY_CODE_PREFIX: "Code: {code}",
  LOBBY_NO_CODE: "No code (local/dev)",

  // Lobby: Buttons / Actions
  LOBBY_COPY_CODE: "Copy code",
  LOBBY_LEAVE: "Leave",
  LOBBY_ALERT_LEAVE: "If you go back, you will leave the lobby. Do you want to proceed?",
  LOBBY_ALERT_DESTROY: "If you go back, you will close the lobby. Do you want to proceed?",

  // Lobby: Players list
  LOBBY_PLAYERS: "Players",
  LOBBY_HOST_TAG: "HOST",

  // Lobby: Settings
  LOBBY_PLAY_TO: "Play to",
  LOBBY_DIFFICULTY: "Difficulty",
  LOBBY_DIFF_EASY: "Easy",
  LOBBY_DIFF_MEDIUM: "Medium",
  LOBBY_DIFF_HARD: "Hard",

  // Lobby: Start validation
  LOBBY_NEED_TWO_PLAYERS: "Need at least 2 players to start",
  LOBBY_WAS_CLOSED: "Lobby was closed. Returning to dashboard…",
  PLAYER_GOT_DISCONNECTED: "You got disconnected. Returning to dashboard…",
  LOBBY_ALERT_INVALID_PLAYER_NUMBER: "Invalid number of players! The tournament must have 2, 4, 8 or 16 players!",

  //Tournament Brackets
  SEMI_FINALS: "Semi-finals",
  FINALS: "Finals",
  TOURNAMENT_BRACKET: "Tournament bracket",
  STARTING: "Starting…",
  OTHER_DISCONNECTED_BRACKETS_WARNING: "disconnected. Game won automatically!",
  MATCHES_OF_ROUND: "Matches of round ",
  STARTING_IN: " starting in",
  TOURNAMENT_BRACKET_WAITING: "Waiting for tournament data...",

  //Game
  ALERT_OTHER_DISCONNECTED_WON_AUTOMATICALLY: "The opponent disconnected. You won this match automatically! Going to the brackets page…",

  // User: avatar & alias
  USER_AVATAR_ALT: "User avatar",
  USER_AVATAR_CHANGE: "Change avatar",
  USER_DEFAULT_ALIAS: "PlayerOne",
  USER_AVATAR_MODAL_TITLE: "Change Avatar",
  USER_AVATAR_MODAL_CLOSE: "Close",
  USER_AVATAR_MODAL_DESC: "Upload avatar from user's computer or remove avatar to set it back to the default",
  USER_AVATAR_MODAL_PLACEHOLDER: "Upload image",
  USER_AVATAR_MODAL_REMOVE: "Remove Avatar",
  USER_AVATAR_MODAL_UPLOAD: "Upload",
  USER_AVATAR_MODAL_CHOOSE_FILE: "Choose file",
  USER_AVATAR_MODAL_NO_FILE: "Please select a file to upload",
  USER_AVATAR_MODAL_ERROR: "Failed to upload avatar",
  USER_AVATAR_MODAL_ERROR_TOO_BIG: "Image too big, maximum limit is 5MB",
  USER_AVATAR_MODAL_DELETE_ERROR: "Delete avatar failed",

  USER_ALIAS_EDIT_BUTTON: 'Edit alias',
  USER_ALIAS_MODAL_TITLE: 'Set display alias',
  USER_ALIAS_MODAL_DESC: 'This name is optional and can be shown next to your username in games and leaderboards. Leave it empty to remove your alias.',
  USER_ALIAS_MODAL_PLACEHOLDER: 'CoolNickname',
  USER_ALIAS_MODAL_CANCEL: 'Cancel',
  USER_ALIAS_MODAL_SAVE: 'Save',
  USER_ALIAS_MODAL_ERROR: 'Failed to update alias.',

  // User: actions (buttons in the header row)
  USER_PW_SECTION_TITLE: "Change password",
  USER_DELETE_SECTION_TITLE: "Delete account",

  // User: password section
  USER_PASSWORD_CURRENT_PLACEHOLDER: "Current password",
  USER_PASSWORD_NEW_PLACEHOLDER: "New password",
  USER_PASSWORD_NEW_REPEAT_PLACEHOLDER: "Re-type new password",
  USER_PASSWORD_UPDATE_BUTTON: "Update password",
  USER_PASSWORD_MISMATCH_ERROR: "Passwords do not match",
  USER_PASSWORD_UPDATED_MOCK: "Password updated (mock)",

  // User: delete account section
  USER_DELETE_WARN_TEXT: "This action is permanent. Your data and history will be removed.",
  USER_DELETE_CONFIRM_PLACEHOLDER: "Type DELETE to confirm",
  USER_DELETE_ACCOUNT: "Delete account",
  USER_DELETE_CONFIRM_ALERT: "Type DELETE to confirm",
  USER_DELETE_REQUESTED_MOCK: "Account deletion requested (mock)",

  // User: history section
  USER_HISTORY_TITLE: "Full game & tournament history",
  USER_HISTORY_COL_DATE: "Date",
  USER_HISTORY_COL_TOURNAMENT: "Tournament",
  USER_HISTORY_COL_OPPONENT: "Opponent",
  USER_HISTORY_COL_RESULT: "Result",
  USER_HISTORY_LOADING: "Loading history…",
  USER_HISTORY_EMPTY: "No matches yet.",
  USER_HISTORY_ERROR: "Failed to load history.",

	USER_SETTINGS_TITLE: "Change user settings",
	USER_USERNAME_SECTION_TITLE: "Change username",
	USER_USERNAME_UPDATE_BUTTON: "Update username",
	USER_USERNAME_EMPTY_ERROR: "Please enter a username",
	USER_USERNAME_UPDATED: "Username updated successfully",
  USER_USERNAME_UPDATE_INCORRECT: "Username already exists",
	USER_USERNAME_UPDATE_ERROR: "Failed to update username",

	USER_PASSWORD_UPDATED: "Password updated successfully",
	USER_PASSWORD_UPDATE_ERROR: "Failed to update password",
  USER_PASSWORD_UPDATE_INCORRECT: "Current password is incorrect",
	USER_PASSWORD_TOO_SHORT: "Password must be at least 8 characters",

	USER_2FA_REQUIRED: "Two-factor authentication required",
	USER_2FA_PASSWORD_ACTION: "Please verify your identity to update the password",

	COMMON_CLOSE: "Close",

	USER_INFO_SECTION_TITLE: "Account details",
	USER_INFO_EMAIL: "Email",
	USER_INFO_ID: "Username",
	USER_INFO_CREATED: "Account created on",
	USER_INFO_2FA: "Two-factor Authentication",

	USER_2FA_DISABLE_BUTTON: "Disable 2FA",
	USER_2FA_ENABLE_BUTTON: "Enable 2FA",
	USER_2FA_DISABLE_CONFIRM: "Are you sure you want to disable two-factor authentication?",
	USER_2FA_DISABLE_MODAL_TITLE: "Disable Two-Factor Authentication",
	USER_2FA_DISABLE_MODAL_DESC: "Enter your 2FA code to confirm disabling two-factor authentication.",
	USER_2FA_DISABLE_FAILED: "Failed to disable 2FA.",
	USER_2FA_DISABLED: "Two-factor authentication has been disabled.",
	USER_2FA_STATUS_ENABLED: "Enabled",
	USER_2FA_STATUS_DISABLED: "Disabled",

	MODAL_2FA_SETUP_TITLE: "Secure your account",
	MODAL_2FA_SETUP_DESC: "Add two-factor authentication for extra protection. It only takes a moment.",
	MODAL_2FA_SETUP_ENABLE: "Enable 2FA",
	MODAL_2FA_SETUP_SKIP: "Skip for now",
	MODAL_2FA_SETUP_GENERATING: "Generating...",
	MODAL_2FA_SETUP_HINT: "Open your authenticator app and scan the QR code.",
	MODAL_2FA_SETUP_VERIFY_ACTIVATE: "Verify & activate",
	MODAL_2FA_SETUP_ENABLE_FAILED: "Failed to enable 2FA",
	MODAL_2FA_NETWORK_ERROR: "Network error",

	MODAL_2FA_TITLE: "Two-Factor Authentication",
	MODAL_2FA_DESCRIPTION: "Enter the 6-digit code from your authenticator app.",
	MODAL_2FA_PLACEHOLDER: "Enter 6-digit code",
	MODAL_2FA_VERIFY: "Verify",
	MODAL_2FA_VERIFYING: "Verifying...",
	MODAL_2FA_CANCEL: "Cancel",
	MODAL_2FA_INVALID_CODE: "Enter a valid 6-digit code.",
	MODAL_2FA_GENERIC_ERROR: "Invalid code",

  // Friends
  FRIENDS_TITLE: 'Friends',
  FRIENDS_SEARCH_PLACEHOLDER: 'Search username…',
  FRIENDS_SEARCH_TAB: 'Search',
  FRIENDS_SECTION_REQUESTS: 'Requests',
  FRIENDS_ONLINE_LABEL: 'Online',
  FRIENDS_OFFLINE_LABEL: 'Offline',
  FRIENDS_RECEIVED_TITLE: 'Received Requests',
  FRIENDS_SENT_TITLE: 'Sent Requests',
  FRIENDS_LOADING: 'Loading…',
  FRIENDS_ERROR_REQUESTS: 'Error loading requests',
  FRIENDS_ERROR_FRIENDS: 'Error loading friends',
  FRIENDS_EMPTY_RECEIVED: 'No received requests',
  FRIENDS_EMPTY_SENT: 'No sent requests',
  FRIENDS_EMPTY_FRIENDS: 'No friends yet',
  FRIENDS_ACCEPT: 'Accept request',
  FRIENDS_DECLINE: 'Decline request',
  FRIENDS_CANCEL: 'Cancel request',
  FRIENDS_REMOVE: 'Remove friend',
  FRIENDS_SEARCHING: 'Searching…',
  FRIENDS_SEARCH_ERROR: 'Search error',
  FRIENDS_SEARCH_EMPTY: 'No users found',
  FRIENDS_SEND_REQUEST: 'Send friend request',
  FRIENDS_ALREADY_FRIENDS: 'Already friends',
  FRIENDS_PENDING_REQUEST: 'Pending friend request',
  FRIENDS_SEND_FAILED: 'Unable to send request',
  FRIENDS_REQUEST_SENT: 'Sent',

  // Confirm modals
  COMMON_CONFIRM: "Confirm",
  COMMON_CANCEL: "Cancel",
  BRAND_LEAVE_GAME_TITLE: "Leave game?",
  BRAND_LEAVE_GAME_BODY: "Going back to the dashboard counts as a loss.",
  BRAND_LEAVE_GAME_CONFIRM: "Leave and forfeit",
  BRAND_LEAVE_LOCAL_TITLE: "Leave the game?",
  BRAND_LEAVE_LOCAL_BODY: "Going back to the dashboard will end this local game.",
  BRAND_LEAVE_LOCAL_CONFIRM: "End game and leave",
  BRAND_LEAVE_TOUR_BRACKETS_TITLE: "Leave the tournament?",
  BRAND_LEAVE_TOUR_BRACKETS_BODY: "Going back to the dashboard counts as a loss.",
  BRAND_LEAVE_TOUR_BRACKETS_CONFIRM: "Leave and forfeit",
  BRAND_LEAVE_TOUR_BRACKETS_DONE_TITLE: "Leave the tournament?",
  BRAND_LEAVE_TOUR_BRACKETS_DONE_BODY: "Go back to the dashboard?",
  BRAND_LEAVE_TOUR_BRACKETS_DONE_CONFIRM: "Leave",

  BRAND_LEAVE_LOBBY_TITLE_HOST: "Destroy lobby?",
  BRAND_LEAVE_LOBBY_TITLE_GUEST: "Leave lobby?",
  BRAND_LEAVE_LOBBY_BODY_HOST: "You are the host. Leaving will destroy the lobby for everyone.",
  BRAND_LEAVE_LOBBY_BODY_GUEST: "You are about to leave the lobby.",
  BRAND_LEAVE_LOBBY_CONFIRM_HOST: "Destroy lobby",
  BRAND_LEAVE_LOBBY_CONFIRM_GUEST: "Leave lobby",

  // plus the dashboard / lobby / user keys we listed before

  LANGUAGE_LABEL: 'Language',
  LANGUAGE_EN: 'English',
  LANGUAGE_PT: 'Português',
  LANGUAGE_FA: 'فارسی',

} as const;

// Keys are the same for all languages:
export type MessageKey = keyof typeof en;

// For any language, values are just strings, not specific literals
export type Messages = { [K in MessageKey]: string };
