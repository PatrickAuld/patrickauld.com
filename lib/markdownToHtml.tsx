import remarkParse from 'remark-parse'
import remarkRehype from 'remark-rehype'
import rehypeStringify from 'rehype-stringify'
import type { Heading, Root } from 'mdast'
import {unified} from 'unified'

function nestHeadings(node: Root | Root['children'][number]) {
  if (node.type === 'heading' && node.depth < 6) {
    node.depth = (node.depth + 1) as Heading['depth']
  }
  if ('children' in node) {
    node.children.forEach(nestHeadings)
  }
}

export default async function markdownToHtml(markdown: string, { nestedHeadings = false } = {}) {
  const processor = unified().use(remarkParse)
  if (nestedHeadings) {
    processor.use(() => nestHeadings)
  }

  const result = await processor
    .use(remarkRehype, { allowDangerousHtml: true })
    .use(rehypeStringify, { allowDangerousHtml: true })
    .process(markdown)
  return String(result)
}
