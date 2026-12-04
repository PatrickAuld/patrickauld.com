import { ReactNode } from 'react'
import Container from './container'
import Layout from './layout'
import PostHeader from './post-header'
import markdownStyles from './markdown-styles.module.css'

export default function ArticleLayout({
  title,
  children,
  as: Content = 'article',
}: { title: string; children: ReactNode; as?: 'article' | 'div' }) {
  return (
    <Layout>
      <Container>
        <Content className="mx-auto w-full max-w-2xl min-w-0">
          <PostHeader title={title} />
          <div className={markdownStyles.markdown}>{children}</div>
        </Content>
      </Container>
    </Layout>
  )
}
