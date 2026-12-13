import { ReactNode } from 'react'
import Container from './container'
import Layout from './layout'
import PostHeader from './post-header'
import markdownStyles from './markdown-styles.module.css'

export default function ArticleLayout({
  title,
  children,
  as: Content = 'article',
}: {
  title: string
  children: ReactNode
  as?: 'article' | 'div'
}) {
  return (
    <Layout>
      <Container>
        <nav className="byline" aria-label="Site">
          <a href="/">← Patrick J Auld</a>
          <a href="/publications">Posts</a>
          <a href="/README">README</a>
          <a href="/quotes">Quotes</a>
        </nav>
        <Content className="mx-auto w-full max-w-2xl min-w-0">
          <PostHeader title={title} />
          <div className={markdownStyles.markdown}>{children}</div>
        </Content>
      </Container>
    </Layout>
  )
}
