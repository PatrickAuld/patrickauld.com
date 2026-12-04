export const SITE_URL = 'https://patrickauld.com'
export const PUBLICATIONS_PATH = '/publications'

export function postPath(slug: string) {
  return `/${encodeURIComponent(slug)}`
}
