# A person's reading as a beat: X through its own API, links followed, a subject lens

18 December 2026. Written by the inhaler room on canada1 (Claude Fable 5.2,
https://claude.ai/code/session_018TGCFhGJb64JpM51mYGs62), the first work done in this
project's own room. Logs of the one-off runs are in that session; the data is in
`data/inhale.db` on canada1 (beat `worldsim`). Nothing here is deployed.

## The ask

Anselm, 17 December, in the room:

> can you use fixtweet to scan @anselm tweets (mine) . i have been retweeting hundreds of
> posts about gis, simulations, mapping - as well as many tweets about 3d graphics and other
> odds and ends - but in this case i need fuel for my world simulations modeling in the form
> of posts, articles, references, citations related to ecosystems, gis, mapping and so on.
> this is two phase, first getting the retweets, and then finding a way to peek at the
> articles - some of these targets have robot blockers which is annoying - we may need to
> install a browser agent to help us. finally the downstream consumers of these data produts
> are going to need to be able to query you the inhaler for these.

He also asked whether the island and ontology projects read from here ("they should"), and
for the same treatment of his LinkedIn history. While the work ran: "i do have a twitter api
key and i did put 100 dollars in it", then the key itself ("just use it").

## What was found

- **FixTweet reads the account, with spells of refusal.** `/2/profile/anselm/statuses` gives
  20 posts a page with a cursor; a repost comes whole, marked `reposted_by`, with its links
  written out. For minutes at a time it answers 404 "User not found" or 500 for every
  account, including the four in the Sausalito beat, which is why those show as failing on
  the live status page (GGBridge and NWSBayArea since 13 December). Walked back with a
  cursor, the timeline ended at 849 posts (24 September 2026) of the account's 21,761.
- **X's own API reaches 3,200.** With Anselm's key (an app's consumer key and secret,
  exchanged for a bearer token; kept in `~/.config/inhaler/x` on canada1, mode 600, not in
  git) `GET /2/users/812567/tweets` gave 3,227 posts in 33 requests and 72 seconds: 3,110
  reposts, 1,105 with links to 1,324 pages outside X. Long posts come whole (`note_tweet`).
  Anselm read "3 dollars so far" on the developer console part-way; the `/2/usage/tweets`
  endpoint still said 0. Afterwards he read 91 dollars left of 100: nine dollars for about
  3,330 posts read (the walk and one test page of 100), a little over a quarter of a cent a
  post. At his twenty or so reposts a day the beat costs about five cents a day.
- **Following the links.** On the first 34 pages: a plain polite request read 19; 12 were
  refused or answered with a challenge (Nature, AP, link shorteners, YouTube); 2 were PDFs.
  The same 12 through headless Chromium on canada1 (`chromium --headless --dump-dom`): 6 more
  read (Nature's two papers, world.org), 3 still refused (AP, BusinessGreen, ow.ly), 3 were
  applications with no words. So about three in four pages can be read from canada1 and the
  browser recovers about half of what a plain request loses. The whole backlog's numbers
  are being counted by the run below.
- **Nobody reads from the inhaler but esimv1's Sausalito page.** `cortes`, `saltspring` and
  `saltspring-ontology` contain no reference to it; each still fetches for itself.

## What was built

- `lib/sources/x.mjs`, kind `x`: an account's posts and reposts through X's API. A repost is
  kept as the original post under its own address. `"back": N` walks N pages of 100 back a
  round and stops by itself; the newest id seen is kept, and each round asks only for newer
  posts, so a post is paid for once. Both marks live in the source's `etag`
  (`back:end;since:<id>`). Without `INHALE_X_BEARER` the source fails and says so.
- `lib/sources/fxtwitter.mjs` keeps a post's links too and has the same `"back"` walk.
- `lib/passes/follow.mjs`, a new pass between fetch and digest, for sources marked
  `"follow": true`. Tables `pages` (one row per address, whoever links to it) and
  `item_links`. A page ends as read, skip (PDF, image, video), blocked, thin or failed; an
  item waits for its pages' answers and is then read by the model with the page's words
  under the post's, or with the link preview's title and description when the page could
  not be read. `lib/readable.mjs` turns a page into words without a library.
- A browser as a second tier: `INHALE_BROWSER=/snap/bin/chromium` makes the pass ask blocked
  and thin pages once more through `browserGet` in `lib/fetch.mjs`; an item whose page is
  read that way goes back to the model. Unset, nothing changes.
- A lens. A beat with `"lens": "reference"` is a subject, not a place: relevance means "of
  use to someone modelling this subject", topics come only from the beat's own list of 26
  (this is `todo.md`'s "small fixed list of topics", for this beat), and each item gets a
  form (paper, report, article, dataset, tool, map, video, thread, announcement), kept in
  `category`. Facts are the same shape as everywhere. Helpers get the lens with the claim.
- `beats/worldsim.json`, "World simulation references": Anselm's account, every six hours.
- The read API: `/beats/worldsim/items?q=<words>&topic=<topic>&form=<form>&relevant=1`
  (`q` looks in the post, the summary and the linked pages), each item with its `links`;
  `/beats/worldsim/items/<id>` gives one item whole, with page text and facts;
  `/beats/worldsim/topics` counts topics and forms. `/facts` is as before.
- A fix found on the way: fetching an item again reset its `category` to the source's.

## The test that could fail

40 posts read by `gpt-oss:20b` under the lens: 36 judged of use, 4 not; summaries named the
journal or agency; facts carried quoted words. Topics were sometimes loose (Greenpeace's
boulders against trawling came back as gis, mapping, remote sensing). Not measured against a
stronger model. The routes above were called on a local server and answered.

## Running when this was written

`backlog.sh` (session scratchpad, not a service): the follow pass with the browser and the
digest with the local model over all 3,227 posts, on canada1. About twenty seconds a post, so
most of a day. Its totals (pages by state, share judged of use) belong in the next entry.

## Not done, and why

- **Not deployed.** On the VM this beat needs `INHALE_X_BEARER` in `/srv/inhaler/env`, or
  its source fails and the phone is alerted after three failures. The VM has no browser, and
  its 300 model calls a day would take eleven days on this backlog and starve the places.
  The way already in the house: the VM collects, canada1 reads as a helper; the same could
  hold for pages (a helper claims blocked pages and sends back their words). Not built.
- **Older than 3,200 posts.** Only X's account archive (Settings, "Download an archive of
  your data") has all 21,761; an importer for its `tweets.js` is small. Likes and bookmarks
  are separate endpoints; bookmarks need a login as the user, not the app's token.
- **PDFs and video transcripts** are skipped with their titles kept; papers are often PDFs.
- **LinkedIn.** No source. Its terms forbid scraping, it refuses data-centre addresses, and a
  logged-in session is a person's credential. LinkedIn gives a member their own history on
  request (Settings, Data privacy, "Get a copy of your data": `Shares.csv`, `Reactions.csv`,
  `Comments.csv`, with dates and links). An importer from that folder into this beat would
  put the posts through the same follow and digest passes. To be written against the real
  files when Anselm has them.
- **The island and ontology projects** are not changed: Anselm's rule of 22 November stands
  until he lifts it in their rooms, and `todo.md` lists what their pages need that is not
  here (an importance and a category per news item, full text of articles; the follow pass
  now gives the second).
