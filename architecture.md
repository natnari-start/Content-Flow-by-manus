# Architecture & design — Content Planner Calendar

## Product architecture
- **Frontend:** React + TypeScript single-page app served by Vite in development.
- **Backend:** Node.js + Express on the same origin, exposing `GET /api/posts` and serving built assets in production.
- **Data source:** Google Sheets through the Google Sheets API, using a server-side service-account JSON secret with read-only scope. No managed database is provisioned or needed for the source content.
- **Initial data adapter:** `App_Posts!A:E` based on the documented headers. The manual monthly plan adapter remains a follow-up because the exact source-column mapping is not yet validated.
- **Fallback:** deterministic sample posts only when the Sheet connection is not configured. API metadata exposes `mode: demo`; the UI must prominently identify this state.
- **Privacy:** server credentials are environment secrets, never client variables. Do not print credential values in logs or return them from API routes. Do not modify sharing permissions.
- **Runtime:** single Express listener on port 3000; Vite middleware in development and `dist/` static assets in production.

## Design direction
- **Design movement:** contemporary editorial workspace—calm, focused, Thai-first, with the clarity of a well-made planning desk.
- **Core principles:** scan before drill-down; make dates and state unmistakable; keep dense planning data breathable; be explicit about whether data is sample or live.
- **Color philosophy:** ink navy conveys dependable structure; teal marks the active date and primary actions; warm off-white reduces glare; pale status tints aid recognition without competing with content.
- **Layout paradigm:** compact vertical navigation rail beside a broad working canvas; calendar/list occupies the primary column, with a narrow contextual agenda rail on wide screens; collapses to a single-column layout on small screens.
- **Signature elements:** a stacked-card calendar mark; a slim teal date indicator; understated status pills with a colored dot.
- **Interaction philosophy:** direct manipulation with clear feedback; month changes and filters update visible counts immediately; details open in a non-destructive drawer; no edit affordance in the read-only MVP.
- **Animation:** short 140–180 ms opacity/translate transitions for the detail drawer and selected view only; avoid motion on data loading and respect `prefers-reduced-motion`.
- **Typography system:** system UI stack led by Inter where available with Noto Sans Thai / Tahoma fallbacks; strong tabular numerals for dates and counts; Thai labels avoid excessive all-caps.
- **Brand essence:** “The calm calendar for a content plan already in Google Sheets.” Personality: clear, dependable, practical.
- **Brand voice:** concise, helpful, never implies data was synced unless it was. Examples: “แผนคอนเทนต์ของคุณในมุมมองเดียว” and “กำลังแสดงข้อมูลตัวอย่าง — เชื่อม Google Sheets เพื่อดูแผนจริง”.
- **Wordmark & logo:** custom inline calendar stack mark: three navy-teal date tiles with a small accent dot, paired with the wordmark “Content Planner”.
- **Signature brand color:** deep navy `#17233D`; teal `#1FAF9A` is the action/accent color.

## Key data shape
`Post = { id, title, publishDate?, publishTime?, platform, status, content?, notes?, source }`. Keep normalized and source-specific parsing in server code, not in UI components. Invalid dates remain visible in the list and data-quality indicators; do not silently fabricate dates.

## Routes
- `/` — planner dashboard and calendar/list.
- `/manus-routes.json` — route manifest for the root route.
- `/api/posts` — backend data endpoint (not a page route).
