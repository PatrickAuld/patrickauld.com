import Dial from '../components/dial'
import Head from 'next/head'
import Image from 'next/image'
import Link from 'next/link'
import Layout from '../components/layout'
import { getPublications } from '../lib/api'
import { postPath } from '../lib/site-url'
import { formatPublicationDate } from '../lib/publication-date'

type Entry = { slug: string; title: string; date: string; description?: string }

export async function getStaticProps() {
  const posts: Entry[] = getPublications(['slug', 'title', 'description'])
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 7)
    .map(({ slug, title, date, description }) => ({
      slug,
      title,
      date,
      description: description || '',
    }))
  return { props: { posts } }
}

export default function Home({ posts }: { posts: Entry[] }) {
  return (
    <Layout>
      <Head>
        <title>Patrick J Auld</title>
        <meta
          name="description"
          content="Patrick J Auld’s writing on engineering, teams and decision-making, personal README and favorite quotes."
        />
      </Head>
      <div className="home">
        <header className="identity">
          <Dial>
            <Image
              src="/profile.jpeg"
              width={800}
              height={800}
              sizes="120px"
              preload
              alt="Headshot of Patrick J Auld"
            />
          </Dial>
          <h1>Patrick J Auld</h1>
          <p>
            Principal engineer at <a href="https://roblox.com">Roblox</a>.
            Futurist at <a href="https://auldcellars.com">Auld Cellars</a>.
          </p>
          <nav>
            <Link
              href="/README"
              aria-label="Personal README of the site author"
            >
              Personal README
            </Link>{' '}
            <Link href="/quotes" aria-label="Patrick Auld's quotes">
              Quotes I like
            </Link>
          </nav>
        </header>
        <section>
          <div className="channel">
            It Depends{' '}
            <a href="https://patrickauld.substack.com">Newsletter ↗</a>
          </div>
          {posts.map((post, i) => (
            <Link
              key={post.slug}
              href={postPath(post.slug)}
              className="transmission"
            >
              <time dateTime={post.date}>
                {i === 0 && <b>Latest</b>}
                {formatPublicationDate(post.date)}
              </time>
              <h2>{post.title}</h2>
              {i === 0 && post.description && <p>{post.description}</p>}
            </Link>
          ))}
          <Link href="/publications" aria-label="Posts">
            All posts →
          </Link>
        </section>

        <footer className="contact">
          <a href="mailto:patrick+homepage@patrickauld.com">Email</a>
          <a
            href="https://x.com/patrickauld"
            aria-label="Patrick Auld on X/Twitter"
          >
            X
          </a>
          <a
            href="https://www.linkedin.com/in/patrickauld"
            aria-label="Patrick Auld on LinkedIn"
          >
            LinkedIn
          </a>
        </footer>
      </div>
    </Layout>
  )
}
