import { getQuotesFromCSV, type QuoteRow } from '../lib/quotes'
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
  const quotes = getQuotesFromCSV().filter(
    (row) => row.quote.length >= 45 && row.quote.length <= 115,
  )
  const pick =
    quotes.find((row) => row.attribution === 'Alton Brown') ?? quotes[0]
  const quote = pick
    ? { quote: pick.quote, attribution: pick.attribution }
    : null
  return { props: { posts, quote } }
}

export default function Home({
  posts,
  quote,
}: {
  posts: Entry[]
  quote: Pick<QuoteRow, 'quote' | 'attribution'> | null
}) {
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
        <header className="mast">
          <div className="author">
            <Image
              src="/profile.jpeg"
              width={800}
              height={800}
              sizes="64px"
              preload
              alt="Headshot of Patrick J Auld"
            />
            <h1>Patrick J Auld</h1>
            <p>
              Principal engineer at <a href="https://roblox.com">Roblox</a>.
              Futurist at <a href="https://auldcellars.com">Auld Cellars</a>.
            </p>
          </div>
          <div className="title">
            <span>It Depends</span>
            <svg
              aria-hidden="true"
              viewBox="-128 -106 256 248"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
            >
              <defs>
                <pattern
                  id="hatch"
                  width="3"
                  height="3"
                  patternUnits="userSpaceOnUse"
                  patternTransform="rotate(30)"
                >
                  <path d="M0 0V3" />
                </pattern>
                <path
                  id="spark"
                  d="M0 -10Q1 -1 8 0Q1 1 0 10Q-1 1 -8 0Q-1 -1 0 -10"
                  fill="currentColor"
                />
              </defs>
              <use href="#spark" x="-96" y="-48" />
              <use href="#spark" x="87" y="55" />
              <use href="#spark" x="69" y="-85" />
              <use href="#spark" x="-60" y="91" />
              <g transform="rotate(-19)">
                {[115, 112, 109, 104, 99, 97].map((r) => (
                  <ellipse key={r} rx={r} ry={r / 5} />
                ))}
              </g>
              <path d="M-47 42L-13 105H13L47 42M-24 58L-7 105M24 58L7 105" />
              <path fill="url(#hatch)" d="M-14 105H14L11 124H-11Z" />
              <path d="M-15 104H15M-14 108H14M-12 121H12" strokeWidth="3" />
              <circle r="70" fill="var(--paper)" />
              <path d="M0 -70A70 70 0 0 1 0 70Q87 0 0 -70" fill="url(#hatch)" />
              {[12, 26, 40, 53, 63, 68].map((r) => (
                <ellipse key={r} rx={r} ry="70" />
              ))}
              <path d="M0 -70V70M-47 52Q0 74 47 52M-64 27Q0 60 64 27M-51 -48Q0 -68 51 -48" />
              <g transform="rotate(-19)">
                {[115, 112, 109, 104, 99, 97].map((r) => (
                  <path
                    key={r}
                    d={`M${-r} 0a${r} ${r / 5} 0 0 0 ${2 * r} 0`}
                    strokeWidth="2"
                  />
                ))}
              </g>
            </svg>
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
        <div className="columns">
          <section>
            <div className="rubric">
              Essays{' '}
              <Link href="/publications" aria-label="Posts">
                All posts →
              </Link>
            </div>
            {posts.map((post, i) => (
              <Link
                className="story"
                key={post.slug}
                href={postPath(post.slug)}
              >
                <time dateTime={post.date}>
                  {formatPublicationDate(post.date)}
                </time>
                <h2>{post.title}</h2>
                {i === 0 && <p>{post.description}</p>}
              </Link>
            ))}
          </section>
          <aside>
            <div className="rubric">Commonplace book</div>
            {quote && (
              <blockquote>
                “{quote.quote}”<cite>— {quote.attribution}</cite>
              </blockquote>
            )}
            <Link href="/quotes">Browse the collection →</Link>
            <div className="rubric">From my README</div>
            <p>
              “Storytelling is Everything. The story is woven into everything we
              create.”
            </p>
            <Link href="/README">How I work →</Link>
          </aside>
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
