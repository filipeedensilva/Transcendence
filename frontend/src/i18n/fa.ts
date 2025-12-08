import type { Messages } from './en'

export const fa: Messages = {
  // --- Validation & errors ---
  EMAIL_REQUIRED: 'یک آدرس ایمیل وارد کنید',
  EMAIL_INVALID: 'ایمیل معتبر نیست',
  USERNAME_REQUIRED: 'یک نام کاربری انتخاب کنید',
  USERNAME_TOO_SHORT: 'نام کاربری باید حداقل ۳ کاراکتر باشد',
  USERNAME_TOO_LONG: 'نام کاربری باید حداکثر ۲۰ کاراکتر باشد',
  USERNAME_INVALID_CHARS: 'کاراکترهای نامعتبر. مجاز: a–z 0–9 . _ -',
  USERNAME_ALLOWED_HELP: 'مجاز: a–z، 0–9، نقطه، زیرخط و خط تیره',
  PASSWORD_REQUIRED: 'یک رمز عبور وارد کنید',
  PASSWORD_MISMATCH: 'رمزهای عبور یکسان نیستند',
  PASSWORD_TOO_SHORT: 'رمز عبور باید حداقل ۸ کاراکتر باشد',
  PASSWORD_TOO_BIG: 'رمز عبور باید حداکثر ۷۲ کاراکتر باشد',
  PASSWORD_INVALID: 'رمز عبور باید فقط شامل کاراکترهای استاندارد صفحه‌کلید باشد',
  LOGIN_FAILED: 'ورود ناموفق بود.',
  SIGNUP_FAILED: 'ایجاد حساب ناموفق بود.',
  NETWORK_ERROR: 'خطای شبکه. آیا سرور فعال است؟',
  EMAIL_EXISTS: 'این ایمیل قبلاً ثبت شده است',
  USERNAME_EXISTS: 'این نام کاربری قبلاً استفاده شده است',
  ALIAS_REQUIRED: 'برای بازی یک نام مستعار انتخاب کنید',
  ALIAS_SPACES_FORBIDDEN: 'نام مستعار نباید فاصله داشته باشد',
  ALIAS_SPACES_NOT_ALLOWED: 'فاصله مجاز نیست',
  GUEST_FAILED: 'ایجاد کاربر مهمان ناموفق بود.',
  FORGOT_PASSWORD_PLACEHOLDER: 'بازیابی رمز عبور هنوز پیاده‌سازی نشده است.',

  // --- General ---
  APP_TITLE: 'Storage Room Showdown',

  // --- Auth titles ---
  AUTH_LOGIN_TITLE: 'Storage Room Showdown',
  AUTH_SIGNUP_TITLE: 'ایجاد حساب',
  AUTH_GUEST_TITLE: 'بازی بدون حساب',

  AUTH_EMAIL_LABEL_LOGIN: 'آدرس ایمیل',
  AUTH_EMAIL_LABEL_SIGNUP: 'ایمیل',
  AUTH_EMAIL_PLACEHOLDER: 'you@example.com',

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
  AUTH_PW1_PLACEHOLDER: 'رمز عبور جدید',
  AUTH_PW2_LABEL: 'تکرار رمز عبور',
  AUTH_PW2_PLACEHOLDER: 'رمز عبور را دوباره وارد کن',

  AUTH_SIGNUP_SUBMIT_BUTTON: 'ایجاد حساب',
  AUTH_SIGNUP_WORKING: 'در حال ایجاد حساب…',

  AUTH_BACK_TO_SIGN_IN: 'بازگشت به ورود',

  AUTH_ALIAS_LABEL: 'نام مستعار',
  AUTH_ALIAS_PLACEHOLDER: 'نام مستعار شما',
  AUTH_GUEST_PLAY_BUTTON: 'بازی',
  AUTH_GUEST_JOINING: 'در حال ورود…',

  // --- Dashboard ---
  DASHBOARD_AVATAR_ALT: "آواتار",
  DASHBOARD_DEFAULT_USERNAME: "بازیکن",
  DASHBOARD_LOGOUT: "خروج",
  DASHBOARD_LOGOUT_TOOLTIP: "خروج و بازگشت به صفحهٔ ورود",
  DASHBOARD_LOGOUT_CONFIRM: "آیا می‌خواهید خارج شوید؟",
  DASHBOARD_LOGOUT_FAILED: "خروج ناموفق بود — اما کوکی پاک شد",
  DASHBOARD_LOADING_GENERIC: 'در حال بارگذاری…',
  DASHBOARD_TOURNAMENTS_EMPTY: 'هنوز هیچ تورنمنتی نداری.',
  DASHBOARD_MATCHES_EMPTY: 'هنوز هیچ بازی‌ای انجام نداده‌ای.',
  DASHBOARD_TOURNAMENTS_ERROR: 'بارگذاری تورنمنت‌ها ناموفق بود.',
  DASHBOARD_MATCHES_ERROR: 'بارگذاری بازی‌ها ناموفق بود.',
  DASHBOARD_MATCH_VS_PREFIX: 'در برابر {opponent}',
  DASHBOARD_CHIP_W: '{count} برد',
  DASHBOARD_CHIP_L: '{count} باخت',

  DASHBOARD_LATEST_TOURNAMENT: "آخرین تورنمنت",
  DASHBOARD_RECENT_MATCHES: "بازی‌های اخیر",

  DASHBOARD_CREATE_LOBBY: "ایجاد لابی",
  DASHBOARD_LOBBY_CODE_PLACEHOLDER: "کد لابی",
  DASHBOARD_GENERATE_CODE: "تولید کد جدید",
  DASHBOARD_COPY_CODE: "کپی کد",
  DASHBOARD_START_LOBBY: "شروع لابی",
  DASHBOARD_ALERT_NEED_CODE: "ابتدا یک کد لابی ایجاد کنید",
  DASHBOARD_ALERT_GO_TO_LOBBY: "رفتن به لابی {code}",
  LOBBY_ALREADY_CREATED: "این لابی از قبل وجود دارد!",

  DASHBOARD_JOIN_LOBBY: "ورود به لابی",
  DASHBOARD_JOIN_CODE_PLACEHOLDER: "کد را وارد کنید",
  DASHBOARD_JOIN_LOBBY_BTN: "ورود",
  DASHBOARD_JOIN_CODE_INVALID: "کد معتبر نیست (۴ تا ۸ کاراکتر)",
  DASHBOARD_ALERT_JOIN_LOBBY: "ورود به لابی {code}",
  LOBBY_DOESNT_EXIST: "این لابی وجود ندارد!",
  LOBBY_ALERT_ALREADY_IN_TOURNAMENT: "این لابی در حال حاضر در وسط مسابقات است!",

  // --- Local play ---
  DASHBOARD_LOCAL_PLAY: "بازی محلی",
  DASHBOARD_PLAY_TO: "بازی تا",
  DASHBOARD_DIFFICULTY: "سطح سختی",
  DASHBOARD_DIFFICULTY_EASY: "آسان",
  DASHBOARD_DIFFICULTY_MEDIUM: "متوسط",
  DASHBOARD_DIFFICULTY_HARD: "سخت",
  DASHBOARD_LOCAL_START: "شروع بازی محلی",
  DASHBOARD_LOCAL_ALERT: "شروع بازی محلی → تا {playTo}، سختی {difficulty}",

  // --- Lobby ---
  LOBBY_TITLE: "لابی",
  LOBBY_CODE_PREFIX: "کد: {code}",
  LOBBY_NO_CODE: "بدون کد (محلی/توسعه)",

  LOBBY_COPY_CODE: "کپی کد",
  LOBBY_LEAVE: "خروج",
  LOBBY_ALERT_LEAVE: "اگر برگردی، لابی را ترک خواهی کرد. می‌خواهی ادامه بدهی؟",
  LOBBY_ALERT_DESTROY: "اگر برگردی، لابی را خواهی بست. می‌خواهی ادامه بدهی؟",

  LOBBY_PLAYERS: "بازیکنان",
  LOBBY_HOST_TAG: "میزبان",

  LOBBY_PLAY_TO: "بازی تا",
  LOBBY_DIFFICULTY: "سطح سختی",
  LOBBY_DIFF_EASY: "آسان",
  LOBBY_DIFF_MEDIUM: "متوسط",
  LOBBY_DIFF_HARD: "سخت",

  LOBBY_NEED_TWO_PLAYERS: "برای شروع حداقل ۲ بازیکن لازم است",
  LOBBY_WAS_CLOSED: "لابی بسته بود بازگشت به داشبورد…",
  PLAYER_GOT_DISCONNECTED: "اتصال شما قطع شد. در حال بازگشت به داشبورد…",
  LOBBY_ALERT_INVALID_PLAYER_NUMBER: "تعداد بازیکنان نامعتبر است! مسابقات باید 2، 4، 8 یا 16 بازیکن داشته باشد!",

  //Tournament Brackets
  SEMI_FINALS: "نیمه نهایی",
  FINALS: "فینال‌ها",
  TOURNAMENT_BRACKET: "جدول رده‌بندی مسابقات",
  STARTING: "شروع…",

  //Game
  ALERT_OTHER_DISCONNECTED_WON_AUTOMATICALLY: "حریف ارتباطش را قطع کرد. شما به طور خودکار این مسابقه را بردید! به صفحه براکت‌ها می‌رویم...",

  // --- User page ---
  USER_AVATAR_ALT: "آواتار کاربر",
  USER_AVATAR_CHANGE: "تغییر آواتار",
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

  USER_ALIAS_EDIT_BUTTON: "ویرایش نام مستعار",
  USER_ALIAS_MODAL_TITLE: "تنظیم نام مستعار",
  USER_ALIAS_MODAL_DESC:
    "این نام اختیاری است و در بازی‌ها و جدول امتیازات کنار نام کاربری نمایش داده می‌شود. برای حذف، این قسمت را خالی بگذارید.",
  USER_ALIAS_MODAL_PLACEHOLDER: "نام_باحال",
  USER_ALIAS_MODAL_CANCEL: "انصراف",
  USER_ALIAS_MODAL_SAVE: "ذخیره",
  USER_ALIAS_MODAL_ERROR: "به‌روزرسانی نام مستعار ناموفق بود.",

  USER_PW_SECTION_TITLE: "تغییر رمز عبور",
  USER_PASSWORD_CURRENT_PLACEHOLDER: "رمز عبور فعلی",
  USER_PASSWORD_NEW_PLACEHOLDER: "رمز عبور جدید",
  USER_PASSWORD_NEW_REPEAT_PLACEHOLDER: "تکرار رمز عبور جدید",
  USER_PASSWORD_UPDATE_BUTTON: "به‌روزرسانی رمز عبور",
  USER_PASSWORD_MISMATCH_ERROR: "رمزهای عبور یکسان نیستند",
  USER_PASSWORD_UPDATED_MOCK: "رمز عبور (به‌صورت آزمایشی) به‌روزرسانی شد",

  USER_DELETE_SECTION_TITLE: "حذف حساب کاربری",
  USER_DELETE_WARN_TEXT:
    "این عمل دائمی است و تمام داده‌ها و تاریخچهٔ شما حذف خواهد شد.",
  USER_DELETE_CONFIRM_PLACEHOLDER: "برای تأیید DELETE را بنویسید",
  USER_DELETE_ACCOUNT: "حذف حساب",
  USER_DELETE_CONFIRM_ALERT: "برای تأیید دقیقاً DELETE را وارد کنید",
  USER_DELETE_REQUESTED_MOCK: "درخواست حذف حساب ثبت شد (آزمایشی)",

  USER_HISTORY_TITLE: "تاریخچهٔ کامل بازی‌ها و تورنمنت‌ها",
  USER_HISTORY_COL_DATE: "تاریخ",
  USER_HISTORY_COL_TOURNAMENT: "تورنمنت",
  USER_HISTORY_COL_OPPONENT: "حریف",
  USER_HISTORY_COL_RESULT: "نتیجه",
  USER_HISTORY_LOADING: "در حال بارگذاری تاریخچه…",
  USER_HISTORY_EMPTY: "هنوز هیچ مسابقه‌ای نداری.",
  USER_HISTORY_ERROR: "بارگذاری تاریخچه ناموفق بود.",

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

  LANGUAGE_LABEL: 'زبان',
  LANGUAGE_EN: 'English',
  LANGUAGE_PT: 'Português',
  LANGUAGE_FA: 'فارسی',
}
