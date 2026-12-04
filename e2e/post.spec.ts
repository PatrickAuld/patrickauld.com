import { test, expect } from '@playwright/test'

test.describe('Blog post page', () => {
  test('lists full posts newest first and links their titles to article pages', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('link', { name: 'Posts', exact: true }).click()
    await expect(page).toHaveURL(/\/publications$/)

    const dates = await page.getByRole('article').locator('time').evaluateAll(
      (times) => times.map((time) => (time as HTMLTimeElement).dateTime),
    )
    expect(dates.length).toBeGreaterThan(1)
    expect(dates).toEqual([...dates].sort().reverse())

    const title = 'Tradeoffs of API Paradigms'
    const article = page.getByRole('article', { name: title, exact: true })
    await expect(article.getByRole('heading', { level: 3, name: 'TL;DR (Ha! You already read it)' })).toBeVisible()
    await expect(article.locator('figure')).toHaveCount(4)

    await article.getByRole('heading', { level: 2, name: title }).getByRole('link').click()
    await expect(page).toHaveURL(/\/tradeoffs-of-api-paradigms$/)
    await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible()
    await page.getByRole('link', { name: 'All posts' }).click()
    await expect(page).toHaveURL(/\/publications$/)
  })

  test('renders the README post', async ({ page }) => {
    await page.goto('/README')
    await expect(page).toHaveTitle('README | Patrick Auld')
    await expect(page.getByRole('heading', { name: 'README' })).toBeVisible()
  })

  test('publishes matching canonical and sitemap URLs for articles', async ({ page, request }) => {
    const site = 'https://patrickauld.com'
    const articleUrl = `${site}/tradeoffs-of-api-paradigms`
    await page.goto('/tradeoffs-of-api-paradigms')
    await expect(page).toHaveTitle('GraphQL vs. REST vs. RPC: API Design Tradeoffs | Patrick Auld')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Tradeoffs of API Paradigms')
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', articleUrl)
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /Compare GraphQL, REST, and RPC/)
    const article = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent() ?? '{}')
    expect(article).toMatchObject({
      '@type': 'BlogPosting',
      mainEntityOfPage: articleUrl,
      datePublished: '2021-05-28',
      author: { name: 'Patrick Auld' },
    })

    const sitemap = await request.get('/sitemap.xml')
    expect(sitemap.ok()).toBeTruthy()
    expect(sitemap.headers()['content-type']).toContain('application/xml')
    expect(await sitemap.text()).toContain(`<loc>${articleUrl}</loc>`)

    await page.goto('/publications')
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `${site}/publications`)
  })

  test('shows a 404 for an unknown post', async ({ page }) => {
    const response = await page.goto('/this-post-does-not-exist')
    expect(response?.status()).toBe(404)
  })
})
