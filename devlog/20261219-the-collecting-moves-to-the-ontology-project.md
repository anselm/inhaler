# The collecting moves to the ontology project

19 December 2026, the `inhaler` room on canada1 (Claude Code, Claude Fable 5.2,
https://claude.ai/code/session_018TGCFhGJb64JpM51mYGs62). The other half is in
github.com/anselm/ontology-scraper, `devlog/20261219-its-own-intake-and-a-reading-list.md`.

## The decision

Anselm, 19 December, after the questions of the day before showed what this store cannot
answer (`20261218-a-question-put-to-the-reading-list.md`). I had argued for keeping the two
services and putting the questions in the ontology project; he went further:

> I now agree that the ontology.monster should be the place where we do high level queries
>
> Conceptually deprecate the inhaler - but don't stop the service for now - but basically
> will start to plan to make it obsolete. This leaves existing dependencies running.
>
> Improve Ontology.monster to take on inhalation functions - build new replacement in
> parallel to inhaler. [...] We sever the dependency on the inhaler (even if it means
> duplicate work). Note it may make sense to copy the inhaler data over from sql to mongo
>
> We ignore worldsim. [the simulator's gridded data] will come from very well defined
> classical GIS sources [...] Can revisit later.

So: this service keeps running for what reads it (the Sausalito page), gets no new work, and
is to be replaced piece by piece by the ontology project. Cortes, Salt Spring and matchmaker
are not part of today.

## Done today

- `inhale export <beat> whole`: each item with its words, the pages it links to and their
  text, and its facts, one JSON object a line; the last line is the sources with the mark
  each had reached. Written for this move; it is how any beat leaves.
- The `worldsim` beat (3,227 posts, 919 read pages) was exported on canada1 and imported into
  the ontology project's database on its VM. X was not asked again. The mark
  `since:2133588742200021300` went with it.
- The ontology project no longer reads from here: yesterday's change there is reverted and
  its settings (`INHALER_URL` and the two beside it) are removed from its VM. It polls its
  own feeds, as before 18 December.

## Left as it is, knowingly

- The `world` beat still runs on the VM and still follows its articles; nothing reads it now.
  It costs this service model calls. Dropping it is a one-line change to make when wanted.
- The `ontology` key is still in the VM's `INHALE_KEYS`; unused.
- `worldsim` stays on canada1's local database only. It must not be fetched from two places:
  when the ontology project gets its own X poller, `beats/worldsim.json` goes from here.

## What is worth carrying over, when the ontology project wants it

`lib/sources/x.mjs` (a post paid for once), `lib/passes/follow.mjs` with `lib/readable.mjs`
and the browser in `lib/fetch.mjs` (pages that refuse a plain request; the test for a wall),
and the rule in every pass that a row is never failed for a cause that is not its own.
The name server and the place beats stay here: the ontology project places things its own way.

## Later the same day: X is read there, and the world beat is stopped

Anselm, on a list of next steps for ontology.monster: "we should put the x poller in ontology
monster - not exposing the key" and "yes stop inhaler world beat".

- ontology.monster reads the account itself now (`lib/inhale/x.mjs` there, a port of
  `lib/sources/x.mjs` here), every six hours, from the mark this service had reached
  (`since:2133588742200021300`). Its first round brought 56 posts. The key went from
  `~/.config/inhaler/x` on canada1 into that VM's private settings by hand and is in neither
  repository.
- So that no post is paid for twice, the `worldsim` beat's X source carries `"stopped"` in
  `beats/worldsim.json`, and the fetch pass leaves a stopped source alone. The beat's posts and
  pages stay in the local database on canada1 as they were.
- On this service's VM, `INHALE_SKIP_BEATS=worldsim,world` and the loop and the API were
  restarted. The `world` beat's rows are still in the database; nothing fetches for it.
  The code on the VM is unchanged (no deploy).

What still runs here: Sausalito, Cortes Island and Salt Spring Island, as before.

## The last reader leaves (19 December, evening; 20 December UTC)

Anselm asked who still relies on inhaler.exe.xyz. The VM's access log was empty and a search of
the projects on canada1 found one reader: the Sausalito Model's page, which asked for the
Sausalito beat's issues and facts. He said: "lets switch sausalito to rely on ontology.monster",
and "i wouldn't worry about verifying sausalito too much - just a basic sanity check".

Done the same evening, in three repositories:

- `anselm/ontology-scraper` got places (`lib/places/`): the beat's eight sources, this
  service's reading of an item for facts (the prompt and the checks of `lib/passes/digest.mjs`),
  its matching of named places (`lib/passes/locate.mjs`, against the 571 names this service
  held for the town, exported from the VM's store), and its daily reading of issues
  (`lib/passes/issues.mjs`). Three requests in its public API serve them.
- This service's 392 facts and 10 issues for Sausalito were copied there with their ids, read
  from `/beats/sausalito/facts` and `/issues`. Nothing here was changed or stopped.
- `anselm/esimv1-sausalito-model`: the page asks ontology.monster. Deployed and looked at: 22
  marks on the ground, 10 issues, no errors.

What this service did that the other does not: mark a weather alert gone when it ends, place
items as well as facts, write headlines for facts that came without one, load GeoNames by
country and ask OpenStreetMap for local names (the town's list was carried as a file). Cortes
Island and Salt Spring are still read here and by nobody.

This service now has no reader. It keeps running because Anselm said not to stop it.

## The islands go too

Later the same evening (20 December UTC) Anselm asked that Cortes, Salt Spring and the Salt Spring ontology page stop
collecting for themselves and read ontology.monster, "the sole aggregator in our fleet". The Cortes and Salt Spring
beats here were the plan for exactly that, made on 22 November, and no page ever read them. They were used once, as the
source of the import: 418 facts and 13 issues for Salt Spring, 119 and 9 for Cortes, and the place names the locate
pass had gathered (2,493 and 285), all copied into ontology.monster with `bin/import-place.mjs` there. The islands'
sightings, photographs and landmarks came from the island pages' own stores, not from here.

So this service now holds nothing for any place that ontology.monster does not also hold, and nothing reads it. It is
still running: the three place beats fetch and digest every fifteen minutes within the daily budget of 300 model calls.
Stopping it, or stopping the three beats with `INHALE_SKIP_BEATS`, is his call. The account is in
`anselm/ontology-scraper`, `devlog/20261219-the-islands-read-from-here.md`.

## The loop is stopped (20 December, evening)

Anselm, 20 December: "I see the inhaler complaining . Hmm nothing is using it anymore", then "Let's stop it".

The complaint was a notice to his phone at 02:05 UTC on 21 December: "a source keeps failing (sausalito): X: NWS Bay
Area: HTTP 500". It was this service's own reading of that account through FixTweet, which fails on and off.
ontology.monster had read the same account at 02:03 UTC (20 posts, 1 new, 2 facts). The service had been fetching the
three place beats every fifteen minutes, finding nothing new, and sending a notice whenever a source failed three
times in a row (18 and 19 December too).

Done on the VM at 02:17 UTC: `sudo systemctl disable --now inhaler-loop`. Left as they were: `inhaler-api` (status page
and read API, answering), `inhaler-backup.timer`, the database (378 MB, last written 00:50 UTC), the settings. The
deploy script no longer enables or restarts the loop, so a deploy does not start it by accident.

To start it again: `sudo systemctl enable --now inhaler-loop` on the VM. The VM itself still exists and is his to
remove; the nightly backup in R2 (`inhaler/`) holds the database.
