type PostType = {
  slug: string
  title: string
  content: string
  seoTitle?: string
  description?: string
  coverImage?: string
  subtitle?: string
  date?: string
  author?: { name: string }
  publication?: boolean
  sourceUrl?: string
}

export default PostType
