import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { parseTags } from '@/lib/utils'

interface TagInputProps {
  value: string
  onChange: (v: string) => void
}

export function TagInput({ value, onChange }: TagInputProps) {
  const tags = parseTags(value)

  return (
    <div className="space-y-2">
      <Input
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder="design, react, tools"
      />
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {tags.map(tag => (
            <Badge key={tag} variant="secondary">
              {tag}
            </Badge>
          ))}
        </div>
      )}
    </div>
  )
}
