# Big Life Entertainment — Full-stack starter

A responsive music discovery platform with a Node.js/Express API, SQLite database, server-side account authentication, artist submissions, admin moderation, audio streaming and downloads.

## Included
- Refreshed mobile-first dark/gold brand design
- Song catalogue, text search, genre filters, artist listing
- Audio player and save/download action
- Registration and sign-in with bcrypt password hashing; JWT auth
- Artist upload workflow (new submissions are pending review)
- Admin dashboard to approve, reject or delete tracks
- SQLite persistence shared across visitors using this server
- File size/type checks, API health route, environment-based secrets
- SEO description and basic site metadata

## Run locally
1. Install **Node.js 20+**.
2. Extract the project folder and open a terminal in it.
3. Run `npm install`.
4. Copy `.env.example` to `.env`.
5. Set `JWT_SECRET` to a random secret (32+ characters). Keep `.env private`.
6. Run `npm start`.
7. Open `http://localhost:3000`.

## Create the first admin account
With server running, use a one-time setup request. If `ADMIN_SETUP_KEY` is set in `.env`, pass it in the `x-setup-key` header.

```bash
curl -X POST http://localhost:3000/api/setup-admin \
  -H "Content-Type: application/json" \
  -H "x-setup-key: use_a_long_one_time_admin_setup_key" \
  -d '{"name":"Big Life Admin","email":"admin@example.com","password":"Use-A-Strong-12-Char-Password"}'
```

If you remove `ADMIN_SETUP_KEY`, the endpoint is open only until the first admin is created, then it refuses further admin creation. For production, set a strong key, create the admin, then disable the setup endpoint or rotate/remove that key and redeploy.

## Deploy
This is a Node app, not a static GitHub Pages site. Deploy it to a Node-capable host (Render, Railway, Fly.io, VPS, etc.) and configure environment variables. **Use persistent disk/storage** for `data.sqlite` and `uploads/`; ephemeral hosting filesystems can lose the music and database on restart/redeploy. Use managed PostgreSQL and object storage (S3-compatible) for a higher-scale production deployment. Set HTTPS at your host.

## Important production checklist
- Set a long, unique `JWT_SECRET` and admin setup key.
- Configure persistent storage and regular database/file backups.
- Add HTTPS, rate limiting, security headers, CORS policy if frontend/API are separated, password reset and email verification.
- Consider PostgreSQL + S3/R2 object storage for growth; SQLite and local uploads are appropriate for a small starter deployment.
- Check music ownership/licensing and create terms/privacy/copyright takedown processes.
- No Google OAuth is wired in this version; use an OAuth provider and server-side callback configuration if you need Google login.
- This is a working starter foundation, not a hosted/live production deployment. Hosting credentials/domain configuration are still needed.
