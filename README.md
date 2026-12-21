# leewardinteractive.com

Single-page site for Leeward Interactive, built with Next.js (App Router, server-rendered) and deployed on Vercel.

## Develop

```bash
npm install
cp .env.example .env.local   # fill in the Resend values
npm run dev                  # http://localhost:3000
```

`npm run build && npm start` runs the production build locally. `npm run lint` runs ESLint.

## Structure

| Path | What it is |
| --- | --- |
| `src/app/page.tsx` | The whole page: hero, marquee, work, about, contact, footer |
| `src/lib/projects.ts` | Portfolio entries (copy, tags, links, screenshot, accent color) |
| `src/app/actions.ts` | Contact form server action (validation, honeypot, rate limit, Resend) |
| `src/components/` | Small client components: scroll reveal, hero spotlight, card tilt, contact form, wordmark |
| `public/projects/` | Project screenshots (1374×860 WebP) |
| `src/app/icon.svg` | Favicon (brand logo) |

Animations are CSS-first and respect `prefers-reduced-motion`.

## Contact form

The form posts to a server action that:

- drops submissions that fill the hidden `website` honeypot or arrive under 3 seconds after page load (bots get a fake success),
- validates name, email and message on the server,
- rate limits to 5 messages per IP per 10 minutes (in memory, per server instance),
- sends through Resend with the visitor as `reply-to`.

### Environment variables

| Name | Required | Notes |
| --- | --- | --- |
| `RESEND_API_KEY` | yes | Sending-access key from Resend |
| `CONTACT_TO_EMAIL` | yes | Inbox that receives messages |
| `CONTACT_FROM_EMAIL` | no | Defaults to `Leeward Interactive <website@leewardinteractive.com>` |

## Deploy (Vercel)

1. Import this repo in Vercel (framework preset: Next.js, no overrides needed).
2. Add the environment variables above for Production (and Preview if you want to test the form there).
3. In Resend, verify `leewardinteractive.com` and add the DNS records it gives you.
4. Point `leewardinteractive.com` / `www` at Vercel under Project → Settings → Domains.
