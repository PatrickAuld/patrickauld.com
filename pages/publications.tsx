import Head from 'next/head'
import Link from 'next/link'
import ArticleLayout from '../components/article-layout'
import PostBody from '../components/post-body'
import PostMetadata from '../components/post-metadata'
import { getAllPosts } from '../lib/api'
import markdownToHtml from '../lib/markdownToHtml'
import PostType from '../types/post'

export default function Publications({ posts }: { posts: PostType[] }) {
  return (
    <ArticleLayout title="Posts" as="div">
      <Head>
        <title>Posts | Patrick Auld</title>
      </Head>
      <ol role="list" className="list-none divide-y divide-gray-200 p-0 dark:divide-gray-700">
        {posts.map((post) => (
          <li key={post.slug} className="py-8 first:pt-0 last:pb-0">
            <article aria-labelledby={`post-${post.slug}`}>
              <h2 id={`post-${post.slug}`}>
                <Link href={`/${post.slug}`} prefetch={false}>{post.title}</Link>
              </h2>
              <PostMetadata post={post} />
              <PostBody content={post.content} />
            </article>
          </li>
        ))}
      </ol>
    </ArticleLayout>
  )
}

export async function getStaticProps() {
  const publications = getAllPosts(['slug', 'title', 'subtitle', 'date', 'author', 'sourceUrl', 'content'])
    .filter(({ sourceUrl, date }) => sourceUrl && date)
    .sort((first, second) => second.date.localeCompare(first.date))

  const posts = await Promise.all(publications.map(async ({ sourceUrl, ...post }) => ({
    ...post,
    content: await markdownToHtml(post.content, { nestedHeadings: true }),
  })))

  return { props: { posts } }
}
