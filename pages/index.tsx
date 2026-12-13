import Canopy, { Letters } from '../components/canopy'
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
        <Canopy />
        <nav aria-label="Explore">
          <Link href="/README" aria-label="Personal README of the site author">
            <Image
              src="/profile.jpeg"
              alt="Headshot of Patrick J Auld"
              width={40}
              height={40}
              preload
            />
            README
          </Link>
          <Link href="/quotes" aria-label="Patrick Auld's quotes">
            Quotes I like
          </Link>
          <Link href="/publications">Posts</Link>
        </nav>
        <header className="drift">
          <h1 aria-label="Patrick J Auld">
            <Letters text="Patrick J Auld" />
          </h1>
          <p>
            Principal engineer at <a href="https://roblox.com">Roblox</a>.
            Futurist at <a href="https://auldcellars.com">Auld Cellars</a>.
          </p>
        </header>
        <section aria-label="Recent writing">
          {posts.map((post, i) => (
            <article key={post.slug} className="drift">
              <Link href={postPath(post.slug)}>
                <div className="when">
                  {i === 0 && <span>Latest essay</span>}
                  <time dateTime={post.date}>
                    {formatPublicationDate(post.date)}
                  </time>
                </div>
                <h2 aria-label={post.title}>
                  <Letters text={post.title} />
                </h2>
                {post.description && <p>{post.description}</p>}
                <span className="open">
                  Read essay <span aria-hidden="true">→</span>
                </span>
              </Link>
            </article>
          ))}
        </section>
        <div className="more">
          <Link href="/publications">All posts</Link>
          <a href="https://patrickauld.substack.com">Newsletter ↗</a>
        </div>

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
