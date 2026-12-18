# The ontology project takes its intake from here

18 December 2026, the same room and session as the entry before
(`20261218-a-reading-list-as-a-beat.md`). The second consumer after the Sausalito page.

## The ask

Anselm, told that of his aggregators only the Sausalito page reads from the inhaler:

> matchmaker will probably stay separate - it scans for resumes - substantially different.
>
> you can definitely feel free to move ontology.monster over - i don't think it has an active
> claude session right now. this would mean making the change, and repushing to git and
> arguably redeploying (although it may self redeploy).

So matchmaker is off the list in `todo.md`, and the rule of 22 November ("lets not change
matchmaker or other projects yet") is lifted for ontology.monster. Cortes, Salt Spring and
`saltspring-ontology` are still unchanged and still wait for his word.

## What changed here

- The `world` beat's fourteen feeds are marked `"follow": true`. An item that links to
  nothing, which is every article in a feed, is followed to its own address, so the follow
  pass built this morning for posts serves feeds too. Only items new since the deploy are
  followed; the 11,000 already held are left as they are.
- The page reader has two readers: Readability (`@extractus/article-extractor`, the library
  the ontology project used) first, the page's own marks second. Compared on one article
  from each feed: the library cleaner on four, the second alone on gov.uk, the same on the
  rest; neither reads news.un.org, and science.org refuses.
- For a program that takes everything as it arrives: `/beats/<id>/items?fetched_since=<unix>
  &followed=1` lists by when this service got an item, once its pages have had their answer,
  with the feed's own `key` and the `source_url`. `/beats/<id>/items/<item>` gives the
  article's text only to a request with a key from `INHALE_KEYS`; without one it gives an
  excerpt and the page's length. The README's care about other people's writing now says so.
- `INHALE_SKIP_BEATS` names beats one machine leaves alone. The VM has `worldsim` there: that
  beat waits for the X key on the VM and for a decision on who reads its backlog.
- ReliefWeb was added and taken out again within the hour: it answers canada1 and answers
  406 to the VM.

## On the VM (deployed twice, about 08:27 UTC)

`/srv/inhaler/env`: `INHALE_PASSES` gained `follow`; `INHALE_KEYS` gained `ontology:<secret>`
(the secret is in `~/.config/inhaler/ontology-key` on canada1 and in the ontology VM's
`/etc/ontology.env`); `INHALE_SKIP_BEATS=worldsim`. The deploy script's rsync removed the
copy of the old file I had left beside it; the old values are the three lines above undone.

## What changed there

`anselm/ontology-scraper` `8735d3c`, deployed 08:30 UTC: `lib/inhale/inhaler.mjs` takes this
beat every ten minutes into the rows its poller wrote, under the same ids, and its own poll
asks only what is not carried here. Its entry is
`devlog/20261218-intake-through-the-inhaler.md` in that repository.

## Checked

Before the switch, 79 of 82 items held here from the last six hours were in its database
under the id its own poller gave them, and 3 were not there at all: no duplicates. After:
fourteen sources marked as coming through the inhaler, three rows taken, the sources page
looked at. The first rows carrying article text from here had not arrived when this was
written: the feeds were next due at 08:44 UTC. See the note at the foot.

## Left

- Pages are kept for ever: about 400 a day at a few thousand characters. A retention rule
  for beats nobody reads back further than a month.
- The loop follows at most forty pages a beat each round; a feed's burst waits a round.
- An hourly schedule replaces the ontology project's adaptive one for these feeds.

## Afterwards, 08:53 UTC

The first rows with article text arrived. The inhaler fetched 9 new Al Jazeera items at
08:42 and followed them (8 read, 1 thin: a video page). At 08:52 the ontology worker took
9 new rows, 7 with the article text from here and 2 to fetch itself, and analysed the
first of them from that text a minute later ("World Arabic Language Day", 14 entities).
