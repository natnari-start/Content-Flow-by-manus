# Content Planner Calendar

A Thai-first calendar/list dashboard for a content plan stored in Google Sheets. The sheet remains the source of truth; the web app is read-only and does not store a duplicate plan database.

## Current behavior

The web app serves a calendar, list, search, platform/status filters, a monthly summary and post details. Until its server-side Google credential is configured, the API returns clearly labeled fictional sample data in `demo` mode. The first live adapter reads `App_Posts!A:E` using the documented headers `PostID`, `Title`, `PublishDate`, `Platform`, and `Status`. Manual monthly-plan ranges still need their exact mapping validated before they can be included.

## Google Sheets connection

1. In Google Cloud, create a service account and enable the Google Sheets API.
2. Share the target Content Planner spreadsheet with the service account's `client_email` using **Viewer** access. Do not make the sheet public.
3. Add the full service-account JSON key to the project secret `GOOGLE_SERVICE_ACCOUNT_JSON`. The private key must remain server-side; never put it in frontend settings or source control.
4. Optionally set `GOOGLE_SPREADSHEET_ID` if the target is not the project spreadsheet ID already configured by default.
5. Restart the web service and verify the app switches from `ข้อมูลตัวอย่าง` to `เชื่อม Google Sheets`.

The API uses the read-only scope `https://www.googleapis.com/auth/spreadsheets.readonly`. No create/update/delete operations are implemented.

## Development

```sh
corepack pnpm install
corepack pnpm dev
```

Run the project checks with `corepack pnpm typecheck`, `corepack pnpm test`, and `corepack pnpm build`.


## Deployment status

The container entry point and health endpoint are prepared for a future deployment. This project is currently a private preview and has not been published. Publishing, visibility, domain, and production credentials remain separate decisions.
