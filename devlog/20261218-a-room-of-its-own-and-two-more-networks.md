# A room of its own, and two more networks to read

18 December 2026. Written by the manager session on canada1 (Claude Fable 5.1,
https://claude.ai/code/session_015hEPJzvbXdXF8Co74KgFXc) when it opened this project's
first room of its own, a tmux session named `inhaler` on canada1 in `~/projects/2027/inhaler`.
Until now the inhaler was built from inside the esimv1 room (`devlog/20261122-init.md`); that
room is not this project's and is at the end of its context, so what it knew that is not on
disk is gone. This entry is the hand-over: what is on disk, what state the service is in, and
what Anselm asked for next.

## The ask

Anselm, 17 December, to the manager, after asking whether the inhaler ever had a session:

> hmm, i feel like we should spawn a new room - a tmux room i think on canada1 - let's try
> give it appropriate fuel or context if needed - if its devlog is incomplete - i need to
> expand it more to scrape linkedin and twitter

## What is on disk and not in the devlog

The devlog ends on 23 November. Three commits on 24 November have no entry: a fifth pass,
`headlines`, gives each fact four to nine words, asked for at digest time and written for
older facts by the pass (Anselm: "the inhaler should summarize, a simple analytics role");
the model's answer is read from its outermost braces; headlines go twelve to a call with a
larger output limit after twenty-five at once came back empty from the hosted model.
`todo.md` is the open work and was last touched then.

## State of the service on 18 December (looked at, not changed)

- inhaler.exe.xyz: `inhaler-loop`, `inhaler-api`, `inhaler-backup.timer` and docker all
  active. The loop runs every fifteen minutes and reads through
  `openrouter:anthropic/claude-haiku-5.5`; it digested items this morning (a Salt Spring
  rescue, the Sausalito city manager, coastal flood advisories) and read thirteen issues at
  03:43 UTC. So the shared OpenRouter key still works there.
- The database is 374 MB; items by digest state: 1,200 done, 11,286 skip. Cortes shows two
  failing sources on the status page.
- `/srv/inhaler` on the VM is not a git checkout (it is rsynced by `deploy/deploy.sh`), so
  "what version is deployed" has to be read from the files, not `git log`.
- Not measured yet, still: what the service spends in a week (`todo.md`, Service).

## The two networks

What exists: X is read per account through FixTweet (`lib/sources/fxtwitter.mjs`,
`/2/profile/<name>/statuses`); its search endpoint answered 503 on 22 November. Four X
accounts are in the Sausalito beat. There is no LinkedIn source of any kind, and no X search.

What Anselm wants is wider: "scrape linkedin and twitter". The first entries this room
should write, each ending in a test that could pass or fail:

1. **X beyond timelines.** What FixTweet gives today (profile statuses, single posts) and
   whether its search works now; what a place beat needs that is not an account list
   (search by place name, hashtags, lists, replies); and which of the other public
   routes (syndication endpoints, Nitter instances, the paid API's basic tier) is
   dependable enough to be a source kind that marks and sweeps like the others.
2. **LinkedIn.** There is no public read API for posts; the platform's terms forbid
   scraping and it blocks data-centre addresses, which is also what Reddit does to the
   VM (`todo.md`, Sources). The room should say plainly what can be read without logging
   in (company pages and public posts render for a browser, with limits), what the house
   is willing to do (a logged-in session is a person's credential, and this repository
   is public), and what the matchmaker project already learned about LinkedIn, since it
   reads job postings. Decide the shape before writing a source: a `linkedin` kind, a
   headless browser as a fetcher tier, or a helper that runs from canada1 with a
   residential address rather than from the VM.
3. Both networks give short posts with no dated facts in them most of the time; the
   digest's relevance gate and the "skip" count (11,286 already) will decide whether
   they add anything. Measure on one beat before adding to all four.

Nothing above is decided; it is the manager's reading of the ask and of the repository.
Anselm continues in the inhaler room.
