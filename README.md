# The Museum of Unlived Lives

An immersive digital museum about the quiet architecture of choices never made. You walk through eleven rooms, inspect small objects (an unused train ticket, a voicemail that was never sent), make a choice in each room, and leave with something to keep. Everything in it is fiction and reflection. Nothing predicts your real life.

> Rooms are lit like a gallery at night, text is slow and warm, and sound is generated live in the browser.

---

## What you can do

- **Enter through the threshold.** A short opening scene leads into the lobby.
- **Explore the lobby your way.** Walk it in a 3D **spatial** view, or switch to a plain **directory** view if you prefer lists, or if your device cannot run WebGL.
- **Visit 11 exhibition rooms.** Each room has a premise, a narrative, a set of artifacts to inspect, a choice, and a reflection prompt.
- **Inspect artifacts.** Letters, photographs, audio recordings, objects, transcripts, timelines, clocks and telephones. Each one moves from *undiscovered* to *discovered* as you open it.
- **Generate an alternative life.** Answer a few short prompts and the museum writes a gentle fictional story, with an AI model or, without a key, a curated template.
- **Keep a journal.** A private space called "Things I Left Behind". You can export it as Markdown.
- **Visit the Mirror Room.** A look back at the doors you opened and the choices you made on your walk.
- **Leave through the exit.** Download a PDF **receipt** of your visit and a PNG **visitor card**.
- **Curate.** A passcode-protected admin area edits exhibitions and artifacts and shows privacy-safe analytics.

## The eleven rooms

| # | Room | Theme |
|---|---|---|
| 01 | The City You Never Moved To | Leaving |
| 02 | The Words You Never Said | Silence |
| 03 | The Person You Almost Loved | Near-Miss |
| 04 | The Life You Were Afraid to Choose | Fear |
| 05 | The Ordinary Life | Stillness |
| 06 | The Version That Didn't Give Up | Persistence |
| 07 | The House You Grew Up In | Memory |
| 08 | The Call You Didn't Make | Uncertainty |
| 09 | The Life That Never Needed to Prove Anything | Enoughness |
| 10 | The Last Room | Now |
| 11 | The Hallway Between Choices | Secret Room |

Titles and theme tags come straight from `src/data/exhibitions.ts`. Only some rooms have a cover image in `src/assets/images/`.

## Visitor flow

```
Threshold → Lobby ─┬→ Exhibition rooms (01 – 11)
                   ├→ Alternative Life
                   ├→ Journal
                   ├→ Mirror Room
                   └→ Exit (PDF receipt + visitor card)

Admin (curator) is a separate stage at /admin.
```

## Tech stack

| Area | Tools |
|---|---|
| UI | React 19, TypeScript, Tailwind CSS 4, Motion, GSAP, lucide-react |
| 3D | Three.js (spatial lobby and threshold scene) |
| State | Zustand (`src/stores/useMuseumStore.ts`) |
| Audio | Web Audio API, no audio files (`src/lib/audio/audioEngine.ts`) |
| Server | Express, run with `tsx` (`server.ts`), Vite middleware in development |
| Validation | Zod |
| AI | `@google/genai`, server side only |
| Export | jsPDF (receipt), canvas (visitor card), Markdown (journal) |
| Storage | A JSON file at `data/museum.db.json` |

## Getting started

### Prerequisites

- A current Node.js LTS release (Vite 8 and TypeScript 7 need a recent Node)
- [Bun](https://bun.sh) or npm. The repo ships a `bun.lock`.

### Run it locally

```bash
git clone https://github.com/work569594-stack/Museum-of-unlived-lives.git
cd Museum-of-unlived-lives

bun install            # or: npm install

cp .env.example .env   # then edit .env, see below
bun run dev            # or: npm run dev
```

Open **http://localhost:3000**.

> The port is fixed at `3000` in `server.ts` (`const PORT = 3000`). The `PORT` environment variable is not read.

### Environment variables

| Variable | Required | What it does |
|---|---|---|
| `GEMINI_API_KEY` | No | Turns on AI-written alternative lives. Without a real key (or if the call fails) the app uses a curated fallback story, so the feature still works. |
| `ADMIN_PASSCODE` | **Strongly recommended** | Sets the curator passcode. If it is empty, the first person to open `/admin` can claim the passcode themselves. |
| `SESSION_SECRET` | Recommended in production | Secret used to sign login tokens. If unset, a random one is created at every start, so everyone is signed out whenever the server restarts. This variable is read by the code but is not listed in `.env.example`. |
| `APP_URL` | No | Public URL of the deployment (listed in `.env.example`, not used by the server code I read). |
| `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` | No | See [Supabase status](#supabase-status). Currently unused. |

### Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start Express with Vite hot reload |
| `npm run build` | Build the client into `dist/` |
| `npm start` | Run in production mode (`NODE_ENV=production`), serving `dist/` |
| `npm run preview` | Preview the Vite build |
| `npm run lint` | Type check with `tsc --noEmit` |
| `npm run clean` | Remove `dist/` and `server.js` |

### Production

```bash
npm run build
ADMIN_PASSCODE="choose-something-long" SESSION_SECRET="$(openssl rand -hex 32)" npm start
```

You must run `build` first, because production mode serves the files in `dist/` and falls back to `index.html` for client routes.

## How accounts and data work

- **Guests are the default.** A session token is kept in the browser (`localStorage`) and synced to the server, so journal entries and generated lives belong to that session.
- **Optional accounts.** Visitors can register and log in with email and password. Passwords are hashed with `scrypt` and a per-user salt, and compared in constant time.
- **Tokens.** Signed with HMAC-SHA256. Visitor tokens last 72 hours and curator tokens last 24 hours.
- **Storage.** Everything is written to `data/museum.db.json` (users, sessions, reflections, alternative lives, exhibitions, hashed admin passcode). Writes go through a temp file first.
- **Analytics are aggregate only.** The curator dashboard shows counts such as room visits, completions, time spent per room, artifact discoveries, spatial versus directory mode and audio use. It does not show individual journal text.

## API reference

| Route | Method | Auth | Purpose |
|---|---|---|---|
| `/api/health` | GET | none | Health check |
| `/api/exhibitions` | GET | none | Published exhibitions |
| `/api/session/sync` | POST | guest or visitor | Save progress and preferences |
| `/api/auth/register` | POST | none | Create a visitor account |
| `/api/auth/login` | POST | none | Log in |
| `/api/auth/me` | GET | visitor | Current profile |
| `/api/journal` | GET, POST | owner | List or add journal entries |
| `/api/journal/:id` | DELETE | owner | Delete an entry |
| `/api/alternative-life` | GET | owner | Previously generated lives |
| `/api/alternative-life/generate` | POST | owner | Generate a new life (rate limited) |
| `/api/admin/status` | GET | none | Whether a curator passcode is set or claimed |
| `/api/admin/claim` | POST | none | Set the passcode once, if none exists |
| `/api/admin/login` | POST | none | Curator login |
| `/api/admin/exhibitions` | GET, PUT | curator | List or save exhibitions |
| `/api/admin/exhibitions/:id` | DELETE | curator | Delete an exhibition |
| `/api/admin/exhibitions/:id/artifacts` | PUT | curator | Save an artifact |
| `/api/admin/analytics` | GET | curator | Aggregate analytics |

JSON bodies are limited to 1 MB. Each alternative-life answer must stay under 500 characters.

## The writing rules for generated lives

When a key is set, the model is told to:

- use short sentences and everyday words, at roughly a 12-year-old reading level
- keep a warm, calm tone, like a friend speaking softly
- find feeling in small details (a cold cup of tea, a missed train) instead of dramatic words
- mix quiet beauty with ordinary trouble so the story feels real
- never claim to predict the visitor's real future

The rules live in `server/narrativeEngine.ts`. The model name is set in that file as `gemini-4-hydrogen`. If AI replies never appear, check that name first, because the app silently falls back to the curated story whenever the call fails.

## Accessibility and comfort

- Respects the system **reduced motion** setting (scrolling and animation).
- A **directory mode** offers list navigation as an alternative to the 3D lobby.
- The app checks WebGL support before starting its 3D scenes.
- An audio dock controls the generated soundscape.
- A light-ring cursor effect is part of the atmosphere on pointer devices.

## Project structure

```
.
├── server.ts                  Express app, routes, rate limit, Vite/static serving
├── server/
│   ├── store.ts               JSON database, auth, sessions, admin passcode, analytics
│   └── narrativeEngine.ts     Gemini call and curated fallback
├── data/museum.db.json        Seeded exhibitions (and runtime data)
├── supabase/migrations/       001_initial_schema.sql (not wired in yet)
├── public/                    Static assets
└── src/
    ├── App.tsx                Stage switching with lazy-loaded views
    ├── stores/useMuseumStore.ts   Visitor state, persistence, server sync
    ├── data/exhibitions.ts    The 11 rooms and their artifacts
    ├── types/museum.ts        Shared types
    ├── components/            Lobby, exhibitions, artifacts, 3D scenes, header, audio, cursor
    ├── features/              alternative-life, journal, mirror-room, exit, admin
    ├── lib/audio/             Web Audio engine
    ├── lib/webgl/             WebGL capability check
    └── assets/images/         Exhibition cover images
```

## Supabase status

`supabase/migrations/001_initial_schema.sql` defines tables for profiles, exhibitions and more, with row level security. It is a prepared schema only. I found no Supabase code in `server.ts`, `server/` or `src/`, so the running app stores everything in `data/museum.db.json`. The Supabase variables in `.env.example` do nothing today.

## Security notes

Please read these before putting the app on a public URL.

1. **Set `ADMIN_PASSCODE`.** With it empty, anyone who reaches `/admin` first can claim curator access.
2. **Admin login has no attempt limit.** Only the AI endpoint is rate limited (8 requests per minute per visitor or IP). Use a long passcode, or put a rate limiter or proxy in front.
3. **Set `SESSION_SECRET`** so logins survive restarts.
4. **Do not commit `data/museum.db.json` after real use.** `.gitignore` excludes `.env*` but not `data/`. Once visitors register or write journal entries, that file holds their hashed passwords and private reflections. Add `data/` to `.gitignore` after you commit the seed, or keep a separate seed file.
5. **The JSON file store suits a single server.** It is not built for several instances or heavy traffic.

## Customising

- **Edit rooms and artifacts** in the curator area, or directly in `src/data/exhibitions.ts` for the seeded content.
- **Change the writing voice** in `SYSTEM_INSTRUCTION` inside `server/narrativeEngine.ts`.
- **Change the AI rate limit** with `AI_RATE_WINDOW_MS` and `AI_RATE_MAX_REQUESTS` in `server.ts`.
- **Add a room image** by placing a file in `src/assets/images/` and pointing the exhibition's cover image at it.

## Contributing

Issues and pull requests are welcome. Run `npm run lint` before opening a PR.

## License

No license file is included yet. Add one (for example MIT) before accepting outside contributions.
