# v6-portfolio

Personal portfolio of Alvin Aloya — a single-column, warm-dark site built with Next.js 16 (App Router), React 19 and Tailwind CSS v4.

## Features

- **Home (`/`)** — Header, Intro, latest 3 blog posts, first 3 projects, Experience, Testimonials, Hackathons, Misc, and Contact (email with copy button + social links), all in one 512px centered column.
- **Blog (`/blog`, `/blog/[slug]`)** — index and statically generated post pages driven by JSON.
- **Projects (`/projects`, `/projects/[slug]`)** — index and statically generated detail pages driven by `app/data/projects.json`.
- **FloatingDock** — fixed bottom nav plus an animated light/dark theme toggle (persisted in `localStorage`).
- **Playground panel** — fixed panel on wide screens (`xl`) showing Spotify now-playing, GitHub contributions, a Shootaround mini-game, and a Gacha widget.
- **Extras** — ASCII avatar, animated cloudy background, reduced-motion support.

## Tech stack

- Next.js 16.3.2 (App Router)
- React 19.2.8
- Tailwind CSS v4 (CSS-only config via `@tailwindcss/postcss`; tokens in `app/globals.css` `@theme`)
- TypeScript
- Self-hosted Satoshi font (`app/fonts/`, loaded with `next/font/local`)

## Getting started

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start dev server on port 3000 |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | Run ESLint |

No test runner is configured.

## Environment variables

All optional — widgets degrade when unset.

| Variable | Used by | Effect when unset |
| --- | --- | --- |
| `SPOTIFY_CLIENT_ID` | `app/api/spotify/now-playing/route.ts` | Returns `{ playing: false }` |
| `SPOTIFY_CLIENT_SECRET` | same | same |
| `SPOTIFY_REFRESH_TOKEN` | same | same |
| `GITHUB_TOKEN` | `app/components/playground/GithubWidget.tsx` | Contributions widget hidden |
| `GITHUB_USERNAME` | same | same |

`node spot.mjs` exchanges a fresh Spotify authorization code for a refresh token (reads `.env.local`).

## Project structure

```
app/
  page.tsx                  home page — composes all sections
  layout.tsx                root layout, fonts, metadata, background
  globals.css               design tokens + base styles + light theme
  api/spotify/now-playing/  Spotify now-playing route handler
  blog/                     blog index and [slug] post pages
  projects/                 projects index and [slug] detail pages
  components/               layout primitives + Header/Intro + FloatingDock
    sections/               content sections (Blog, Projects, Experience, ...)
    playground/             Spotify, GitHub, Shootaround, Gacha widgets
  data/                     JSON content files
  fonts/                    Satoshi .woff2 files
public/                     images (pfp, background, blog placeholder)
```

Path alias `@/*` maps to the repo root, not `app/` (e.g. `@/app/components/Column`).

## Editing content

- All section copy lives in `app/data/*.json` (`blog`, `projects`, `experience`, `testimonials`, `hackathons`, `misc`, `contact`).
- Full blog posts live in `app/data/blog-post.json`.
- Colors and fonts are defined in `app/globals.css` (`@theme` block). Never use pure `#000`/`#FFF`; emphasis comes from promoting `muted` text to `fg`.

## Deployment

Deploy on [Vercel](https://vercel.com). Set the environment variables above in the project settings if you want the Spotify and GitHub widgets live.

## Checklist

- [x] Foundation: design tokens, Satoshi, layout shell
- [x] Layout primitives (`Column`, `SectionBlock`, `ListItem`)
- [x] Content sections driven by JSON
- [x] Blog index + post pages
- [x] FloatingDock + theme toggle
- [x] Playground widgets, Spotify API route, GitHub widget
- [ ] Replace placeholder misc `href: "#"` links with real URLs
- [ ] Review testimonial and hackathon content (appears to be placeholder)
- [ ] Add real blog cover images (`/images/blog/*` referenced in `blog-post.json`, but not present in `public/`)
- [ ] Refresh stale docs (`CLAUDE.md`, `app/fonts/README.md`)
- [ ] Add tests and CI
