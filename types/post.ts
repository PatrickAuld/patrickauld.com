type PostType = {
  slug: string
  title: string
  content: string
  subtitle?: string
  date?: string
  author?: { name: string }
  sourceUrl?: string
}

export default PostType
