import type { GetServerSideProps } from 'next'
import { getPublications } from '../lib/api'
import { postPath, PUBLICATIONS_PATH, SITE_URL } from '../lib/site-url'

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  const paths = [PUBLICATIONS_PATH, ...getPublications(['slug']).map(({ slug }) => postPath(slug))]
  const entries = paths.map((path) => `  <url><loc>${SITE_URL}${path}</loc></url>`)
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries,
    '</urlset>',
  ].join('\n')

  res.setHeader('Content-Type', 'application/xml; charset=utf-8')
  res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400')
  res.end(`${xml}\n`)

  return { props: {} }
}

export default function Sitemap() {
  return null
}
