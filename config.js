// til7.com 正式网站配置（build_site.py 生成）。只含公开地址和公开 key。
// til7 site configuration.
// 1) Supabase dashboard -> Project Settings -> API
// 2) Paste "Project URL" and the public/publishable key below. (Never paste a service_role or secret key here.)
window.TIL7_CONFIG = {
  BOOKING_WORKSPACE: {enabled:false,environment:'isolated'},
  WEEKLY_WORKSPACE: {enabled:false,environment:'isolated'},
  RESCHEDULE_WORKSPACE: {enabled:false,environment:'isolated'},
  TEACHER_DATE_WORKSPACE: {enabled:false,environment:'isolated'},
  WEEKLY_ORDER_CONTEXT: {enabled:false,environment:'isolated'},
  NOTIFICATION_ARCHIVE: {enabled:false,environment:'isolated'},
  LESSON_CANCELLATION_OUTCOME: {enabled:false,environment:'isolated'},
  ACCOUNT_HISTORY: {enabled:false,environment:'isolated'},
  TEACHER_INCOME: {enabled:false,environment:'isolated'},
  REVIEW_PLAN_HISTORY: {enabled:false,environment:'isolated'},
  REVIEW_QUEUE: {enabled:false,environment:'isolated'},
  SUPPORT_WORK: {enabled:false,environment:'isolated'},
  OPS_ORDER_SEARCH:{enabled:false,environment:'isolated'},
  WHITEBOARD: {enabled:false,environment:'isolated'},
  WHITEBOARD_IMAGES: {enabled:false,environment:'isolated',apiOrigin:'https://board-images.example.invalid'},
 DOCUMENT_ARCHIVE:{enabled:false,environment:'isolated'},
  LESSON_FILES:{enabled:false,environment:'isolated',apiOrigin:'https://lesson-files.example.invalid'},
  LESSON_DOCUMENTS:{enabled:false,environment:'isolated'},
  NOTE_AUTOSAVE:{enabled:false,environment:'isolated'},
  NOTE_HISTORY:{enabled:false,environment:'isolated'},
  FEEDBACK_QUEUE: {enabled:false,environment:'isolated'},
  COURSE_SUPPORT: {enabled:false,environment:'isolated'},
  LEARNING_GOALS: {enabled:false,environment:'isolated'},
  GOAL_CHECKINS: {enabled:false,environment:'isolated'},
  SUBSCRIPTION_PRICE_REVIEW: {enabled:false,environment:'isolated'},
  TEACHER_STUDENT_LEVELS: {enabled:false,environment:'isolated'},
  COURSE_VOCABULARY_LIFECYCLE: {enabled:false,environment:'isolated'},
  COURSE_VOCABULARY: {enabled:false,environment:'isolated'},
  TEACHER_PROFILE_OWNER_FEEDBACK: {enabled:false,environment:'isolated'},
  TEACHER_PROFILE_PUBLICATION: {enabled:false,environment:'isolated'},
  TEACHER_PROFILE_CASE: {enabled:false,environment:'isolated'},
  TEACHER_PROFILE_PROPOSAL: { enabled: false, environment: 'isolated' },
  TEACHER_PROFILE: { enabled: false, environment: 'isolated' },
  TEACHER_PROFILE_HISTORY: { enabled: false, environment: 'isolated' },
  TEACHER_FOLLOWUP: { enabled: false, environment: 'isolated' },
  MATERIAL_VIEW_RECONCILE: { enabled: false, environment: 'isolated' },
  MATERIAL_VIEW: { enabled: false, environment: 'isolated', apiOrigin: 'https://example.invalid' },
  MATERIALS: { enabled: false, environment: 'isolated', apiOrigin: 'https://example.invalid' },
  // Optional isolated test API. No provider or production credentials here.
  PAYMENTS: { enabled: false, environment: 'isolated', apiOrigin: 'https://example.invalid' },
  // Alipay / WeChat Pay QR checkout on the payment page. Needs PAYMENTS (isolated) and a server with TIL7_PAYMENT_PROVIDERS.
  PAYMENT_CHECKOUT: { enabled: false, environment: 'isolated', providers: ['alipay'] },
  // Refunds (migration 106): ops desk in admin.html and the student's own refund status on the payment page.
  PAYMENT_REFUNDS: { enabled: false, environment: 'isolated' },
  // Teacher's own teaching facts on the income page (migration 110). Self only; no ranking or restrictions.
  TEACHER_PERFORMANCE: { enabled: false, environment: 'isolated' },
  // Platform public materials library (migration 111): ops desk in admin.html, catalog for teachers.
  PUBLIC_MATERIALS: { enabled: false, environment: 'isolated' },
  // Ops decisions on disputed lessons in admin.html (migration 112): refund the student or release to the teacher.
  LESSON_DISPUTES: { enabled: false, environment: 'isolated' },
  SUPABASE_URL: "https://tgaxjyonfwppankvzfps.supabase.co",
  SUPABASE_ANON_KEY: "sb_publishable_aRcWtU4vUo0J-P-7s86UPQ_LlqJYQEF",

  // Shown on the Wallet page. Replace with your real top-up instructions.
  TOPUP_NOTE: {"zh": "目前通过客服人工充值：\n1. 发邮件到 support@til7.com，写明你的注册手机号和充值金额。\n2. 客服确认付款后，一般在 1 个工作日内充入学习金，充值记录会显示在本页。", "en": "Top-ups are handled by our support team:\n1. Email support@til7.com with your sign-up mobile number and the amount.\n2. After payment is confirmed, your study wallet is usually credited within one business day."}
};

// Separate opt-in: requires isolated migration74; no automatic scan or notifications.
window.TIL7_CONFIG.LESSON_FILE_REPORTS = { enabled: false, environment: "isolated" };

// Isolated migration78; manual review moderation, no external notices.
window.TIL7_CONFIG.REVIEW_SAFETY = { enabled: false, environment: 'isolated' };

window.TIL7_CONFIG.TEACHER_TRUST = { enabled: false, environment: 'isolated' };

window.TIL7_CONFIG.LESSON_RECORDS = { enabled: false, environment: 'isolated' };

window.TIL7_CONFIG.LESSON_SUPPORT = { enabled: false, environment: 'isolated' };

window.TIL7_CONFIG.LESSON_REQUEST_HISTORY = { enabled: false, environment: 'isolated' };
window.TIL7_CONFIG.PACK_USAGE = { enabled: false, environment: 'isolated' };

window.TIL7_CONFIG.PAYMENT_EVENT_HISTORY = { enabled: false, environment: 'isolated' };

// SQL85 explicit dispute hold; isolated opt-in, no release/deadline policy.
window.TIL7_CONFIG.LESSON_CALENDAR = {enabled:false,environment:'isolated'};
window.TIL7_CONFIG.TEACHER_DAY = {enabled:false,environment:'isolated'};
window.TIL7_CONFIG.TEACHER_COURSE_WORKSPACE = {enabled:false,environment:'isolated'};
window.TIL7_CONFIG.TEACHER_UNSETTLED = {enabled:false,environment:'isolated'};
window.TIL7_CONFIG.LESSON_STATEMENT_CASE = { enabled: false, environment: 'isolated' };
window.TIL7_CONFIG.LESSON_STATEMENT = { enabled: false, environment: 'isolated' };

window.TIL7_CONFIG.STUDENT_COURSE_WORKSPACE = {enabled:false,environment:'isolated'};

window.TIL7_CONFIG.REVIEW_PLAN_COMPLETION = {enabled:false,environment:'isolated'};

// Private student-owned course account copy, isolated only; no financial write.
window.TIL7_CONFIG.LESSON_ORDER_COPY={enabled:false,environment:'isolated'};

window.TIL7_CONFIG.STUDENT_FEEDBACK = {enabled:false,environment:'isolated'};

// Current-teacher student directory search; isolated opt-in.
window.TIL7_CONFIG.STUDENT_COURSES = {enabled:false,environment:'isolated'};
window.TIL7_CONFIG.TEACHER_STUDENT_COURSES = {enabled:false,environment:'isolated'};
window.TIL7_CONFIG.TEACHER_STUDENT_DIRECTORY = {enabled:false,environment:'isolated'};

//98 original student course rating; existing writer and moderation retained.
window.TIL7_CONFIG.LESSON_RATING = { enabled: false, environment: 'isolated' };

// Student same-course cancellation entry from course workspace/all courses; reuses the schedule cancellation flow.
window.TIL7_CONFIG.SAME_COURSE_CANCELLATION = { enabled: false, environment: 'isolated' };

// Teacher onboarding self-reported progress (migration 102); reads/writes only the signed-in teacher's own rows.
window.TIL7_CONFIG.TEACHER_ONBOARDING_TASKS = { enabled: false, environment: 'isolated' };
