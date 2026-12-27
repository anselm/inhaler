# inhaler

Project-specific orientation only. House policy (devlog, git, UX, writing,
deploy) comes from the harness and is not repeated here.

## What this is

A general reader of public news and media, as a service: it collects what is published about the places it follows and
does the simple analysis (relevance, a sentence, facts with dates, points on a map, a daily list of issues), in passes that
mark and sweep. No presentation beyond a status page. Three places so far: Sausalito (for `esimv1-sausalito-model`),
Cortes Island and Salt Spring Island (the sources the `cortes`, `saltspring` and `saltspring-ontology` projects fetch for
themselves, so that one day they can read from here). Anselm, 22 and 23 November 2026: it is a separate service unrelated
to esimv1; it consolidates collecting and simple analysis; matchmaker and the ontology project keep their own deeper
analysis; none of those projects is to be changed until this one has proved itself (`devlog/20261122-one-inhaler.md`).

## Where things are

- Code: this folder. Repo: `anselm/inhaler` (public).
- Devlog: `devlog/` (dated entries; read the tail first). `todo.md` is the open work.
- `bin/inhale.mjs` the command line; `lib/store.mjs` the only code that touches the database;
  `lib/fetch.mjs` the only code that makes a request for a source; `lib/sources/*.mjs` one file
  per source kind; `lib/passes/*.mjs` one file per pass; `lib/llm.mjs` the model tiers;
  `lib/server.mjs` the read API; `beats/*.json` the beats.
- Data: `data/inhale.db` (SQLite, not in git).

## The room (2026-12-18)

This project's own room is the tmux session `inhaler` on canada1, in this folder, opened by
the manager on Anselm's ask (`devlog/20261218-a-room-of-its-own-and-two-more-networks.md`).
Before that it was built from inside the esimv1 room. Push is not a deploy here
(`deploy/deploy.sh` by hand, on Anselm's say), so push `main` after committing.

## Project-specific facts

- Models. On the VM the passes read through OpenRouter with `anthropic/claude-haiku-5.5` (Anselm, 2026-11-22: "we will be
  using openrouter and or anthropic api keys"), about three seconds an item, capped at `INHALE_BUDGET=300` calls a day. The
  key is the house's shared OpenRouter key (`harness/private/openrouter.md`), kept in the VM's `/srv/inhaler/env`; calls
  carry `X-Title: inhaler` so the OpenRouter dashboard shows this service's share. Run with no settings, as on canada1,
  it uses the local `ollama:gpt-oss:20b` (about five seconds an item, free). OpenRouter does not enforce enum values in a
  schema, so the digest maps an unknown kind to `other` and never retries for it.
- FixTweet (`api.fxtwitter.com`): `/2/profile/<name>/statuses` gives an account's recent posts;
  search answers 503 "unavailable due to current API limitations" (22 November 2026). A wrong
  account name answers 404.
- When a model cannot be asked, the digest pass stops and leaves items as they are. It must never
  mark them failed for that (the ontology project lost 1,474 documents that way).
- An item is marked gone only after a successful fetch of a source that lists everything it has
  (`lists_all` in the beat file), never after a failed or empty fetch.
- Nothing about pitching, fundraising or private conversations goes in this repository.
- Live since 2026-11-22: https://inhaler.exe.xyz/ (exe.dev VM `inhaler`; units `inhaler-loop`, `inhaler-api` on port
  8000, `inhaler-backup.timer`; code in `/srv/inhaler`, database `/srv/inhaler/data/inhale.db`, settings in
  `/srv/inhaler/env`). `deploy/deploy.sh` by hand on Anselm's say; it never overwrites the VM's database. Its loop
  fetches, digests and locates every fifteen minutes and reads the issues again once a day.
  To read on canada1 against a copy: fetch `inhaler/inhale-latest.db.gz` from the bucket, or run a beat locally.
- Nightly backup to Cloudflare R2, bucket `esimv1`, prefix `inhaler/` (the credential is esimv1's, `~/.config/cf/r2`).
- X is read by ontology.monster now (19 December 2026), from the mark this service reached. The `worldsim` beat's X source carries `"stopped"` in the beat file and the fetch pass never asks a stopped source; do not remove that, a post read here would be paid for twice. The key stays in `~/.config/inhaler/x` on canada1 and is also in the ontology VM's private settings. On this service's VM `INHALE_SKIP_BEATS=worldsim,world`: the `world` beat is stopped too (Anselm: "yes stop inhaler world beat"), since nothing read it.
- The fetch loop is stopped since 20 December 2026, 6:17 pm Pacific (21 December 02:17 UTC), on Anselm's word ("Let's stop it"), after it
  sent his phone a notice about an X account that ontology.monster had read two minutes earlier. `inhaler-loop` is stopped and
  disabled; `inhaler-api` (the status page and read API) and the nightly backup still run, and the database is as the loop
  left it. `deploy/deploy.sh` no longer enables or restarts the loop. To start it: `sudo systemctl enable --now inhaler-loop`.
- The whole service is stopped since 27 December 2026, about 20:10 UTC (Anselm: "we may as well even stop the old inhaler
  itself, even delete it from the exe.dev"): `inhaler-api` and `inhaler-backup.timer` are stopped and disabled as the loop
  was, and the address answers 503. The VM, its database and code are still there; deleting the VM waits for his plain yes.
  The last backup (27 December, checked against the live database table by table) is in the bucket; the VM's settings are
  copied to `~/.config/inhaler/vm-env` on canada1. To start: `sudo systemctl enable --now inhaler-api inhaler-backup.timer`
  (`devlog/20261227-the-service-is-stopped.md`). Lines below that say it "still runs" are from before this.
- Nothing reads this service since 19 December 2026 (20 December UTC). Its last reader, the Sausalito Model's page, reads
  ontology.monster's `/api/v1/places/sausalito/facts` and `/issues` (Anselm: "lets switch sausalito to rely on
  ontology.monster"); the beat's eight sources are read there and its 392 facts and 10 issues were copied across
  (`bin/import-place.mjs` in `anselm/ontology-scraper`). The service still runs, on his word not to stop it; stopping it
  is his call and would lose nothing that is not also there or in the nightly backup.
- Everything this service held for a place is in ontology.monster since 20 December 2026 UTC (Anselm, 19 December:
  "make ontology.monster the sole aggregator in our fleet"). Sausalito, Salt Spring and Cortes are places there; their
  facts and issues were copied with their ids (392, 418 and 119 facts), and the island pages and ssontology.exe.xyz read
  it directly and collect nothing themselves. Nothing was ever built that reads the Cortes or Salt Spring beats here.
  The service still runs on his word not to stop it; stopping it is his call.
- To be made obsolete (Anselm, 2026-12-19: "Conceptually deprecate the inhaler - but don't stop the service for now"): ontology.monster (`anselm/ontology-scraper`)
  takes on the collecting and is where questions are asked; this service keeps running for the Sausalito page and gets no new work
  (`devlog/20261219-the-collecting-moves-to-the-ontology-project.md`). ontology.monster read the `world` beat for one day (18 December) and no longer does;
  the `worldsim` beat's posts and pages were copied into it (`inhale export worldsim whole`). Nothing reads `world` now.
  Matchmaker stays separate ("it scans for resumes"). Cortes, saltspring and saltspring-ontology are not to be changed until he says
  (2026-11-22: "the inhaler will have to prove itself first").
- On the VM `INHALE_SKIP_BEATS=worldsim`: that beat runs on canada1 only until the X key and the backlog's reader are decided. Article text goes out only to a keyed request.
- Helpers (2026-11-22, Anselm: "inhaler collects raw content, marked as dirty, anybody such as canada1 can go and grab some,
  do analysis, and push analysis back"): `POST /work/claim` and `/work/done` need `Authorization: Bearer <secret>` from the
  VM's `INHALE_KEYS` (name:secret pairs). The VM leaves a new item for helpers for `INHALE_HOLD_S` (1800 s) and then reads
  it itself. From canada1: `INHALE_HELP_KEY=$(cat ~/.config/inhaler/help-key) node bin/inhale.mjs help https://inhaler.exe.xyz`
  reads with the local model. It is not left running; canada1 is not to run services durably.
- The root address serves a plain status page (`lib/page.mjs`). The repository is public (Anselm said either is fine).
- Passes mark and sweep (Anselm, 2026-11-23: "we first ingest and then separately do other chores like geolocate"): an item
  carries `digest` (new, done, failed, skip) and `locate` (new, done); a fact carries `locate`. A new chore is a new mark and
  a new sweep in `lib/passes/`. A pass that cannot run leaves its rows marked: no model stops the digest, no Overpass answer
  leaves the locate pass waiting an hour. Never mark a row failed for a cause that is not the row's.
- Island sources (2026-11-23): Cortes Currents answers 403 to some networks and Salt Spring Exchange answered 500 on the first
  try, as the island projects' own notes say they do; Reddit is left out because it refuses data-centre addresses and would
  only raise alerts. Radio streams are named in a beat's `media` and not read.
- The name server (2026-11-23, Anselm: "add our own place name server using geonames - i would incrementally attempt to
  fetch this and then use it when ready"): `lib/names.mjs`, tables `names` and `names_loaded`. The loop loads one missing
  country per round for the countries in the beats' `countries` (curl and unzip on the machine; the United States is 2.2
  million rows and about 300 MB in the database, loaded in half a minute on canada1). The locate pass uses whatever has
  arrived and looks again at everything when a beat's count of names changes. The backup leaves these tables out.
  An item's places are in `item_places` and come back as `places` on `/items` (Anselm: "allow multiple places per post").
- A "beat" is one thing the service follows: a place with a box, or a subject without one; one file in `beats/`.


- Headlines (2026-11-24, Anselm: "the inhaler should summarize for us yes ... a good job for it as part of a simple analytics role"): every fact has `headline`, four to nine words, asked for with the claim at digest and written for older facts by the `headlines` pass (`lib/passes/headlines.mjs`, 12 claims a call, in the loop's default passes). A headline is a shortening of the claim only; it is not checked against the source.
- A person's reading as a beat (2026-12-18, `devlog/20261218-a-reading-list-as-a-beat.md`): `beats/worldsim.json` is Anselm's X account read as fuel for his world simulations, a beat with `"lens": "reference"` (a subject: relevance is usefulness, topics only from the beat's list, a form in `category`). Source kind `x` (`lib/sources/x.mjs`) is X's own paid API, `INHALE_X_BEARER`; the key is in `~/.config/inhaler/x` on canada1 (Anselm, 2026-12-18: "just use it") and never in git. It asks only for posts newer than the last it saw, so a post is paid for once; do not clear that source's `etag`. FixTweet stays for the place beats and fails for days at a time.
- The follow pass (`lib/passes/follow.mjs`, between fetch and digest, for sources with `"follow": true`) reads the pages items link to into `pages`; `INHALE_BROWSER=/snap/bin/chromium` adds a browser for refused pages on a machine that has one. A blocked or thin page is the page's state; the item is still read.
- Query for consumers: `/beats/<id>/items?q=&topic=&form=&relevant=1`, `/beats/<id>/items/<item>`, `/beats/<id>/topics`.
