import Link from 'next/link'
import ArticleLayout from '../components/article-layout'
import PageSeo from '../components/page-seo'
import PostBody from '../components/post-body'
import PostMetadata from '../components/post-metadata'
import { getPublications } from '../lib/api'
import markdownToHtml from '../lib/markdownToHtml'
import { postPath, PUBLICATIONS_PATH } from '../lib/site-url'
import type PostType from '../types/post'

export default function Publications({ posts }: { posts: PostType[] }) {
  return (
    <ArticleLayout title="Posts" as="div">
      <PageSeo
        title="It Depends posts"
        path={PUBLICATIONS_PATH}
        description="Read Patrick Auld’s It Depends articles on software design, engineering teams, and decision-making, in publication order."
      />
      <ol role="list" className="list-none divide-y divide-gray-200 p-0 dark:divide-gray-700">
        {posts.map((post) => (
          <li key={post.slug} className="py-8 first:pt-0 last:pb-0">
            <article aria-labelledby={`post-${post.slug}`}>
              <h2 id={`post-${post.slug}`}>
                <Link href={postPath(post.slug)} prefetch={false}>{post.title}</Link>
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
  const publications = getPublications(['slug', 'title', 'subtitle', 'author', 'content'])
    .sort((first, second) => second.date.localeCompare(first.date))

  const posts = await Promise.all(publications.map(async ({ publication, sourceUrl, ...post }) => ({
    ...post,
    content: await markdownToHtml(post.content, { nestedHeadings: true }),
  })))

  return { props: { posts } }
}
