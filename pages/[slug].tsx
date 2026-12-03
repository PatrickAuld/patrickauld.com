import { useRouter } from 'next/router'
import ErrorPage from 'next/error'
import ArticleLayout from '../components/article-layout'
import PostBody from '../components/post-body'
import { getPostBySlug, getAllPosts } from '../lib/api'
import PostType from '../types/post'
import Head from 'next/head'
import Link from 'next/link'
import markdownToHtml from '../lib/markdownToHtml'
import { formatPublicationDate } from '../lib/publication-date'

type Props = {
  post: PostType
}

const Post = ({ post }: Props) => {
  const router = useRouter()
  if (!router.isFallback && !post?.slug) {
    return <ErrorPage statusCode={404} />
  }
  return (
    <ArticleLayout title={router.isFallback ? 'Loading…' : post.title}>
      <Head>
        <title>{`${post.title} | Patrick Auld`}</title>
      </Head>
      {post.sourceUrl && (
        <>
          {post.subtitle && <p className="text-xl">{post.subtitle}</p>}
          <p className="text-sm">
            {post.author?.name}
            {post.date && (
              <>
                {post.author?.name && ' · '}
                <time dateTime={post.date}>{formatPublicationDate(post.date)}</time>
              </>
            )}
          </p>
        </>
      )}
      {!router.isFallback && <PostBody content={post.content} />}
      {post.sourceUrl && (
        <footer className="mt-8 flex flex-wrap gap-x-4 gap-y-2 text-base">
          <Link href="/publications">All It Depends articles</Link>
          <a href={post.sourceUrl}>Original on Substack</a>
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
    'subtitle',
    'date',
    'author',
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
