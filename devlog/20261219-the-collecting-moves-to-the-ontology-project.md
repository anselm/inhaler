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
