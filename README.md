# Crowd Management Dashboard (Angular)

A single-page dashboard for the Kloudspot assessment.

**Features:** login, footfall / dwell / live occupancy cards, occupancy line chart,
demographics bar chart, entry-exit table with pagination, and live alerts over Socket.IO.

**Stack:** Angular, TypeScript, Chart.js, socket.io-client, plain CSS.

## Run it
```bash
npm install
npm start
```
Open http://localhost:4200 and log in with the staging test account.
The API address is in `src/app/config.ts`.

## Folder structure
```
src/app
  config.ts                  API address
  helpers.ts                 small helper functions
  services/
    auth.service.ts          login, token, logout
    auth.interceptor.ts      adds the token to every request
    auth.guard.ts            blocks the dashboard if not logged in
    api.service.ts           all API calls
    socket.service.ts        Socket.IO live events
  pages/
    login/                   login page (ts, html, css)
    dashboard/               dashboard page (ts, html, css)
  components/
    chart/                   reusable line / bar chart
    sessions-table/          entry-exit table with pagination
```
