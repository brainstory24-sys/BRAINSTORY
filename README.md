
<<<<<<< HEAD
=======
This is a Next.js website for Brain Story Organization with a MongoDB-powered blog system.

## Setup

1. Install the locked dependencies.

```bash
npm ci
```

2. Install and start a local MongoDB (https://www.mongodb.com/try/download/community), then create `.env.local` (see `.env.example`):

```env
MONGODB_URI=mongodb://127.0.0.1:27017
MONGODB_DB=brainstory
AUTH_SECRET=
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=
```

Generate `AUTH_SECRET` with `node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"`. Set a unique password for the initial admin.

3. Create indexes and the first super admin user:

```bash
npm run seed
```

4. Start the dev server:

```bash
npm run dev
```

## Admin Dashboard

- Open `/auth/login` and sign in with the `ADMIN_EMAIL` / `ADMIN_PASSWORD` account.
- Open `/app/dashboard` to manage blogs, categories and profiles.
- Published posts appear on `/articles`.

## Notes

- Data lives in MongoDB collections `profiles`, `categories` and `blogs`.
- Sessions are signed JWT cookies; `AUTH_SECRET` must stay server-side only.
- Uploads use ImageKit when configured. Local development can store them in `public/uploads`.

## Production setup

- Set `SITE_URL` to the exact HTTPS address of the custom domain. Route alternate hostnames to that address at the hosting layer. Use `npm run build` and `npm start` in production.
- Configure secrets through the hosting provider’s server environment. Keep the MongoDB URI, session secret, ImageKit private key, and Resend key out of public variables and assets. Remove the seed account variables after provisioning.
- Use a MongoDB identity scoped to the application database and restrict network access to the hosting environment. The application requires verified TLS for remote production database connections.
- For per-address throttling, set `TRUSTED_CLIENT_IP_HEADER` only after configuring the ingress to overwrite that header with one client IP and blocking direct access to the app. Without it, throttling uses a shared fallback bucket. Rate limits apply per app instance.
- After the authentication update, existing users sign in again. Password changes invalidate previously issued sessions for the account.
- Before publishing, verify the custom domain, favicon, Privacy Policy and Terms pages on the deployment. Run `npm audit` against the deployment lockfile.
>>>>>>> origin/DEV
