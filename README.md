# Cert-SAS

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Keepalive

Supabase free projects pause after 7 idle days. Two independent pingers each do a real read (`GET /rest/v1/certificates?select=id&limit=1`, anon key) and count it as success only on HTTP 200 with a JSON array:

| Pinger | Where | How often | Failure behaviour |
|---|---|---|---|
| GitHub Action `.github/workflows/keepalive.yml` (backup) | GitHub, secrets `SUPABASE_URL`, `SUPABASE_ANON_KEY` | every 2 days (`17 5 */2 * *`) | Job fails with an `::error::` annotation |
| Cloudflare Worker `supabase-keepalive` (primary) | https://supabase-keepalive.kalmadisaisiddi.workers.dev, source in `~/projects/supabase-keepalive` | every 12 hours | 3 retries with backoff, error logged, optional `WEBHOOK_URL` secret |

GitHub disables scheduled workflows after 60 days without repo commits; re-enable it in the Actions tab if that happens (the Worker is unaffected).

Check the Worker (token is stored in `~/.config/supabase-keepalive/token`):

    curl -s -H "Authorization: Bearer $(cat ~/.config/supabase-keepalive/token)" https://supabase-keepalive.kalmadisaisiddi.workers.dev/status
