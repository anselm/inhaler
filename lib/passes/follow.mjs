// Pass 2, follow: go to the pages an item links to and keep their words, so that the model reads
// the article and not only the post that pointed at it. Only for sources whose beat file says
// "follow": true. A page is asked for once, whoever links to it, by the polite fetcher. An item
// that links to nothing (an article in a feed) is followed to its own address.
//
// A page ends in one of five states. read: its words are kept. skip: it is not a page of words
// (a PDF, an image; a video, whose title and description are kept). blocked: the publisher
// refused the request (401, 403, 429, 451) or answered with a challenge in place of the article.
// thin: it answered with almost no words (an application, a map, a page drawn by script).
// failed: it is gone, or did not answer three times. These are the page's own states and stay;
// the item is read by the model anyway, from the post and the title and description the page or
// its link preview gave. Where this machine has a browser (INHALE_BROWSER), blocked and thin
// pages are asked for once more through it, and an item whose page is read that way goes back
// to the model. PDFs and video transcripts are not read yet.
import { politeGet, browserGet, hasBrowser } from '../fetch.mjs'
import { readable } from '../readable.mjs'
import * as store from '../store.mjs'

const REFUSED = new Set([401, 402, 403, 406, 429, 451])
const HEADERS = { 'Accept-Language': 'en' }
const VIDEO = /^(www\.|m\.)?(youtube\.com|youtu\.be|vimeo\.com)$/i
const keep = async (url, how, html, final_url, status) => {
  const p = await readable(html, final_url || url)
  if (p.wall) { store.pageResult(url, { state: 'blocked', status, how, final_url, error: 'a challenge in place of the page' }); return 'blocked' }
  if (p.text.length < 300) { store.pageResult(url, { state: 'thin', status, how, final_url, title: p.title, description: p.description, error: `only ${p.text.length} characters of text` }); return 'thin' }
  store.pageResult(url, { state: 'read', status, how, final_url, title: p.title, description: p.description, text: p.text }); return 'read'
}

export async function followPass(beat, { limit = 40, log = console.log } = {}) {
  const n = { read: 0, blocked: 0, thin: 0, skip: 0, failed: 0, later: 0, by_browser: 0 }
  for (const pg of store.pagesToFollow(beat.id, limit)) {
    const r = await politeGet(pg.url, { accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.5', headers: HEADERS })
    let state
    if (VIDEO.test(new URL(pg.url).host)) { const p = r.ok ? await readable(r.text, pg.url) : {}; store.pageResult(pg.url, { state: 'skip', status: r.status, how: 'plain', title: p.title, description: p.description, error: 'a video' }); state = 'skip' }
    else if (r.ok && r.type && !/html|xml|text\/plain/i.test(r.type)) { store.pageResult(pg.url, { state: 'skip', status: r.status, how: 'plain', final_url: r.url, error: r.type.slice(0, 60) }); state = 'skip' }
    else if (r.ok) state = await keep(pg.url, 'plain', r.text, r.url, r.status)
    else if (REFUSED.has(r.status)) { store.pageResult(pg.url, { state: 'blocked', status: r.status, how: 'plain', error: r.error }); state = 'blocked' }
    else if (r.status === 404 || r.status === 410) { store.pageResult(pg.url, { state: 'failed', status: r.status, how: 'plain', error: r.error }); state = 'failed' }
    // no answer, or the server's own trouble: not the page's fault until it has happened three times
    else { const last = pg.tries >= 2; store.pageResult(pg.url, { state: last ? 'failed' : 'new', status: r.status, how: 'plain', error: r.error }); state = last ? 'failed' : 'later' }
    n[state]++; log(`follow   ${state.padEnd(7)} ${pg.url.slice(0, 90)}${r.ok ? '' : ` (${r.error})`}`)
  }
  if (hasBrowser()) for (const pg of store.pagesBlocked(beat.id, limit)) {
    const r = await browserGet(pg.url)
    const state = r.ok ? await keep(pg.url, 'browser', r.text, null, pg.status) : (store.pageResult(pg.url, { state: pg.state, status: pg.status, how: 'browser', error: r.error }), pg.state)
    if (state === 'read') { n.by_browser++; store.followed(beat.id, pg.url) }
    log(`follow   browser ${state.padEnd(7)} ${pg.url.slice(0, 80)}${r.ok ? '' : ` (${r.error})`}`)
  }
  return { ...n, items_followed: store.followed(beat.id), pages: store.pageCounts(beat.id) }
}
