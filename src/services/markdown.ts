import MarkdownIt from 'markdown-it'
import markdownItFootnote from 'markdown-it-footnote'
import markdownItTaskLists from 'markdown-it-task-lists'
import * as markdownItEmoji from 'markdown-it-emoji'
import markdownItAnchor from 'markdown-it-anchor'
import * as markdownItTocDoneRightImport from 'markdown-it-toc-done-right'
import { getHighlighter, type Highlighter } from 'shiki'
import katex from 'katex'
import mermaid from 'mermaid'
import DOMPurify from 'dompurify'

// Some markdown-it plugins are CommonJS and their default export may be
// nested under `.default` when imported via Vite/ESM. Normalize them.
const markdownItTocDoneRight: any =
  (markdownItTocDoneRightImport as any).default ||
  (markdownItTocDoneRightImport as any)

// Initialize Shiki highlighter
let shikiHighlighter: Highlighter | null = null

async function getHighlighterInstance() {
  if (!shikiHighlighter) {
    shikiHighlighter = await getHighlighter({
      themes: ['github-dark', 'github-light'],
      langs: [
        'javascript', 'typescript', 'python', 'rust', 'go', 'java',
        'c', 'cpp', 'csharp', 'php', 'ruby', 'swift', 'kotlin',
        'html', 'css', 'scss', 'sql', 'bash', 'powershell',
        'json', 'yaml', 'xml', 'markdown', 'dockerfile', 'toml',
      ],
    })
  }
  return shikiHighlighter
}

// Initialize mermaid
mermaid.initialize({
  startOnLoad: false,
  theme: 'default',
  securityLevel: 'strict',
})

// markdown-it instance
const md = new MarkdownIt({
  html: true,
  linkify: true,
  typographer: true,
  breaks: false,
})

// Safely register plugins — a single bad plugin must never crash the app.
function safeUse(plugin: any, opts?: any) {
  // Normalize CJS/ESM interop: default export may be under .default
  const resolved = (plugin && typeof plugin === 'object' && 'default' in plugin) ? plugin.default : plugin
  if (typeof resolved !== 'function') {
    console.warn('Skipped non-callable markdown-it plugin:', resolved)
    return
  }
  try {
    md.use(resolved as any, opts)
  } catch (e) {
    console.warn('Failed to register markdown-it plugin:', e)
  }
}

safeUse(markdownItFootnote)
safeUse(markdownItTaskLists, { enabled: true, label: true })
safeUse(markdownItEmoji)
safeUse(markdownItAnchor, {
  level: [1, 2, 3, 4],
})
safeUse(markdownItTocDoneRight, {
  level: [1, 2, 3],
  listType: 'ul',
  containerClass: 'table-of-contents',
})

// Custom code block handler with Shiki
const originalRender = md.render.bind(md)

export async function renderMarkdown(content: string, isDark: boolean = false): Promise<string> {
  // Step 1: Parse markdown to HTML
  let html = originalRender(content)

  // Step 2: Highlight code blocks with Shiki
  try {
    const highlighter = await getHighlighterInstance()
    const codeBlocks = html.match(/<pre><code class="language-(\w+)">([\s\S]*?)<\/code><\/pre>/g) || []
    
    for (const block of codeBlocks) {
      const match = block.match(/<pre><code class="language-(\w+)">([\s\S]*?)<\/code><\/pre>/)
      if (match) {
        const [, lang, code] = match
        const decodedCode = decodeHtmlEntities(code)
        const highlighted = highlighter.codeToHtml(decodedCode, {
          lang: lang || 'text',
          theme: isDark ? 'github-dark' : 'github-light',
        })
        html = html.replace(block, highlighted)
      }
    }
  } catch (e) {
    console.warn('Shiki highlighting failed:', e)
  }

  // Step 3: Render math (KaTeX)
  html = renderMath(html)

  // Step 4: Render mermaid diagrams
  html = renderMermaid(html)

  // Step 5: Sanitize HTML (XSS protection)
  html = DOMPurify.sanitize(html, {
    ADD_TAGS: ['span', 'div', 'annotation', 'mermaid'],
    ADD_ATTR: ['class', 'id', 'data-line', 'target', 'rel'],
  })

  return html
}

function renderMath(html: string): string {
  // Block math ($$ ... $$)
  html = html.replace(/\$\$([\s\S]*?)\$\$/g, (_match, math) => {
    try {
      return `<div class="katex-display">${katex.renderToString(math.trim(), { displayMode: true, throwOnError: false })}</div>`
    } catch {
      return `<pre class="math-error">Math Error: ${math}</pre>`
    }
  })

  // Inline math ($ ... $)
  html = html.replace(/(?<!\$)\$(?!\$)((?![\s$])[^$\n]+?)(?<!\s)\$(?!\$)/g, (_match, math) => {
    try {
      return katex.renderToString(math.trim(), { displayMode: false, throwOnError: false })
    } catch {
      return `<code class="math-error">$${math}$</code>`
    }
  })

  return html
}

function renderMermaid(html: string): string {
  html = html.replace(/<pre><code class="language-mermaid">([\s\S]*?)<\/code><\/pre>/g, (_match, code) => {
    const id = `mermaid-${Math.random().toString(36).substr(2, 9)}`
    const decodedCode = decodeHtmlEntities(code)
    return `<div class="mermaid" id="${id}" data-mermaid="${encodeURIComponent(decodedCode)}">${decodedCode}</div>`
  })
  return html
}

function decodeHtmlEntities(text: string): string {
  const entities: Record<string, string> = {
    '&amp;': '&',
    '&lt;': '<',
    '&gt;': '>',
    '&quot;': '"',
    '&#39;': "'",
    '&nbsp;': ' ',
  }
  return text.replace(/&amp;|&lt;|&gt;|&quot;|&#39;|&nbsp;/g, match => entities[match] || match)
}

export function extractHeadings(content: string): Array<{ id: string; level: number; text: string }> {
  const headings: Array<{ id: string; level: number; text: string }> = []
  const lines = content.split('\n')

  for (const line of lines) {
    const match = line.match(/^(#{1,6})\s+(.+)$/)
    if (match) {
      const level = match[1].length
      const text = match[2].replace(/\s*\{#.*?\}/, '').trim()
      const id = text
        .toLowerCase()
        .replace(/[^\w\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '')
      headings.push({ id, level, text })
    }
  }

  return headings
}

export async function renderMermaidDiagrams(container: HTMLElement): Promise<void> {
  const elements = container.querySelectorAll('.mermaid[data-mermaid]')
  for (const el of elements) {
    try {
      const code = decodeURIComponent(el.getAttribute('data-mermaid') || '')
      const { svg } = await mermaid.render(el.id, code)
      el.innerHTML = svg
    } catch (e) {
      console.warn('Mermaid rendering failed:', e)
    }
  }
}

export default { renderMarkdown, extractHeadings, renderMermaidDiagrams }
