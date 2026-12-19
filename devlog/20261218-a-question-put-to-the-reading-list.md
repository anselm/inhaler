# A question put to the reading list, and what answering it took

18 December 2026, the `inhaler` room on canada1 (Claude Code, the same session as the two
entries before). Nothing in the code changed; this is what was found and what it suggests.

## The ask

Anselm, once his reposts were in the `worldsim` beat:

> i am trying to filter for a set of notable researchers that are building actual large scale
> digital twins with an ecosystem focus. i want to answer that question, but also i want to
> think about how the inhaler could have an interface that can answer questions like that.

and, while it was being worked on:

> the term 'digital twins' is not always used explicitly - different people use different
> terms to describe the topic - generally speaking there is macro scale futures modeling or
> prediction or so on.

## The backlog, finished

The run on canada1 ended. Of 3,227 posts, 1,104 were judged of use by the local model
(`gpt-oss:20b`). Of 1,324 linked pages: 919 read, 164 thin, 139 blocked, 68 skipped (video and
PDF), 34 failed. So about seven linked pages in ten have their words here.

## How it was answered

By hand, from the local database, with no interface:

1. A pattern over each post and the page it links to, for the twin by name, then for
   ecosystem words together with modelling words: 169 posts.
2. The posts the digest had tagged with an ecosystem topic and that named a model: 60 more.
3. After his second message, any word for looking ahead (scenario, projection, forecast,
   world model, foundation model, tipping point, Earth system, limits to growth) together
   with any living or planetary subject: 180 more.

About 400 one-line posts were read by the session's model, then twenty in full with their
pages. Roughly 60,000 tokens of reading. The answer went to Anselm in the session.

## What stood in the way

- **The words.** Thirty posts of 3,227 say "digital twin", and most of those are cities and
  buildings. The ecosystem work goes by "world model", "scenario-conditioned simulation",
  "foundation model", "forecast". `q=` matches a word; the question is a meaning.
- **The tags are loose.** The local model put "simulation" on 458 posts, shader snippets among
  them, and "digital twins" on 59. They narrow a list; they do not answer.
- **The question is about people and the store holds posts.** The account that posted is often
  a reader, not the builder: one account that summarises papers is 61 of the 1,104. The
  builder's name is on the linked page, and for an arXiv or Nature page the reader keeps the
  abstract and drops the author list.
- **"Actual" and "large scale" are fields nobody wrote down.** Whether a thing is a running
  system, a paper, a demo or an essay, and whether it covers a reef, a region or the planet,
  had to be judged post by post.
- **"Notable" is not in the store at all.** It needs knowledge from outside.
- **The same post comes more than once** when its author reposts it months later.
- **What is not there.** X gives the last 3,200 posts (December 2024 on); PDFs and videos are
  not read; one page in ten is refused.

## What the inhaler could offer

In the order I would build them, each in the service's own manner (a mark and a sweep):

1. **Search over everything it holds.** One full-text index (SQLite FTS5, in `lib/store.mjs`)
   over a post, its summary and the page it links to, with a compact one-line answer per item.
   Today `q=` does not look inside pages. This is what steps 1 to 3 above did by hand.
2. **Who made it.** Keep the `citation_author`, `citation_title` and institution marks that
   arXiv, Nature and most journals put in a page's head; the follow pass already has the page
   in hand. Costs no model call.
3. **A `works` pass.** For each item of use, one model call that writes down the work the post
   is about: its name, the people and institutions behind it, what it is (running system,
   research model, demo, dataset, essay), its reach (organism, site, region, planet), and
   whether the poster made it or passed it on. Then "who is building X" is a query over
   `works` and `people`, and repeats of one work fold together.
4. **A standing question.** A question saved on a beat (`questions`), each item marked against
   it by the digest's model (yes or no, a sentence why), the answer composed from the yeses
   with the posts cited. It runs again as new posts arrive, so a consumer such as the
   simulation engine reads `/beats/worldsim/questions/<id>` as it reads `/items`.
5. **Nearness by meaning** (an embedding per item) only if 1 and 3 together still miss
   things. It needs a second model on the VM or a helper, and the hand run suggests that a
   wide pattern plus a model's judgement already finds what there is.

The honest shortest path is the one taken today: a session with a model reads the store. So
the first two steps should serve that reader well (a search that answers in lines, authors
kept) before the inhaler tries to answer by itself. An answer from the inhaler's own small
model would have been worse than this one: its tags were the loosest part.

Not decided: whether `works` belongs here or in the ontology project, which already resolves
people and organisations and now reads from here. Simple who and what, written at digest, is
this service's kind of work; joining them across sources is the other's.

## Two more questions, as tests

Anselm, later the same hour:

> for example, who are 50 people i would invite to a futures modeling technical conference?
> or who are 10 people or projects i would fund?

Both ask for a ranked list of people and projects, with a reason each. From the hand reading
the store yields about 45 named people and a dozen institutions, and for most of them one or
two posts. So these are the cases the `works` pass (step 3) has to serve: a person or project
as a row, with what they built, its kind and reach, how many posts stand behind it, and
whether they posted it themselves. Ranking beyond that count is a judgement the asker's model
makes; the service's part is to hand over the rows and the evidence.
