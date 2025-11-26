// src/i18n/fa.ts
import type { Messages } from './en'

export const fa: Messages = {
  // --- Validation & errors ---
  EMAIL_REQUIRED: 'یک آدرس ایمیل وارد کنید',
  EMAIL_INVALID: 'یک ایمیل معتبر وارد کنید',
  USERNAME_REQUIRED: 'یک نام کاربری انتخاب کنید',
  USERNAME_TOO_SHORT: 'نام کاربری باید حداقل ۳ کاراکتر باشد',
  USERNAME_TOO_LONG: 'نام کاربری باید حداکثر ۲۰ کاراکتر باشد',
  USERNAME_INVALID_CHARS: 'حروف نامعتبر. مجاز: a–z 0–9 . _ -',
  USERNAME_ALLOWED_HELP: 'مجاز: a–z، 0–9، نقطه، زیرخط، خط تیره',
  PASSWORD_REQUIRED: 'یک رمز عبور وارد کنید',
  PASSWORD_MISMATCH: 'رمزهای عبور یکسان نیستند',
  PASSWORD_TOO_SHORT: 'رمز عبور باید حداقل ۶ کاراکتر باشد',
  LOGIN_FAILED: 'ورود ناموفق بود.',
  SIGNUP_FAILED: 'ایجاد حساب ناموفق بود.',
  NETWORK_ERROR: 'خطای شبکه. آیا بک‌اند در حال اجراست؟',
  EMAIL_EXISTS: 'این ایمیل قبلاً ثبت شده است',
  USERNAME_EXISTS: 'این نام کاربری قبلاً استفاده شده است',
  ALIAS_REQUIRED: 'برای بازی یک نام مستعار انتخاب کنید',
  ALIAS_SPACES_FORBIDDEN: 'نام مستعار نباید فاصله داشته باشد',
  ALIAS_SPACES_NOT_ALLOWED: 'فاصله مجاز نیست',
  GUEST_FAILED: 'ایجاد کاربر مهمان ناموفق بود.',
  FORGOT_PASSWORD_PLACEHOLDER: 'بازیابی رمز عبور هنوز پیاده‌سازی نشده است.',

  // --- General app ---
  APP_TITLE: 'Storage Room Showdown', // می‌تونی همون انگلیسی نگه داری

  // --- Auth titles ---
  AUTH_LOGIN_TITLE: 'Storage Room Showdown',
  AUTH_SIGNUP_TITLE: 'ایجاد حساب',
  AUTH_GUEST_TITLE: 'بازی بدون حساب',

  AUTH_EMAIL_LABEL_LOGIN: 'آدرس ایمیل',
  AUTH_EMAIL_LABEL_SIGNUP: 'ایمیل',
  AUTH_EMAIL_PLACEHOLDER: 'you@example.com', // یا اگر خواستی فارسیش کن

  AUTH_USERNAME_LABEL: 'نام کاربری',
  AUTH_USERNAME_PLACEHOLDER: 'نام_کاربری_شما',

  AUTH_PASSWORD_LABEL: 'رمز عبور',
  AUTH_PASSWORD_PLACEHOLDER_LOGIN: '••••••••',

  AUTH_REMEMBER_ME: 'مرا به خاطر بسپار',
  AUTH_FORGOT_PASSWORD_LINK: 'رمز عبور را فراموش کرده‌اید؟',

  AUTH_SIGN_IN_BUTTON: 'ورود',
  AUTH_SIGN_IN_WORKING: 'در حال ورود…',

  AUTH_OAUTH_DIVIDER: 'یا ادامه بده با',
  AUTH_OAUTH_GOOGLE: 'گوگل',
  AUTH_OAUTH_42: '۴۲',

  AUTH_NO_ACCOUNT_PROMPT: 'هنوز حساب نداری؟',
  AUTH_NO_ACCOUNT_ACTION: 'ثبت‌نام',
  AUTH_NO_ACCOUNT_ALT_PROMPT: 'نمی‌خواهی حساب بسازی؟',
  AUTH_NO_ACCOUNT_ALT_ACTION: 'بازی کن',

  AUTH_PW1_LABEL: 'رمز عبور',
  AUTH_PW1_PLACEHOLDER: 'یک رمز عبور بساز',
  AUTH_PW2_LABEL: 'تکرار رمز عبور',
  AUTH_PW2_PLACEHOLDER: 'رمز عبور را دوباره بنویس',

  AUTH_SIGNUP_SUBMIT_BUTTON: 'ایجاد حساب',
  AUTH_SIGNUP_WORKING: 'در حال ایجاد حساب…',

  AUTH_BACK_TO_SIGN_IN: 'بازگشت به ورود',

  AUTH_ALIAS_LABEL: 'نام مستعار',
  AUTH_ALIAS_PLACEHOLDER: 'نام مستعار شما',
  AUTH_GUEST_PLAY_BUTTON: 'شروع بازی',
  AUTH_GUEST_JOINING: 'در حال پیوستن…',

  // Dashboard: User summary
  DASHBOARD_AVATAR_ALT: "آواتار",
  DASHBOARD_DEFAULT_USERNAME: "بازیکن",
  DASHBOARD_LOGOUT: "خروج",
  DASHBOARD_LOGOUT_TOOLTIP: "خروج و بازگشت به صفحهٔ ورود",
  DASHBOARD_LOGOUT_CONFIRM: "آیا می‌خواهید خارج شوید و به صفحهٔ ورود برگردید؟",
  DASHBOARD_LOGOUT_FAILED: "خروج ناموفق بود — اما کوکی پاک شد",

  // Dashboard: Sections
  DASHBOARD_LATEST_TOURNAMENT: "آخرین تورنمنت",
  DASHBOARD_RECENT_MATCHES: "بازی‌های اخیر",

  // Dashboard: Create lobby
  DASHBOARD_CREATE_LOBBY: "ایجاد لابی",
  DASHBOARD_LOBBY_CODE_PLACEHOLDER: "کد لابی",
  DASHBOARD_GENERATE_CODE: "تولید کد جدید",
  DASHBOARD_COPY_CODE: "کپی کد",
  DASHBOARD_START_LOBBY: "شروع لابی",
  DASHBOARD_ALERT_NEED_CODE: "ابتدا یک کد لابی تولید کنید",
  DASHBOARD_ALERT_GO_TO_LOBBY: "رفتن به لابی {code}",
  LOBBY_ALREADY_CREATED: "این لابی از قبل وجود دارد!",

  // Dashboard: Join lobby
  DASHBOARD_JOIN_LOBBY: "ورود به لابی",
  DASHBOARD_JOIN_CODE_PLACEHOLDER: "کد را وارد کنید",
  DASHBOARD_JOIN_LOBBY_BTN: "ورود",
  DASHBOARD_JOIN_CODE_INVALID: "یک کد معتبر وارد کنید (۴ تا ۸ کاراکتر)",
  DASHBOARD_ALERT_JOIN_LOBBY: "ورود به لابی {code}",
  LOBBY_DOESNT_EXIST: "این لابی وجود ندارد!",

  // Dashboard: Local play
  DASHBOARD_LOCAL_PLAY: "بازی محلی",
  DASHBOARD_PLAY_TO: "امتیاز نهایی",
  DASHBOARD_DIFFICULTY: "سختی",
  DASHBOARD_DIFFICULTY_EASY: "آسان",
  DASHBOARD_DIFFICULTY_MEDIUM: "متوسط",
  DASHBOARD_DIFFICULTY_HARD: "سخت",
  DASHBOARD_LOCAL_START: "شروع بازی محلی",
  DASHBOARD_LOCAL_ALERT: "شروع بازی محلی → تا {playTo}، سختی {difficulty}",

  // Lobby: Header
  LOBBY_TITLE: "لابی",
  LOBBY_CODE_PREFIX: "کد: {code}",
  LOBBY_NO_CODE: "بدون کد (محلی/توسعه)",

  // Lobby: Buttons / Actions
  LOBBY_COPY_CODE: "کپی کد",
  LOBBY_LEAVE: "خروج",

  // Lobby: Players list
  LOBBY_PLAYERS: "بازیکنان",
  LOBBY_HOST_TAG: "میزبان",

  // Lobby: Settings
  LOBBY_PLAY_TO: "امتیاز نهایی",
  LOBBY_DIFFICULTY: "سختی",
  LOBBY_DIFF_EASY: "آسان",
  LOBBY_DIFF_MEDIUM: "متوسط",
  LOBBY_DIFF_HARD: "سخت",

  // Lobby: Start validation
  LOBBY_NEED_TWO_PLAYERS: "برای شروع حداقل ۲ بازیکن لازم است",
  LOBBY_WAS_CLOSED: "لابی بسته بود بازگشت به داشبورد…",
  PLAYER_GOT_DISCONNECTED: "اتصال شما قطع شد. در حال بازگشت به داشبورد…",

  // User: avatar & alias
  USER_AVATAR_ALT: "آواتار کاربر",
  USER_CHANGE_AVATAR_ARIA: "تغییر آواتار",
  USER_CHANGE_AVATAR_ALERT: "دکمهٔ تغییر آواتار کلیک شد (TODO: اتصال به بک‌اند)",
  USER_DEFAULT_ALIAS: "بازیکن",
  USER_ALIAS_EDIT_TOOLTIP: "ویرایش نام مستعار",
  USER_ALIAS_PLACEHOLDER_NEW: "نام مستعار جدید",
  USER_ALIAS_SAVE: "ذخیره",
  USER_ALIAS_CANCEL: "انصراف",
  USER_ALIAS_EMPTY_ERROR: "نام مستعار نمی‌تواند خالی باشد",

  // User: actions
  USER_CHANGE_PASSWORD_BUTTON: "تغییر رمز عبور",
  USER_DELETE_MY_ACCOUNT_BUTTON: "حذف حساب کاربری من",

  // User: password section
  USER_PW_SECTION_TITLE: "تغییر رمز عبور",
  USER_PASSWORD_CURRENT_PLACEHOLDER: "رمز عبور فعلی",
  USER_PASSWORD_NEW_PLACEHOLDER: "رمز عبور جدید",
  USER_PASSWORD_NEW_REPEAT_PLACEHOLDER: "تکرار رمز عبور جدید",
  USER_PASSWORD_UPDATE_BUTTON: "به‌روزرسانی رمز عبور",
  USER_PASSWORD_MISMATCH_ERROR: "رمزهای عبور یکسان نیستند",
  USER_PASSWORD_UPDATED_MOCK: "رمز عبور به‌روزرسانی شد (آزمایشی)",

  // User: delete account section
  USER_DELETE_SECTION_TITLE: "حذف حساب",
  USER_DELETE_WARN_TEXT: "این عمل دائمی است. تمام داده‌ها و تاریخچهٔ شما حذف خواهد شد.",
  USER_DELETE_CONFIRM_PLACEHOLDER: "برای تأیید DELETE را بنویسید",
  USER_DELETE_CONFIRM_BUTTON: "حذف حساب",
  USER_DELETE_CONFIRM_ERROR: "برای تأیید DELETE را بنویسید",
  USER_DELETE_REQUESTED_MOCK: "درخواست حذف حساب ارسال شد (آزمایشی)",

  // User: history section
  USER_HISTORY_SECTION_TITLE: "کل تاریخچهٔ بازی‌ها و تورنمنت‌ها",
  USER_HISTORY_HEADER_DATE: "تاریخ",
  USER_HISTORY_HEADER_TYPE: "نوع",
  USER_HISTORY_HEADER_OPP_OR_TOURNAMENT: "حریف / تورنمنت",
  USER_HISTORY_HEADER_RESULT: "نتیجه",
  USER_HISTORY_TYPE_MATCH: "بازی",
  USER_HISTORY_TYPE_TOURNAMENT: "تورنمنت",

  // ...
  LANGUAGE_LABEL: 'زبان',
  LANGUAGE_EN: 'English',
  LANGUAGE_PT: 'Português',
  LANGUAGE_FA: 'فارسی',
}
