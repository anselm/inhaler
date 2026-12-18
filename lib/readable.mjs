// A web page as words: its title, its description, and the text of its article. Two readers.
// The first is Readability (@extractus/article-extractor, the one the ontology project has used
// since October), which finds the article among everything else on a news page. Where it finds
// nothing, the second uses the page's own marks: the <article> or <main> element, paragraphs and
// headings, with what is plainly not the article cut away. On one recent article from each of
// the world beat's feeds (18 December 2026) the first was cleaner on four, the second alone read
// one (gov.uk), and they agreed on the rest. Title and description are the publisher's own, as
// written for link previews.
import { extractFromHtml } from '@extractus/article-extractor'
import { plain } from './sources/feed.mjs'

const meta = (html, ...names) => { for (const n of names) { const m = html.match(new RegExp(`<meta[^>]+(?:property|name)=["']${n}["'][^>]*content=["']([^"']*)["']`, 'i')) || html.match(new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]*(?:property|name)=["']${n}["']`, 'i')); if (m?.[1]) return plain(m[1]) } return null }
const biggest = (html, tag) => (html.match(new RegExp(`<${tag}[\\s>][\\s\\S]*?</${tag}>`, 'gi')) || []).sort((a, b) => b.length - a.length)[0] || null
// what a page shows in place of itself when it has taken the reader for a robot
const WALL = /client challenge|security check|just a moment|attention required|are you a robot|verify you are (a )?human|enable javascript and cookies|access denied|captcha|unusual traffic|request blocked|pardon our interruption/i

const paragraphs = (h) => h.replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ').split(/<\/(?:p|div|li|h\d|tr|blockquote)>|<br\s*\/?>/i).map(plain).filter(Boolean).join('\n')

/// -> { title, description, text, how, wall } ; `wall` is true when the page is a challenge and not the article
export async function readable(html, url = undefined) {
  const title = meta(html, 'og:title', 'twitter:title', 'citation_title') || plain((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '') || null
  const description = meta(html, 'og:description', 'description', 'twitter:description', 'citation_abstract')
  const body = html.replace(/<!--[\s\S]*?-->/g, ' ').replace(/<(script|style|noscript|svg|nav|header|footer|aside|form|figure|iframe|template|button|select)[\s>][\s\S]*?<\/\1>/gi, ' ')
  const part = biggest(body, 'article') || biggest(body, 'main') || body
  const blocks = (part.match(/<(p|h[1-4]|li|blockquote|pre|dd)[\s>][\s\S]*?<\/\1>/gi) || []).map(plain).filter((t) => t.length > 30 || /[.:?!]$/.test(t))
  let text = blocks.join('\n'), how = 'marks'
  if (text.length < 400) { const all = plain(part); if (all.length > text.length * 2) text = all }      // a page built of <div>s only
  let art = null; try { art = await extractFromHtml(html, url) } catch { /* the second reader's words stand */ }
  const first = art?.content ? paragraphs(art.content) : ''
  if (first.length > 400) { text = first; how = 'readability' }
  text = text.slice(0, 60000)
  return { title, description, text, how, wall: text.length < 1500 && WALL.test(`${title || ''} ${text}`) }
}
