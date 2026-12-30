import MarkdownIt from 'markdown-it'

// Stored notes are plain Markdown. No embedded HTML, remote images or arbitrary
// same-origin actions, even when the document came from an imported archive.
const md = new MarkdownIt({ html: false, breaks: true, maxNesting: 32 })
const escape = md.utils.escapeHtml
const localFile = /^\/home\/notes\/files\/[A-Za-z0-9_-]{1,72}$/
const web = /^https?:\/\//i
const valid = md.validateLink
md.validateLink = url => valid(url) && (
  localFile.test(url) || web.test(url) || /^mailto:/i.test(url) || url.startsWith('#')
)
const rules = md.renderer.rules
rules.image = (tokens, index, options, env, renderer) => {
  const token = tokens[index], src = token.attrGet('src') || ''
  const title = escape(renderer.renderInlineAsText(token.children, options, env) || '图片')
  if (localFile.test(src)) return '<img loading="lazy" src="' + src + '" alt="' + title + '">'
  // Do not fetch external images, including tracking pixels.
  return web.test(src) && !env.link
    ? '<a href="' + escape(src) + '" target="_blank" rel="noopener noreferrer">' + title + ' ↗</a>'
    : title
}
rules.link_open = (tokens, index, options, env, renderer) => {
  const token = tokens[index]
  env.link = true
  if (web.test(token.attrGet('href'))) {
    token.attrSet('target', '_blank')
    token.attrSet('rel', 'noopener noreferrer')
  }
  return renderer.renderToken(tokens, index, options)
}
rules.link_close = (tokens, index, options, env, renderer) => {
  env.link = false
  return renderer.renderToken(tokens, index, options)
}

// Render wiki references and nested tags only inside ordinary text tokens.
const inline = /\[\[([^\[\]\n|]{1,256})(?:\|([^\[\]\n]{1,256}))?\]\]|(^|\s)#([\p{L}\p{N}_-]+(?:\/[\p{L}\p{N}_-]+)*)/gu
rules.text = (tokens, index, options, env) => {
  const text = tokens[index].content
  if (env.link) return escape(text)
  let html = '', offset = 0
  for (const match of text.matchAll(inline)) {
    const [raw, wiki, label, space, tag] = match
    html += escape(text.slice(offset, match.index))
    html += wiki
      ? '<a href="#" data-wiki="' + escape(wiki.trim()) + '">' + escape(label || wiki) + '</a>'
      : space + '<span data-tag="' + escape(tag) + '">#' + escape(tag) + '</span>'
    offset = match.index + raw.length
  }
  return html + escape(text.slice(offset))
}
md.core.ruler.after('inline', 'tasks', state => {
  const {tokens} = state
  for (let i = 2; i < tokens.length; i++) {
    const item = tokens[i - 2], token = tokens[i]
    if (item.type !== 'list_item_open' || tokens[i - 1].type !== 'paragraph_open' || token.type !== 'inline') continue
    const first = token.children[0]
    if (first?.type !== 'text') continue
    const mark = /^\[([ xX])\](?:\s+|$)/.exec(first.content)
    if (!mark) continue
    first.content = first.content.slice(mark[0].length)
    const checked = mark[1] !== ' '
    item.attrSet('class', checked ? 'zxmd-task done' : 'zxmd-task')
    const box = new state.Token('task_box', 'input', 0)
    box.meta = {checked, line: item.map[0]}
    token.children.unshift(box)
  }
})
rules.task_box = (tokens, index) => {
  const {checked, line} = tokens[index].meta
  return '<input type="checkbox" data-line="' + line + '" disabled' + (checked ? ' checked' : '') + '>'
}

export function render(body) {
  return md.render(String(body ?? ''), {})
}
