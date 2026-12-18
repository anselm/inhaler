// A web page as words: its title, its description, and the text of its article. No browser and
// no library: the page's own marks are used (the title and description a publisher writes for
// link previews, the <article> or <main> element, paragraphs and headings), and what is plainly
// not the article is cut away first. It is a reader for the digest, not an archive: enough of the
// words that a model can say what the page reports and quote from it.
import { plain } from './sources/feed.mjs'

const meta = (html, ...names) => { for (const n of names) { const m = html.match(new RegExp(`<meta[^>]+(?:property|name)=["']${n}["'][^>]*content=["']([^"']*)["']`, 'i')) || html.match(new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]*(?:property|name)=["']${n}["']`, 'i')); if (m?.[1]) return plain(m[1]) } return null }
const biggest = (html, tag) => (html.match(new RegExp(`<${tag}[\\s>][\\s\\S]*?</${tag}>`, 'gi')) || []).sort((a, b) => b.length - a.length)[0] || null
// what a page shows in place of itself when it has taken the reader for a robot
const WALL = /client challenge|security check|just a moment|attention required|are you a robot|verify you are (a )?human|enable javascript and cookies|access denied|captcha|unusual traffic|request blocked|pardon our interruption/i

/// -> { title, description, text, wall } ; `wall` is true when the page is a challenge and not the article
export function readable(html) {
  const title = meta(html, 'og:title', 'twitter:title', 'citation_title') || plain((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '') || null
  const description = meta(html, 'og:description', 'description', 'twitter:description', 'citation_abstract')
  const body = html.replace(/<!--[\s\S]*?-->/g, ' ').replace(/<(script|style|noscript|svg|nav|header|footer|aside|form|figure|iframe|template|button|select)[\s>][\s\S]*?<\/\1>/gi, ' ')
  const part = biggest(body, 'article') || biggest(body, 'main') || body
  const blocks = (part.match(/<(p|h[1-4]|li|blockquote|pre|dd)[\s>][\s\S]*?<\/\1>/gi) || []).map(plain).filter((t) => t.length > 30 || /[.:?!]$/.test(t))
  let text = blocks.join('\n')
  if (text.length < 400) { const all = plain(part); if (all.length > text.length * 2) text = all }      // a page built of <div>s only
  text = text.slice(0, 20000)
  return { title, description, text, wall: text.length < 1500 && WALL.test(`${title || ''} ${text}`) }
}
