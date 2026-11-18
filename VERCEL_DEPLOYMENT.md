# Vercel deployment

Deploy the frontend and backend as **two Vercel projects** from this repository:

1. Import the Git repository into Vercel and set the Root Directory to `nexora-node`.
2. Add the backend environment variables below, then deploy. Vercel detects the HTTP server exported from `src/server.js`; the Express API and Socket.IO endpoint share that server.
3. Create a second Vercel project from the same repository with Root Directory `nexora-next`.
4. Set the frontend environment variables below and deploy.
5. Add the final frontend production URL to the backend `CLIENT_URL`, and redeploy the backend if that value changes.

Both projects target the Singapore region (`sin1`). Update their `vercel.json` region if the production database is located elsewhere.

## Backend environment variables

Configure these for Production (and Preview if those deployments need access to production-like services):

| Variable | Value |
| --- | --- |
| `NODE_ENV` | `production` |
| `CLIENT_URL` | Exact frontend origin, for example `https://nexora.vercel.app` |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | Production MySQL/TiDB connection values |
| `DB_CONNECTION_LIMIT` | Keep low for serverless, for example `2`; account for all Vercel instances in the DB connection budget |
| `JWT_ACCESS_SECRET` | Strong random secret, at least 32 bytes; use the same value in the frontend project |
| `JWT_ACCESS_EXPIRY`, `JWT_REFRESH_EXPIRY` | Optional token lifetimes |
| `REDIS_URL` | Production Redis URL; required for shared rate limits and Socket.IO cross-instance fan-out |
| `COOKIE_DOMAIN` | Leave unset when using the frontend `/api` rewrite |

Set secrets in Vercel project settings only. Do not commit production credentials or `.env` files. Ensure the database accepts connections from Vercel or use private connectivity supported by your plan/provider.

## Frontend environment variables

| Variable | Value |
| --- | --- |
| `API_BASE_URL` | Backend production origin, for example `https://nexora-api.vercel.app` (no trailing slash). Used by server-side requests and the `/api/*` rewrite. |
| `NEXT_PUBLIC_API_BASE_URL` | Leave unset in Production. Browser API calls use the same-origin `/api` rewrite so authentication cookies remain first-party. |
| `NEXT_PUBLIC_IMAGE_URL` | Public origin for product image storage/CDN, if configured. |
| `JWT_ACCESS_SECRET` | Same secret as the backend project; required by the Next.js protected-route proxy. |
| `NEXT_PUBLIC_SOCKET_URL` | Optional; defaults to the frontend origin in Production. |
| `NEXT_PUBLIC_SOCKET_PATH` | Optional; defaults to `/api/socket-io/socket.io` in Production. |

`NEXT_PUBLIC_API_BASE_URL=http://localhost:5000` and `NEXT_PUBLIC_SOCKET_URL=http://localhost:5000` remain useful for local development; do not set those localhost values in Production.

## Production data and realtime notes

- Vercel Functions are not persistent servers. The local `npm start` command still starts the traditional HTTP and Socket.IO server; Vercel serves the Express app as a function instead.
- The backend rewrites `/api/*` to the Express root because Vercel reserves `/api` for function routing; keep this rewrite when changing backend routes.
- Socket.IO uses Vercel's WebSocket support and requires Fluid Compute/WebSockets enabled for the project. Its function is limited to 300 seconds, so clients reconnect. Configure `REDIS_URL` because sockets and outbox publishers can run on different function instances. The frontend proxies `/socket.io/*` to the backend.
- Vercel does not persist writes to a function's filesystem, and `express.static()` is not served by Vercel's Express integration. The current product-image middleware writes files under `nexora-node/uploads`; production product image uploads therefore require migration to durable object storage (for example Vercel Blob or S3-compatible storage). Existing local uploads will not automatically appear on the deployed site.
- After deployment, verify `https://<backend-domain>/api/health`, sign-in/refresh cookies through the frontend domain, image URLs, and the Socket.IO `order.created`/status events.
