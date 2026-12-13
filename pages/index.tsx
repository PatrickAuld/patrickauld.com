import { useRef, useState, type PointerEvent } from 'react'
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

function Print({ number }: { number: number }) {
  return (
    <svg viewBox="0 0 400 165" aria-hidden="true" className="print">
      {Array.from({ length: 26 }, (_, i) => {
        const t = i / 25
        return (
          <ellipse
            key={i}
            cx={83 + 230 * t}
            cy={82 + 25 * Math.sin(t * Math.PI * 2 + number)}
            rx={36 + 28 * t}
            ry={54}
            transform={`rotate(${-25 + number * 17 + 65 * t} ${83 + 230 * t} 82)`}
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
          />
        )
      })}
      <path
        transform={`translate(${number % 2 ? 78 : 308} 66) rotate(${number * 17})`}
        fill="var(--burst)"
        d="M0 -64L10 -30L36 -52L28 -16L62 -21L34 2L62 22L26 18L34 56L9 32L-5 65L-14 30L-44 52L-31 17L-66 21L-34 -3L-60 -26L-25 -20L-33 -57L-9 -30Z"
      />
    </svg>
  )
}

const pad = (n: number) => String(n).padStart(2, '0')

export default function Home({ posts }: { posts: Entry[] }) {
  const [index, setIndex] = useState(0)
  const stage = useRef<HTMLDivElement>(null)
  const sheet = useRef<HTMLAnchorElement>(null)
  const start = useRef<number | null>(null)
  const swiped = useRef(false)
  const active = posts[index]

  function turn(direction: number) {
    if (posts.length < 2) return
    const card = sheet.current
    if (card && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const old = card.cloneNode(true) as HTMLElement
      old.removeAttribute('href')
      old.setAttribute('aria-hidden', 'true')
      old.style.pointerEvents = 'none'
      card.before(old)
      const flight = old.animate(
        [
          { transform: 'translateZ(45px) rotate(-3deg)' },
          {
            transform: `translate3d(${direction * 37}%,-18%,100px) rotateY(${direction * 29}deg) rotate(${direction * 13}deg)`,
            offset: 0.32,
          },
          {
            transform: `translate3d(${direction * 86}%,5%,0px) rotateY(${direction * 58}deg) rotate(${direction * 29}deg)`,
            offset: 0.64,
            opacity: 1,
          },
          { transform: 'translate3d(0,4%,-100px) rotate(8deg)', opacity: 0 },
        ],
        {
          duration: 640,
          easing: 'cubic-bezier(.32,.01,.19,1)',
          fill: 'forwards',
        },
      )
      flight.onfinish = () => old.remove()
      card.animate(
        [
          { transform: 'translate3d(-6%,6%,-35px) rotate(9deg)' },
          { transform: 'translate3d(2%,-3%,65px) rotate(-6deg)', offset: 0.68 },
          { transform: 'translateZ(45px) rotate(-3deg)' },
        ],
        { duration: 580, easing: 'ease-out' },
      )
    }
    setIndex((i) => (i + direction + posts.length) % posts.length)
  }

  function tilt(e: PointerEvent) {
    if (e.pointerType !== 'mouse' || !stage.current) return
    const b = e.currentTarget.getBoundingClientRect()
    const x = (e.clientX - b.left) / b.width - 0.5
    const y = (e.clientY - b.top) / b.height - 0.5
    stage.current.style.transform = `rotateX(${-12 * y}deg) rotateY(${17 * x}deg)`
  }
  return (
    <Layout>
      <Head>
        <title>Patrick J Auld</title>
        <meta
          name="description"
          content="Patrick J Auld’s essays on engineering and decision-making, personal README and favorite quotes."
        />
      </Head>
      <div className="home">
        <section
          className="desk"
          aria-label="Writing and collections"
          onPointerMove={tilt}
          onPointerLeave={() =>
            stage.current?.style.removeProperty('transform')
          }
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
              e.preventDefault()
              turn(e.key === 'ArrowRight' ? 1 : -1)
            }
          }}
        >
          <div className="scene">
            <div className="stage" ref={stage}>
              <h1>Patrick J Auld</h1>
              <Link
                className="portrait paper"
                href="/README"
                aria-label="Personal README of the site author"
              >
                <strong>README</strong>
                <Image
                  src="/profile.jpeg"
                  width={800}
                  height={800}
                  sizes="(max-width:700px) 50vw, 400px"
                  preload
                  alt="Headshot of Patrick J Auld"
                />
              </Link>
              <Link
                className="quotes paper"
                href="/quotes"
                aria-label="Patrick Auld's quotes"
              >
                <strong>Quotes I like</strong>
                <blockquote>
                  “Until proven wrong, assume you are the weak link in any
                  system.”
                </blockquote>
                <cite>Alton Brown</cite>
              </Link>
              {active && (
                <>
                  <div className="paper under" aria-hidden="true" />
                  <div className="paper under second" aria-hidden="true" />
                  <Link
                    href={postPath(active.slug)}
                    ref={sheet}
                    className="paper cover"
                    draggable={false}
                    onPointerDown={(e) => {
                      start.current = e.clientX
                      e.currentTarget.setPointerCapture(e.pointerId)
                      swiped.current = false
                    }}
                    onPointerCancel={() => {
                      start.current = null
                    }}
                    onPointerUp={(e) => {
                      if (start.current === null) return
                      const delta = start.current - e.clientX
                      start.current = null
                      if (Math.abs(delta) > 36) {
                        swiped.current = true
                        turn(Math.sign(delta))
                      }
                    }}
                    onClick={(e) => {
                      if (e.detail && swiped.current) e.preventDefault()
                    }}
                  >
                    <div className="edition">
                      <span>
                        {index === 0
                          ? 'Latest essay'
                          : 'Essay ' + pad(index + 1)}
                      </span>
                      <time dateTime={active.date}>
                        {formatPublicationDate(active.date)}
                      </time>
                    </div>
                    <Print number={index} />
                    <h2
                      aria-live="polite"
                      className={
                        active.title.length > 36
                          ? 'long'
                          : active.title.length > 24
                            ? 'medium'
                            : ''
                      }
                    >
                      {active.title}
                    </h2>
                    <div className="read">
                      Read essay <span aria-hidden="true">→</span>
                    </div>
                  </Link>
                </>
              )}
            </div>
          </div>
          <nav className="controls" aria-label="Browse essays">
            <a href="#index">Index ↓</a>
            {posts.length > 1 && (
              <div>
                <button aria-label="Previous essay" onClick={() => turn(-1)}>
                  ←
                </button>
                <span>
                  {pad(index + 1)} / {pad(posts.length)}
                </span>
                <button aria-label="Next essay" onClick={() => turn(1)}>
                  →
                </button>
              </div>
            )}
            <Link href="/publications" aria-label="Posts">
              All posts
            </Link>
          </nav>
        </section>
        <section id="index">
          <h2>Writing</h2>
          {posts.map((post) => (
            <Link key={post.slug} href={postPath(post.slug)}>
              <time dateTime={post.date}>
                {formatPublicationDate(post.date)}
              </time>
              <h2>{post.title}</h2>
            </Link>
          ))}
          <p>
            Principal engineer at <a href="https://roblox.com">Roblox</a>.
            Futurist at <a href="https://auldcellars.com">Auld Cellars</a>. I
            write <a href="https://patrickauld.substack.com">It Depends</a>.
          </p>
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
