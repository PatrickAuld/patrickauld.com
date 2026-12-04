import Head from 'next/head'
import { SITE_URL } from '../lib/site-url'

type Props = {
  title: string
  path: string
  description?: string
  image?: string
  article?: Record<string, unknown>
}

export default function PageSeo({ title, path, description, image, article }: Props) {
  const canonical = new URL(path, SITE_URL).href
  const pageTitle = `${title} | Patrick Auld`

  return (
    <Head>
      <title>{pageTitle}</title>
      <link rel="canonical" href={canonical} />
      {description && <meta name="description" content={description} />}
      <meta property="og:type" content={article ? 'article' : 'website'} />
      <meta property="og:url" content={canonical} />
      <meta property="og:title" content={pageTitle} />
      {description && <meta property="og:description" content={description} />}
      {image && <meta property="og:image" content={image} />}
      <meta name="twitter:card" content={image ? 'summary_large_image' : 'summary'} />
      {article && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(article).replace(/</g, '\\u003c') }}
        />
      )}
    </Head>
  )
}
