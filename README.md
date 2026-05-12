<p align="center">
  <strong>AI-powered social content pipeline</strong><br />
  <sub>Turn ideas, links, or media into platform-ready drafts — built with Next.js and Supabase.</sub>
</p>

<p align="center">
  <a href="https://nextjs.org/"><img src="https://img.shields.io/badge/Next.js-14-black?logo=next.js&logoColor=white" alt="Next.js" /></a>
  <a href="https://www.typescriptlang.org/"><img src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white" alt="TypeScript" /></a>
  <a href="https://supabase.com/"><img src="https://img.shields.io/badge/Supabase-Database%20%2B%20Storage-3FCF8E?logo=supabase&logoColor=1a1a1a" alt="Supabase" /></a>
  <a href="https://openai.com/"><img src="https://img.shields.io/badge/OpenAI-API-412991?logo=openai&logoColor=white" alt="OpenAI" /></a>
</p>

---

## What it does

- **Ingest** — Paste text, submit a URL, or upload audio/video for processing.
- **Transcribe** — Optional speech-to-text for media (when configured).
- **Generate** — Model-assisted drafts tailored for common social formats.
- **Review** — Browse history, approve or refine outputs in the UI.
- **Deploy** — Serverless-friendly: long jobs can run in the background on platforms like Vercel.

## Tech stack

| Layer        | Choice                          |
| ------------ | ------------------------------- |
| Framework    | Next.js 14 (App Router)         |
| Runtime      | Node.js server / edge-ready APIs |
| Database & files | Supabase (Postgres + Storage) |
| AI           | OpenAI (chat + optional Whisper) |
| Styling      | Tailwind CSS                    |

## Prerequisites

- **Node.js** 18+
- **Supabase** project ([supabase.com](https://supabase.com))
- **OpenAI** API key ([platform.openai.com](https://platform.openai.com))

## Quick start

```bash
<<<<<<< HEAD
git clone [<your-repo-url>](https://github.com/kothariyash321/social-media-post-automation)
=======
git clone <your-repo-url>
>>>>>>> bb5fd72 (Add Saad voice guide as markdown + webpack import)
cd <project-folder>
npm install
```

Copy environment variables and fill in real values:

```bash
cp .env.example .env.local
```

Apply the database schema (uses `DATABASE_URL` from Supabase → **Settings → Database** if you use the included script):

```bash
npm run db:apply
```

Create the storage bucket if your setup uses file uploads:

```bash
npm run storage:create
```

Run the app:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment variables

| Variable | Purpose |
| -------- | ------- |
| `OPENAI_API_KEY` | OpenAI API access |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public anon key (client-safe) |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only key for admin APIs |
| `NEXT_PUBLIC_APP_URL` | Canonical app URL (e.g. production domain) |

Optional tuning: `OPENAI_MODEL`, `OPENAI_WHISPER_MODEL`, `OPENAI_MAX_TOKENS`, `MAX_FILE_SIZE_MB`. See `.env.example` for the full list.

## Deploying (e.g. Vercel)

1. Connect the Git repository and set the same env vars in the host’s dashboard.
2. Use **Production** (and **Preview**, if needed) so variables apply to the URL you share.
3. After changing secrets, **redeploy** so the new values are picked up.
4. If visitors see a Vercel login screen, turn off **Deployment Protection** / Vercel Authentication for production in project settings.

## Scripts

| Command | Description |
| ------- | ----------- |
| `npm run dev` | Local development server |
| `npm run build` | Production build |
| `npm run start` | Run production build locally |
| `npm run lint` | ESLint |
| `npm run db:apply` | Apply SQL schema (requires `DATABASE_URL`) |
| `npm run storage:create` | Create Supabase storage bucket |

## License

<<<<<<< HEAD
MIT
=======
Use and modify freely for your own projects. Add a `LICENSE` file in your repository if you want a formal terms statement.
>>>>>>> bb5fd72 (Add Saad voice guide as markdown + webpack import)

---

<p align="center">
  <sub>Built with Next.js · Supabase · OpenAI</sub>
</p>
