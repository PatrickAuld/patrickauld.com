const formatter = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'long',
  timeZone: 'UTC',
})

export function formatPublicationDate(date: string) {
  return formatter.format(new Date(date))
}
