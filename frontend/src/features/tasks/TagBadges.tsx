import { Badge } from '../../components/ui/Badge'
import type { Tag } from '../../types'

export function TagBadges({ tags }: { tags: Tag[] }) {
  return (
    <ul aria-label="Tags" className="flex flex-wrap gap-2">
      {tags.map((tag) => (
        <li key={tag.id} className="flex max-w-full">
          <Badge tone="outline">{tag.name}</Badge>
        </li>
      ))}
    </ul>
  )
}
