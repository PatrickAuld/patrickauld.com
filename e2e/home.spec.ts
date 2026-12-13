import { test, expect } from '@playwright/test'

test.describe('Home page', () => {
  test('has expected title and heading', async ({ page }) => {
    await page.goto('/')
    await expect(page).toHaveTitle('Patrick J Auld')
    await expect(
      page.getByRole('heading', { name: 'Patrick J Auld' }),
    ).toBeVisible()
  })

  test('shows profile image', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByAltText('Headshot of Patrick J Auld')).toBeVisible()
  })

  test('links to README, quotes, and social profiles', async ({ page }) => {
    await page.goto('/')
    await expect(
      page.getByRole('link', { name: 'Personal README of the site author' }),
    ).toHaveAttribute('href', '/README')
    await expect(
      page.getByRole('link', { name: "Patrick Auld's quotes" }),
    ).toHaveAttribute('href', '/quotes')
    await expect(page.getByRole('link', { name: 'email' })).toHaveAttribute(
      'href',
      'mailto:patrick+homepage@patrickauld.com',
    )
    await expect(
      page.getByRole('link', { name: 'Patrick Auld on X/Twitter' }),
    ).toHaveAttribute('href', 'https://x.com/patrickauld')
    await expect(
      page.getByRole('link', { name: 'Patrick Auld on LinkedIn' }),
    ).toHaveAttribute('href', 'https://www.linkedin.com/in/patrickauld')
  })

  test('navigates to the quotes page', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('link', { name: "Patrick Auld's quotes" }).click()
    await expect(page).toHaveURL(/\/quotes$/)
  })
})

test('links recent writing directly from home in publication order', async ({
  page,
}) => {
  await page.goto('/')
  const entries = page.locator('main a:has(time)')
  const dates = await entries
    .locator('time')
    .evaluateAll((times) => times.map((t) => t.getAttribute('datetime')))
  expect(dates.length).toBeGreaterThan(1)
  expect(dates).toEqual([...dates].sort().reverse())
  const title = await entries.first().locator('h2').innerText()
  await entries.first().click()
  await expect(page.locator('main h1').first()).toHaveText(title, {
    ignoreCase: true,
  })
})

test('passing a title disperses it, reversing restores it and reduced motion keeps it still', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  const letter = page.locator('h1 .word span').first()
  await page.evaluate(() => window.scrollTo(0, innerHeight * 0.18))
  await expect(letter).not.toHaveCSS('transform', 'none')
  await page.evaluate(() => window.scrollTo(0, 0))
  await expect(letter).toHaveCSS('transform', 'none')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.evaluate(() => window.scrollTo(0, innerHeight * 0.18))
  await expect(letter).toHaveCSS('transform', 'none')
})
