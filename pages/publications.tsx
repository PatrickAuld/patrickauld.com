import Head from 'next/head'
import Link from 'next/link'
import ArticleLayout from '../components/article-layout'
import { getAllPosts } from '../lib/api'
import { formatPublicationDate } from '../lib/publication-date'
import PostType from '../types/post'

type Publication = Pick<PostType, 'slug' | 'title'> & {
  date: string
  subtitle: string | null
}

export default function Publications({ posts }: { posts: Publication[] }) {
  return (
    <ArticleLayout title="It Depends">
      <Head>
        <title>It Depends archive | Patrick Auld</title>
      </Head>
      <p>Understanding tradeoffs in tech, business, and people.</p>
      <p><a href="https://patrickauld.substack.com/subscribe">Subscribe on Substack</a></p>
      <ul className="list-none space-y-6 p-0">
        {posts.map(({ slug, title, subtitle, date }) => (
          <li key={slug}>
            <time className="block text-sm" dateTime={date}>{formatPublicationDate(date)}</time>
            <Link className="font-semibold" href={`/${slug}`}>{title}</Link>
            {subtitle && <div>{subtitle}</div>}
          </li>
        ))}
      </ul>
    </ArticleLayout>
  )
}

export function getStaticProps() {
  const posts: Publication[] = getAllPosts(['slug', 'title', 'subtitle', 'date', 'sourceUrl'])
    .filter(({ sourceUrl, date }) => sourceUrl && date)
    .map(({ slug, title, subtitle, date }) => ({ slug, title, subtitle: subtitle ?? null, date }))
    .sort((first, second) => second.date.localeCompare(first.date))

  return { props: { posts } }
}
