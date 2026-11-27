# Deployment checklist

## Before pushing
- [ ] Replace local development secrets; never commit `.env` files.
- [ ] Run `docker compose up --build` and verify both roles.
- [ ] Apply `backend/db/schema.sql` to the production PostgreSQL database.
- [ ] Create an initial professor account, then promote it with a trusted SQL session.

## Render
- [ ] Create the PostgreSQL database and web service (root directory `backend`).
- [ ] Set `NODE_ENV=production`, `DATABASE_URL`, `JWT_SECRET` (strong random value), and `CLIENT_ORIGIN` (exact Vercel origin).
- [ ] Verify `https://<render-host>/api/health` reports database connected.

## Vercel
- [ ] Import the repository and set Root Directory to `frontend`.
- [ ] Add `VITE_API_URL=https://<render-host>/api`.
- [ ] Deploy and verify login, registration, protected routes, and API requests.
- [ ] Add the Vercel domain to Render's `CLIENT_ORIGIN`, then redeploy backend if changed.

## Demo
- [ ] Have two student accounts and one professor account ready.
- [ ] Create a group and join with invite code.
- [ ] Create an assignment for all groups or selected groups.
- [ ] Confirm submission once and verify duplicate confirmation is rejected.
- [ ] Show professor analytics and student progress.

## Professor account setup

1. Deploy the backend and connect PostgreSQL.
2. Run the one-time provisioning script from the backend runtime with `ADMIN_NAME`, `ADMIN_EMAIL`, and a unique `ADMIN_PASSWORD` of at least 12 characters:
   `npm run admin:create`
3. Sign in through the normal `/login` page. Public registration is student-only by design.
4. Confirm an Admin can create an assignment, inspect group progress and analytics.
5. Confirm a Student receives `403` when requesting an admin-only API such as `/api/dashboard/analytics`.

Do not place the professor password in Git, README examples with real values, frontend environment variables, or the browser.
