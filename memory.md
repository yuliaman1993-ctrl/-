# Project memory

## Product intent & audience

- Screening tool suite for physicians: (1) burnout screening (MBI, 22 items, scales: emotional exhaustion, depersonalization, personal accomplishment), (2) PHQ-9 depression test, (3) GAD-7 anxiety test. Two audiences: anonymous doctor-respondents (see only personal result) and the developer/owner as sole admin reviewing aggregate stats and all submissions.
- Demographics collected up front (anonymously): gender, specialty, years of experience, workplace(s) multi-select, region/oblast multi-select (required), survey attempt type («вперше» / «повторно»).
- Survey link shared via social media to recruit respondents; funnels respondents toward paid consultations with the author, a practicing psychiatrist (Instagram: dr._yuliia_skliaruk).

## Brand personality & voice

- Ukrainian-language UI; clinical, trustworthy, calm, non-stigmatizing tone; risk levels shown with color indicators (green/yellow/red).
- Results encourage seeking help from psychologists/psychotherapists/psychiatrists; burnout result states the emotional exhaustion scale correlates highly with clinical depression/anxiety disorders.

## Visual design & UX direction

- Vite + React SPA, top-bar tabs: Вигорання (survey), Депресія PHQ-9, Тривога GAD-7, Statistics (login-gated).
- Intro screen: separate component with entry CTA and share dialog (copy link, prefilled Telegram/WhatsApp/Facebook/Email, Web Share API on mobile).
- Survey pattern (shared across all three tests): demographics first, attempt-type question, Likert items (MBI 22 items; PHQ-9 9 items with «Зовсім ні»/«Кілька днів»/«Більше половини днів»/«Майже щодня»; GAD-7 same 4 options), then immediate personal result with scores and color-coded severity.
- Burnout result screen: correlation warning → two CTA buttons linking to PHQ-9 and GAD-7 tests («Пройти тест на депресію (PHQ-9)» / «Пройти тест на тривожність (GAD-7)») → styled «Записатися на консультацію» block to Instagram.
- PHQ-9/GAD-7 result screens: official clinical severity bands + «тест не є діагнозом» disclaimer, then the owner's text: «На консультацію до психіатра онлайн можна записатися тут» with button to https://www.instagram.com/dr._yuliia_skliaruk.
- Statistics tab: login screen when unauthenticated; three separate sections (burnout / PHQ-9 / GAD-7), each with totals, averages, % elevated symptoms, per-scale distribution, monthly trend, breakdowns (gender/specialty/experience/workplace/region/attempt-type), own CSV export and own «Очистити» button with confirmation.
- Lucide React icons, Tailwind utilities, clean data-dashboard aesthetic.

## Decisions, constraints & rationale

- Fully public anonymous surveys — no registration; respondents see personal results only. Statistics/questionnaire access admin-only, enforced by row-level security (not just UI hiding).
- Admin model: first account registered via login screen becomes admin; later signups get no rights; admin sees logout button. Credentials kept by owner, no recovery path; secrets never stored in memory.
- Anonymous users have insert-only rights on response tables; deletion of all results per test is admin-only via RLS, gated by confirmation dialog (irreversible).
- Supabase storage (env-based credentials); computed scale scores saved with raw answers; submission timestamp auto-set at insert — no manual date entry. Separate tables for PHQ-9 and GAD-7.
- Legacy burnout rows may lack gender/region; shown as «порожні» in breakdowns.
- Share links point only to public surveys; consultation CTAs point only to the public Instagram profile.
- Stack per `.bolt/prompt` (JSX, Tailwind, lucide-react, `@/` alias); no extra UI/icon packages.

## Open questions & assumptions

- MBI and PHQ-9/GAD-7 severity cut-offs assumed per standard published bands — not yet validated with the user.
- Multi-select workplace/region stored comma-joined; aggregation depends on this format.
- Single admin assumed sufficient; no admin management/recovery UI.
- Clear-statistics is irreversible; no export-first backup beyond manual CSV — worth confirming with owner.
- Consultation CTA shown to all respondents regardless of risk level — risk-gating unconfirmed.
- Social preview meta tags not verified against production; Web Share API availability varies (copy-link fallback).
- Attempt-type breakdowns only meaningful for new submissions; legacy rows lack it.