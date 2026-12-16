// Local dev (react-scripts on :3000) talks to the API on :5001 directly.
// Deployed builds are served by nginx, which proxies /api to the backend,
// so the browser uses the same origin (works behind the ALB on port 80).
const isDevServer = window.location.port === '3000';

export const API_URL =
  process.env.REACT_APP_API_URL ??
  (isDevServer ? `${window.location.protocol}//${window.location.hostname}:5001` : '');
