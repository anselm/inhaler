// An account's posts and reposts on X through X's own API (api.x.com/2), which needs a paid key:
// INHALE_X_BEARER, an app's bearer token. `url` in the beat file is the account's name. It gives
// what FixTweet gives (lib/sources/fxtwitter.mjs) and reaches further back: X serves an
// account's most recent 3,200 posts, where FixTweet's walk ended at 849 (18 December 2026).
// Every post read is paid for, so the walk back is slow by choice: "back": N pages of 100 a
// round, its place kept in the source's etag as in the FixTweet kind, ending by itself. The
// newest post seen is kept there too ("since:<id>"), and each round asks only for what is newer,
// so a post is paid for once.
// Without a key the source fails and says so; nothing else is affected.
//
// A repost arrives cut short ("RT @name: ..."); the whole post is among the referenced posts
// asked for with it, and that is the one kept, under its own address, marked with who reposted.
// a link as X followed it, without the marks that trackers and cookie walls add to it
const clean = (u) => { try { const a = new URL(u); for (const k of [...a.searchParams.keys()]) if (/^(utm_|linkId$|error$|code$|fbclid$|s$|si$)/.test(k) && !/youtu/.test(a.host)) a.searchParams.delete(k); return a.toString() } catch { return u } }
const mine = /^https?:\/\/(www\.|mobile\.)?(x|twitter)\.com\//i
const FIELDS = 'expansions=referenced_tweets.id,referenced_tweets.id.author_id,author_id&tweet.fields=created_at,entities,referenced_tweets,note_tweet,public_metrics&user.fields=username,name&max_results=100'

export async function x(source, get) {
  const key = process.env.INHALE_X_BEARER; if (!key) throw new Error('no INHALE_X_BEARER')
  const name = source.url.replace(/^@/, ''), headers = { Authorization: `Bearer ${key}` }
  const call = async (path) => { const r = await get(`https://api.x.com/2/${path}`, { accept: 'application/json', headers }); if (!r.ok) throw Object.assign(new Error(`${r.error}: ${String(r.text || '').slice(0, 160)}`), { retryAfter: r.retryAfter }); return JSON.parse(r.text) }
  const id = source.config.user_id || (await call(`users/by/username/${encodeURIComponent(name)}`)).data?.id
  if (!id) throw new Error(`X knows no account ${name}`)
  const items = [], mark = Object.fromEntries(String(source.etag || '').split(';').map((p) => p.split(':')).filter((p) => p.length === 2)); let newest = mark.since || null
  const page = async (token, since = null) => {
    const d = await call(`users/${id}/tweets?${FIELDS}${token ? `&pagination_token=${encodeURIComponent(token)}` : ''}${since ? `&since_id=${since}` : ''}`)
    if (d.meta?.newest_id && (!newest || BigInt(d.meta.newest_id) > BigInt(newest))) newest = d.meta.newest_id
    const posts = new Map((d.includes?.tweets || []).map((t) => [t.id, t])), users = new Map((d.includes?.users || []).map((u) => [u.id, u]))
    const words = (t) => t.note_tweet?.text || t.text || '', urls = (t) => [...(t.note_tweet?.entities?.urls || []), ...(t.entities?.urls || [])]
    for (const t of d.data || []) {
      const ref = (kind) => posts.get(t.referenced_tweets?.find((r) => r.type === kind)?.id)
      const whole = ref('retweeted') || t, quoted = ref('quoted'), by = users.get(whole.author_id)
      const links = new Map(); let text = words(whole)
      for (const u of [...urls(whole), ...(quoted ? urls(quoted) : [])]) { const to = clean(u.unwound_url || u.expanded_url || ''); if (!to) continue; text = text.replace(u.url, to); if (!mine.test(to)) links.set(to, { url: to, title: u.title || null, description: u.description || null }) }
      items.push({ key: whole.id, url: `https://x.com/${by?.username || 'i'}/status/${whole.id}`, title: null, text: text + (quoted ? `\n(quoting ${users.get(quoted.author_id)?.username || 'a post'}: ${words(quoted)})` : ''),
        author: by?.name || name, published: Date.parse(whole.created_at) / 1000 | 0 || null,
        raw: { by: by?.username || null, likes: whole.public_metrics?.like_count, reposts: whole.public_metrics?.retweet_count, replies: whole.public_metrics?.reply_count, reposted_by: whole === t ? null : name, links: [...links.values()].slice(0, 6) } })
    }
    return d.meta?.next_token || null
  }
  // what is new since the last round (all of it, a few pages at most), or the first hundred the first time
  let older = await page(null, mark.since)
  if (mark.since) for (let i = 0; i < 5 && older; i++) older = await page(older, mark.since)
  let at = mark.back ?? null
  const back = Number(process.env.INHALE_BACK || source.config.back || 0)
  if (back > 0 && at !== 'end') {
    let token = at || older
    for (let i = 0; i < back && token; i++) { try { token = await page(token) } catch { break } }
    at = token || 'end'
  }
  return { items, etag: [at ? `back:${at}` : null, newest ? `since:${newest}` : null].filter(Boolean).join(';') || undefined }
}
