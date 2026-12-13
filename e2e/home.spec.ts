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
  const entries = page.locator('#index a:has(time)')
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
test('turns sheets with buttons and arrow keys', async ({ page }) => {
  await page.goto('/')
  const cover = page.locator('.cover[href]')
  const first = await cover.getAttribute('href')
  await page.getByRole('button', { name: 'Next essay' }).click()
  await expect(cover).not.toHaveAttribute('href', first!)
  await page.keyboard.press('ArrowLeft')
  await expect(cover).toHaveAttribute('href', first!)
})

test('swiping changes the essay without opening it on mobile', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 840 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const cover = page.locator('.cover[href]')
  const first = await cover.getAttribute('href')
  await page.mouse.move(265, 450)
  await page.mouse.down()
  await page.mouse.move(150, 450, { steps: 8 })
  await page.mouse.up()
  await expect(cover).not.toHaveAttribute('href', first!)
  await expect(page).toHaveURL(/\/$/)
  await page.getByText('Quotes I like', { exact: true }).click()
  await expect(page).toHaveURL(/\/quotes$/)
})
