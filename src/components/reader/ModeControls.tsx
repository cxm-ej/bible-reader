'use client'

import type { Source } from '@/lib/types'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface Props {
  mode: 'highlight' | 'filter'
  onModeChange: (mode: 'highlight' | 'filter') => void
  sources: Source[]
  activeSourceId: string | null
  onActiveSourceChange: (id: string | null) => void
  showVerseNumbers: boolean
  onToggleVerseNumbers: () => void
}

export function ModeControls({
  mode,
  onModeChange,
  sources,
  activeSourceId,
  onActiveSourceChange,
  showVerseNumbers,
  onToggleVerseNumbers,
}: Props) {
  return (
    <div className="flex flex-wrap items-center gap-6 rounded-lg border bg-muted/30 px-4 py-3">
      {/* Mode toggle */}
      <div className="flex items-center gap-2">
        <Label htmlFor="mode-switch" className="text-sm">Highlight</Label>
        <Switch
          id="mode-switch"
          checked={mode === 'filter'}
          onCheckedChange={checked => {
            onModeChange(checked ? 'filter' : 'highlight')
            if (!checked) onActiveSourceChange(null)
          }}
        />
        <Label htmlFor="mode-switch" className="text-sm">Filter</Label>
      </div>

      {/* Source selector (filter mode only) */}
      {mode === 'filter' && (
        <div className="flex items-center gap-2">
          <Label className="text-sm shrink-0">Show source:</Label>
          <Select
            value={activeSourceId ?? ''}
            onValueChange={v => onActiveSourceChange(v || null)}
          >
            <SelectTrigger className="w-44 h-8 text-sm">
              <SelectValue placeholder="Select a source…" />
            </SelectTrigger>
            <SelectContent>
              {sources.map(s => (
                <SelectItem key={s.id} value={s.id}>
                  <span className="flex items-center gap-2">
                    <span
                      className="inline-block size-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: s.color }}
                    />
                    {s.abbreviation} — {s.full_name}
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {/* Verse numbers toggle */}
      <div className="flex items-center gap-2 ml-auto">
        <Switch
          id="vn-switch"
          checked={showVerseNumbers}
          onCheckedChange={onToggleVerseNumbers}
        />
        <Label htmlFor="vn-switch" className="text-sm">Verse numbers</Label>
      </div>
    </div>
  )
}
