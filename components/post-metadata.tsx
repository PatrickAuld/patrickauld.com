import { formatPublicationDate } from '../lib/publication-date'
import type PostType from '../types/post'

export default function PostMetadata({ post }: { post: Pick<PostType, 'subtitle' | 'author' | 'date'> }) {
  const { subtitle, author, date } = post

  return (
    <>
      {subtitle && <p className="text-xl">{subtitle}</p>}
      {(author || date) && (
        <p className="text-sm">
          {author?.name}
          {author && date && ' · '}
          {date && <time dateTime={date}>{formatPublicationDate(date)}</time>}
        </p>
      )}
    </>
  )
}
