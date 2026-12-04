import { useRouter } from 'next/router'
import ErrorPage from 'next/error'
import ArticleLayout from '../components/article-layout'
import PageSeo from '../components/page-seo'
import PostBody from '../components/post-body'
import PostMetadata from '../components/post-metadata'
import { getPostBySlug, getAllPosts } from '../lib/api'
import type PostType from '../types/post'
import Link from 'next/link'
import markdownToHtml from '../lib/markdownToHtml'
import { postPath, PUBLICATIONS_PATH, SITE_URL } from '../lib/site-url'

type Props = {
  post: PostType
}

const Post = ({ post }: Props) => {
  const router = useRouter()
  if (!router.isFallback && !post?.slug) {
    return <ErrorPage statusCode={404} />
  }

  const path = postPath(post.slug)
  const image = post.coverImage ? new URL(post.coverImage, SITE_URL).href : undefined
  const isPublication = post.publication || post.sourceUrl
  const article = isPublication ? {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    mainEntityOfPage: new URL(path, SITE_URL).href,
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    image,
    author: post.author && {
      '@type': 'Person',
      name: post.author.name,
      url: post.author.name === 'Patrick Auld' ? SITE_URL : undefined,
    },
  } : undefined

  return (
    <ArticleLayout title={router.isFallback ? 'Loading…' : post.title}>
      <PageSeo title={post.seoTitle ?? post.title} path={path} description={post.description} image={image} article={article} />
      {isPublication && <PostMetadata post={post} />}
      {!router.isFallback && <PostBody content={post.content} />}
      {isPublication && (
        <footer className="mt-8 flex flex-wrap gap-x-4 gap-y-2 text-base">
          <Link href={PUBLICATIONS_PATH}>All posts</Link>
          {post.sourceUrl && <a href={post.sourceUrl}>Original on Substack</a>}
        </footer>
      )}
    </ArticleLayout>
  )
}


export default Post

type Params = {
  params: {
    slug: string
  }
}

export async function getStaticProps({ params }: Params) {
  const post = getPostBySlug(params.slug, [
    'title',
    'slug',
    'content',
    'seoTitle',
    'description',
    'coverImage',
    'subtitle',
    'date',
    'author',
    'publication',
    'sourceUrl',
  ])
  const content = await markdownToHtml(post.content || '')

  return {
    props: {
      post: {
        ...post,
        content,
      },
    },
  }
}

export async function getStaticPaths() {
  const posts = getAllPosts(['slug'])

  return {
    paths: posts.map((posts) => {
      return {
        params: {
          slug: posts.slug,
        },
      }
    }),
    fallback: false,
  }
}
