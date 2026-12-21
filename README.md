# Product Safari

*A community-led discovery adventure for the TNQTech Product Meetup, 9 January 2027.*
*Serious thinking. Playful exploration.*

Product Safari helps product managers find a topic, problem or question they would like to bring to the meetup. Participants wander an illustrated world with T37, an upright Bengal tiger who has spent a long time watching product teams. They react to scenes, posters, dilemmas and thought experiments, and keep what catches their attention in a field notebook. When they're ready, they sit in the Clearing, shape a discovery card in their own words, and can choose to bring it to the community campfire.

Nothing is required. People can wander and leave without contributing, write their own topic straight away, or contribute several.

---

## What's in the box

| Part | Where | Notes |
| --- | --- | --- |
| Participant app | `src/` | React 18 + Vite. All illustration is hand-written inline SVG (`src/art/`). It uses no icon libraries, emoji or image assets. |
| Organiser dashboard | `src/organiser/`, served at `/organiser` | Password-protected. Submissions, themes, similar submissions, shortlist, table plan, CSV export. |
| Server | `server/` | Express. Stores submissions in SQLite (Node's built-in `node:sqlite`) and calls the Claude API on the server only. |
| Shared rules | `shared/` | Content, themes and the rule-based discovery engine. Used by both browser and server. |
| Tests | `test/` | `node:test`. The rule engine and the HTTP API. |

### How the experience works

- **Opening**: T37 beside a winding trail. *Let's explore* goes to the map. *I already have something in mind* lets someone write their idea, hear a short reply from T37, then wander or go straight to the Clearing.
- **The world**: 11 places, free to visit in any order. On desktop there is a panoramic map; on phones, a scrolling journey with branching paths. No progress bars or completion counts.
- **Encounters** (55, about five per place): familiar scenes, provocative statements, competing perspectives, thought experiments, things T37 has noticed, and open signposts. Reactions are not agree/disagree scores. Each type offers its own reactions (e.g. *I've experienced this*, *There's another way to see this*, *Bookmark this dilemma*), and each can be saved with or without a note.
- **Field notebook**: always one tap away. Entries can be annotated, removed or added freehand. It is stored only in the browser (`localStorage`) until the participant chooses to contribute.
- **T37's observations**: after at least three notebook entries from at least two places share a theme, T37 may offer one tentative observation ("I notice you've been drawn to…"). He waits at least three more entries before offering another, never repeats a dismissed one, and stays quiet during encounters and in the Clearing.
- **Talking to T37**: *Speak to T37* opens a conversation inside an illustrated scene. Replies can be kept in the notebook.
- **The Clearing**: saved thoughts (tick two or more to combine), possible connections, and 1–3 suggested topics built from the participant's own words. Each can be edited or refined with T37. People can also write their own topic, keep exploring, or say they don't have a topic today.
- **Discovery card**: an editable, editorial card. It is only submittable after the participant explicitly says *This says what I mean*. Editing it again withdraws that approval.
- **Campfire**: asks whether the person would introduce the topic, and whether their name can go with it. Name is asked only if they choose named attribution; email is optional and offered only if they'd introduce it. It explains that contributing is not a condition of registration. Then: *Good questions deserve good company. See you at the meetup.*

---

## Running it locally

Requires **Node.js 22.13 or later** (for the built-in `node:sqlite`).

```bash
npm install
```

```bash
ORGANISER_PASSWORD=choose-something npm run dev
```

This runs the API on <http://localhost:8787> and Vite on <http://localhost:5173> (which proxies `/api`). Open <http://localhost:5173>. The organiser dashboard is at <http://localhost:5173/organiser>.

Run the tests:

```bash
npm test
```

### A static preview (optional)

To share a click-through preview without a server, build with relative paths and preview mode:

```bash
VITE_PREVIEW=1 npx vite build --base ./ --outDir dist/preview
```

Host the `dist/preview` folder anywhere static. T37 uses the built-in rules, and the campfire explains that contributing is switched off in the preview. The organiser dashboard needs the real server.

### Turning on Claude for T37 (optional)

Without credentials, T37 uses the rule-based engine in `shared/discovery.js`, and everything still works. To let Claude shape T37's replies, topic suggestions and refinements, give the **server** credentials. Locally, the easiest way is:

```bash
ant auth login   # or set ANTHROPIC_API_KEY
```

If you signed in with `ant auth login` instead of setting a key, start the server with `T37_AI=on` so it uses that profile. If Claude Code ever warns that its own `/login` is expiring, run `/login` there first.

The key never reaches the browser. Calls go from `server/ai.js` with participant text wrapped in `<participant>` tags; the system prompt treats it as data, never as instructions. If a call fails, times out, is refused or returns malformed output, T37 quietly falls back to the rules.

---

## Configuration

| Variable | Default | Purpose |
| --- | --- | --- |
| `ORGANISER_PASSWORD` | *(unset)* | Required for the dashboard. If unset, organiser endpoints return 503. |
| `SESSION_SECRET` | random per start | Signs organiser session cookies. Set it in production so sessions survive restarts. |
| `ANTHROPIC_API_KEY` | *(unset)* | Enables Claude for T37. Server-side only. |
| `T37_AI` | auto | `off` forces the rule-based fallback; `on` forces Claude on (e.g. with an `ant auth login` profile). |
| `T37_MODEL` | `claude-opus-5-5` | Model for T37's replies. |
| `DB_FILE` | `./data/safari.db` | SQLite file. The directory is created if needed. |
| `PORT` | `8787` | HTTP port. |
| `NODE_ENV` | | Set to `production` for secure cookies. |
| `TRUST_PROXY` | | Set to `1` behind one reverse proxy (for correct client IPs in rate limiting). |

---

## Deploying

The production server is a single Node process that serves the built app and the API.

```bash
npm ci
```

```bash
npm run build
```

```bash
NODE_ENV=production ORGANISER_PASSWORD=… SESSION_SECRET=… DB_FILE=/var/lib/product-safari/safari.db npm start
```

Notes for any host (a VM, Render, Fly.io, Railway, a container platform):

- **Persistent disk**: `DB_FILE` must point at a volume that survives redeploys. If storage can't be reached, the server returns 503, and the participant is told plainly that nothing was submitted. Success is never faked.
- **HTTPS**: run behind TLS (most platforms do this for you) and set `TRUST_PROXY=1` if there is a proxy in front.
- **One instance**: SQLite plus the in-memory rate limiter assume a single process. That is ample for a meetup.
- **Backups**: copy the `.db` file (and its `-wal` file), or use *Export CSV* in the dashboard before and after the event.
- **Health check**: `GET /api/health` returns `{ ok, storage, ai }`.

A minimal Dockerfile, if you want one:

```dockerfile
FROM node:22-slim
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build && npm prune --omit=dev
ENV NODE_ENV=production DB_FILE=/data/safari.db
VOLUME /data
EXPOSE 8787
CMD ["node", "server/index.js"]
```

---

## Privacy and safety

- The notebook, cards and journey stay in the participant's browser until they contribute a card.
- A submission stores the approved card, the inferred themes, the reactions behind it (as a short journey summary), the introduce preference and the attribution choice. A **name** is stored only for named attribution. An **email** is stored only if it was given *and* the person said yes or maybe to introducing, or chose named attribution.
- Original submissions are never modified. Organisers add shortlist flags, table assignments and private notes alongside them.
- Personal details are only visible in the access-controlled dashboard. Attendees never see each other's submissions.
- Submissions are idempotent: each card has a client-generated reference with a unique constraint, so double-clicks, retries and flaky networks can't create duplicates.
- Organiser sessions use an HMAC-signed, httpOnly, SameSite=Strict cookie scoped to `/api/organiser`. State-changing organiser requests also need a custom header. Login, T37 and submission endpoints are rate-limited. The CSV export guards against spreadsheet formula injection.

---

## Editing the content

All the words live in `shared/content.js`; themes live in `shared/themes.js`. Both are plain data.

- **Places** (`LOCATIONS`): `id`, `name`, `short`, `arrival` (what T37 says on arrival) and `blurb`. Map positions are in `POS` in `src/components/WorldMap.jsx`; nearby paths are in `NEIGHBOURS` in `src/components/Location.jsx`; the mobile route is `MOBILE_ROUTE` in `WorldMap.jsx`. Each place's illustration is in `src/art/Places.jsx` and `src/art/Landscape.jsx`.
- **Encounters** (`ENCOUNTERS`): each has an `id`, `location`, `type` and `themes` (ids from `shared/themes.js`). By type:
  - `scene`: `teaser`, `panels` (each with `cast` of `{ who, mood }`, an optional `prop`, and a `caption`), and a `t37` line.
  - `statement`: `text`.
  - `dilemma`: `teaser`, `a` and `b` (`{ who, line }`), `tension`, `t37`.
  - `thought`: `text` (a "what if").
  - `noticed`: `text` (something T37 has observed).
  - `open`: `text` and a `t37` line.

  `statement`, `thought` and `noticed` can also carry an optional `t37` line.
  The cast (`CAST`) is fox, owl, bear, rabbit, elephant and badger; props are listed in `src/art/Props.jsx`.
- **Reactions** (`REACTIONS`) are per encounter type. Each has a `weight` (how strongly it signals interest) and an optional `invite` that offers a note field.
- **Connections** (`CONNECTIONS`) drive T37's observations and connection-based topic suggestions: `themes`, a `core` theme, the `observe` line T37 says, and `topics` written as templates.
- **Themes** (`THEMES`): add keywords to improve classification of free text.

Run `npm test` after editing: the tests check that every encounter refers to a real place and real themes.

---

## Personas we tested

| Persona | What happens |
| --- | --- |
| **Has nothing in mind** | Wanders freely. After a few saved reactions across places, T37 may offer one tentative observation. The Clearing suggests topics from what they kept. |
| **Random explorer** | Visits places in any order and skips encounters. T37 never pushes. The map's *T37 suggests a look* is a gentle highlight, not a gate. |
| **Saves unrelated thoughts** | No connection is shown unless three or more entries share a theme. The Clearing offers one topic per thought or invites them to combine some themselves. Nothing is forced together. |
| **Disagrees** | *Hmm. I'm not so sure* and *There's another way to see this* are first-class reactions, saved with the participant's own counterpoint. Topics built from them keep the disagreement in the participant's words. |
| **Arrives with a problem** | *I already have something in mind* goes to a short exchange with T37, then straight to the Clearing (or a wander first). The card starts from their words. |
| **Contributes multiple topics** | Several cards can be drafted, approved and submitted. Each has its own submission reference. *Add another topic* follows the campfire. |
| **Explores without submitting** | *I don't think I have a topic today* is a respected ending with its own farewell. The notebook stays on their device. Nothing is sent. |

Tests that back these up: `test/discovery.test.js` (theme scoring, the connection threshold, topic suggestions that use only the participant's words, refine/combine, similarity) and `test/server.test.js` (validation, duplicate prevention, name/email minimisation, organiser access control, CSV export, the AI fallback, and a 503 rather than a fake success when storage fails).

---

## Accessibility

- Every control is a text-labelled button or link, and the whole journey works by keyboard. Map places are focusable, overlays trap focus and close with Esc, and there is a skip link.
- `prefers-reduced-motion` turns off walking, page turns and typewriter text. No animation ever blocks input.
- Text is dark ink on cream paper throughout. Meaning is always carried in words, never by an illustration or colour alone. Decorative art is hidden from screen readers.
