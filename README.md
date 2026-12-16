# Everly — intentional dating

Everly is a responsive dating and relationship platform starter. The Next.js app provides the member-facing experience, and the NestJS API provides account, profile, relationship-request, photo, matching, messaging, and moderation services backed by PostgreSQL and Prisma.

## Project structure

```text
beauty/
├── src/                 Next.js App Router UI
│   ├── app/             Homepage and routes
│   ├── components/      Shared navigation, cards, and forms
│   └── lib/             Clearly labeled preview member data
└── api/                 NestJS API, Prisma schema, and migrations
    ├── src/auth/        Registration, email verification, login, reset, and sessions
    ├── src/profiles/    Private profile editing and public discovery
    ├── src/requests/    Relationship-request CRUD
    ├── src/engagement/  Likes, matches, messages, blocks, and reports
    ├── src/photos/      Consent-controlled photo management
    ├── src/admin/       Admin moderation and platform statistics
    └── prisma/          PostgreSQL data model and migrations
```

## Run locally

Requirements: Node.js 20+, npm, and PostgreSQL.

1. In `beauty`, install the web dependencies with `npm install`.
2. Copy `.env.example` to `.env.local`; set `NEXT_PUBLIC_API_URL` to the API origin.
3. In `beauty/api`, run `npm install` and copy `.env.example` to `.env`.
4. Configure a private PostgreSQL `DATABASE_URL` and a random `JWT_SECRET` of at least 32 characters.
5. Configure SMTP (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `MAIL_FROM`) and set `WEB_ORIGIN`. Registration and password recovery require email delivery.
6. To enable photo uploads, configure `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET`. Uploaded photos are private by default; users must explicitly enable public sharing.
7. From `beauty/api`, run `npm run db:generate` and `npm run db:migrate -- --name init`.
8. In separate terminals, start the API with `npm run start:dev` from `beauty/api` and the web app with `npm run dev` from `beauty`.
9. Open `http://localhost:3000`.

The API defaults to port `3001` and allows credentialed requests only from `WEB_ORIGIN` (default `http://localhost:3000` outside production). Production requires `WEB_ORIGIN`, HTTPS, a managed PostgreSQL database, and real SMTP and Cloudinary credentials. Never commit `.env` files.

To grant administrator access, register an account and update its role directly in the trusted PostgreSQL database, for example:

```sql
UPDATE "User" SET role = 'ADMIN' WHERE email = 'admin@example.com';
```

Do not expose an admin-bootstrap endpoint or grant this role based on user-supplied registration data.

## Web routes

- `/` — landing page, featured profiles, relationship-request previews, safety, and how-it-works sections.
- `/discover` — member cards with text, age, location, interest, and relationship-intention filters; bundled cards are preview data.
- `/profiles/[id]` — profile pages for bundled preview profiles.
- `/requests` — relationship request feed.
- `/register`, `/login`, `/forgot-password`, `/verify-email`, `/reset-password` — account flows. Forms call the API when `NEXT_PUBLIC_API_URL` is set; passwords are never saved in browser storage.
- `/dashboard`, `/messages`, `/admin` — member dashboard, conversations, and moderation interfaces.
- `/privacy`, `/terms` — policy previews that require legal review before launch.

## API capabilities

- Authentication: registration with an 18+ server-side age check, email verification, login/logout, current session, password reset, and account deletion.
- Profiles: public discovery and viewing, privacy-aware profile editing, and visibility controls.
- Relationship requests: public feed, create, list mine, and delete.
- Photos: upload, list, public-sharing consent, and removal. Uploads are limited to JPEG, PNG, or WebP and 5 MB.
- Engagement: likes, mutual matches, received/sent likes, unmatching, and match-only private messaging.
- Safety: block/unblock and report users, requests, or messages.
- Admin: platform statistics, report review, user suspension, and request removal. Admin routes require the `ADMIN` role.

Passwords use Argon2id. Sessions use short-lived JWTs in `HttpOnly`, `SameSite=Lax` cookies; account changes invalidate existing tokens. The API validates DTOs, applies request throttling, uses Helmet, and omits private contact and message fields from public profile responses. Public profile results include only photos explicitly marked public.

## Verify

From `beauty`:

```powershell
npm run lint
npm run build
npm run build:api
npm run lint:api
npm run test:api
```

## Production readiness

This starter has not been through a production security, privacy, accessibility, legal, or operational review. The web app still uses preview member/request data in discovery and profile pages; phone verification and production deployment configuration are not implemented. Email/Cloudinary delivery, database migrations, backups, retention, moderation staffing, rate limits, and consent language must be configured and reviewed before launch. Do not invite real members or enter sensitive personal data until the remaining safeguards are complete.
