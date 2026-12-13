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
        <header className="poster">
          <div className="print">
            <div className="photo">
              <Image
                src="/profile.jpeg"
                width={800}
                height={800}
                sizes="(max-width: 750px) 44vw, 540px"
                preload
                alt="Headshot of Patrick J Auld"
              />
            </div>
            <h1>
              Patrick
              <br />J Auld
              <svg aria-hidden="true" viewBox="0 0 100 100">
                <path
                  d="M50 0v100M0 50h100M15 15l70 70M15 85l70-70"
                  stroke="currentColor"
                  strokeWidth="13"
                />
              </svg>
            </h1>
            <p>
              Principal engineer at <a href="https://roblox.com">Roblox</a>.
              Futurist at <a href="https://auldcellars.com">Auld Cellars</a>.
            </p>
          </div>
          <nav>
            <Link
              href="/README"
              aria-label="Personal README of the site author"
            >
              Personal README
            </Link>{' '}
            <Link href="/quotes" aria-label="Patrick Auld's quotes">
              Quotes I like
            </Link>{' '}
            <a href="https://patrickauld.substack.com">Newsletter ↗</a>
          </nav>
        </header>
        <section>
          <div className="bar">
            <strong>Latest writing</strong>
            <Link href="/publications" aria-label="Posts">
              All posts →
            </Link>
          </div>
          {posts.map((post, i) => (
            <Link className="entry" key={post.slug} href={postPath(post.slug)}>
              <time dateTime={post.date}>
                {formatPublicationDate(post.date)}
              </time>
              <div>
                <h2>{post.title}</h2>
                {i === 0 && <p>{post.description}</p>}
              </div>
              <svg aria-hidden="true" viewBox="0 0 40 40">
                <path
                  d="M4 36L35 5M7 5H35V33"
                  stroke="currentColor"
                  strokeWidth="4"
                  fill="none"
                />
              </svg>
            </Link>
          ))}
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
