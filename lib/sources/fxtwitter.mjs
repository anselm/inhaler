// An account's recent posts on X, through the FixTweet API (api.fxtwitter.com), which answers
// without a key. `url` in the beat file is the account's name. It gives timelines; it has no
// search ("unavailable due to current API limitations", 22 November 2026), so a place is followed
// by the accounts that speak about it, and the digesting pass decides which posts concern it.
//
// An account's reposts come with its own posts, each marked with who reposted it, and the links
// in a post come written out, so an account can also be read as a person's reading list: the
// links are kept in `raw.links` for the follow pass.
//
// "back": N in the beat file walks the timeline backwards as well, N pages (20 posts each) a
// round, from where the last round stopped; the place is kept in the source's etag, so a failed
// round loses nothing and the walk ends by itself when the timeline does. FixTweet answers 404
// or 500 for minutes at a time (18 December 2026), for accounts it read an hour before.
const mine = /^https?:\/\/(www\.|mobile\.)?(x|twitter)\.com\//i
function linksOf(s) {
  const out = new Map()
  for (const p of [s, s.quote]) {
    if (!p) continue
    for (const f of p.raw_text?.facets || []) if (f.type === 'url' && f.replacement && !mine.test(f.replacement)) out.set(f.replacement, { url: f.replacement })
    if (p.card?.url && !mine.test(p.card.url)) out.set(p.card.url, { url: p.card.url, title: p.card.title || null, description: p.card.description || null })
  }
  return [...out.values()].slice(0, 6)
}
const itemOf = (s, name) => ({
  key: s.id, url: s.url, title: null, text: s.text + (s.quote?.text ? `\n(quoting ${s.quote.author?.screen_name || 'a post'}: ${s.quote.text})` : ''),
  author: s.author?.name || name, published: s.created_timestamp || (Date.parse(s.created_at) / 1000 | 0) || null,
  raw: { by: s.author?.screen_name || null, likes: s.likes, reposts: s.reposts ?? s.retweets, replies: s.replies, media: (s.media?.all || []).map((m) => m.url).slice(0, 4), reposted_by: s.reposted_by?.screen_name || null, links: linksOf(s) } })

export async function fxtwitter(source, get) {
  const name = source.url.replace(/^@/, ''), base = `https://api.fxtwitter.com/2/profile/${encodeURIComponent(name)}/statuses`
  const page = async (cursor) => {
    const r = await get(base + (cursor ? `?cursor=${encodeURIComponent(cursor)}` : ''), { accept: 'application/json' })
    if (!r.ok) throw Object.assign(new Error(r.error), { retryAfter: r.retryAfter })
    const d = JSON.parse(r.text)
    if (d.code !== 200) throw new Error(d.message || `fxtwitter ${d.code}`)
    return d
  }
  const first = await page(null), items = (first.results || []).filter((s) => s.type === 'status' && s.text).map((s) => itemOf(s, name))
  // the walk back: where it stands is "back:<cursor>", and "back:end" when the timeline gave no more
  const back = Number(process.env.INHALE_BACK || source.config.back || 0); let etag
  if (back > 0 && source.etag !== 'back:end') {
    let cursor = source.etag?.startsWith('back:') ? source.etag.slice(5) : first.cursor?.bottom
    for (let i = 0; i < back && cursor; i++) {
      let d; try { d = await page(cursor) } catch { break }            // a failed page is asked for again next round
      items.push(...(d.results || []).filter((s) => s.type === 'status' && s.text).map((s) => itemOf(s, name)))
      const next = d.results?.length ? d.cursor?.bottom : null
      cursor = next && next !== cursor ? next : null
    }
    etag = cursor ? `back:${cursor}` : 'back:end'
  }
  return { items, etag }
}
