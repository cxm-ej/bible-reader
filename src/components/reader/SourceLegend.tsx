'use client'

import type { Source } from '@/lib/types'
import { Switch } from '@/components/ui/switch'

interface Props {
  sources: Source[]
  hiddenSourceIds: Set<string>
  onToggle: (sourceId: string) => void
}

export function SourceLegend({ sources, hiddenSourceIds, onToggle }: Props) {
  return (
    <div className="sticky top-6 rounded-lg border bg-card p-4">
      <h3 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">
        Sources
      </h3>
      <ul className="flex flex-col gap-3">
        {sources.map(source => {
          const visible = !hiddenSourceIds.has(source.id)
          return (
            <li key={source.id} className="flex items-start gap-2">
              <Switch
                id={`legend-${source.id}`}
                checked={visible}
                onCheckedChange={() => onToggle(source.id)}
                className="mt-0.5 shrink-0"
              />
              <label
                htmlFor={`legend-${source.id}`}
                className="cursor-pointer select-none"
              >
                <span className="flex items-center gap-1.5 mb-0.5">
                  <span
                    className="inline-block size-2.5 rounded-full"
                    style={{ backgroundColor: source.color }}
                  />
                  <span className="font-semibold text-sm">{source.abbreviation}</span>
                </span>
                <span className="text-xs text-muted-foreground leading-snug block">
                  {source.full_name}
                </span>
              </label>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
