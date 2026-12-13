# Product requirements — Content Planner Calendar

## Product intent
Create a Thai-first, mobile-friendly web app that makes a Google Sheets content plan easier to scan as a calendar, filtered list, and dashboard. Google Sheets remains the source of truth; the application does not clone the plan into a database.

## Confirmed product behavior
- Display posts by publish date in a monthly calendar and list view.
- Navigate between months; filter by platform and status; search by post title.
- Show dashboard counts derived from the currently loaded post set and filters.
- Open a post detail view without changing the source data.
- Clearly label demo/sample data whenever the Google Sheets connection is not configured.
- Read-only is the default. Do not create, edit, delete, publish, or change Google Sheet permissions in this first build.
- Design for Thai content and desktop/mobile screen sizes; use the approved navy + teal direction.
- Treat missing/invalid dates and duplicate IDs as visible data-quality issues rather than silently inventing or removing records.

## Integration contract for first build
- Backend endpoint `GET /api/posts` provides normalized post records and a source mode (`demo` or `google-sheets`).
- Live Google Sheets access, when configured, uses a server-only service-account credential with read-only Sheets scope and the configured spreadsheet ID. Credentials must never enter browser code, source control, client responses, or logs.
- `App_Posts` is the first live connector because its documented columns are `PostID`, `Title`, `PublishDate`, `Platform`, and `Status`.
- The documented sheet combines manual monthly plans and App_Posts in ranges X:AC, but a complete mapping for all manual-plan fields is not established by current notes. Do not guess column mappings; show which live source is included and mark the limitation.
- On an unconfigured connection, use clearly labeled fictional demo records so the UI remains usable. Do not pass sample records off as real user data.

## Explicitly out of scope in this first build
- Writing back to Sheets; automatic publishing to social networks; role-based access management; data migration or duplicate database storage.
- Claims that live Google integration, OAuth consent, or production deployment is complete before credentials and access are configured and tested.
- Automatically setting the spreadsheet to public or changing its sharing permissions.

## Acceptance checks
- Month navigation, calendar/list toggle, search, platform/status filters, and post detail view work on loaded data.
- Calendar week begins Monday; date and time display consistently in Thai locale.
- Dashboard totals respond to filters and never count out-of-month posts in a selected month.
- Demo mode is obvious and lists the steps required to connect real data.
- The API does not expose credentials; without credentials it returns an explicit demo mode.
- Layout works at desktop and mobile breakpoints.
