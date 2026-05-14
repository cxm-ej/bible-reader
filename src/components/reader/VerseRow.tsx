'use client'

import type { VerseWithAssignments } from '@/lib/types'

interface Props {
  data: VerseWithAssignments
  mode: 'highlight' | 'filter'
  activeSourceId: string | null  // only used in filter mode
  showVerseNumbers: boolean
  hiddenSourceIds: Set<string>
}

export function VerseRow({ data, mode, activeSourceId, showVerseNumbers, hiddenSourceIds }: Props) {
  const { verse, segments } = data

  // Build the rendered content
  const content = verse.content

  if (segments.length === 0) {
    // Unassigned verse
    if (mode === 'filter') return null
    return (
      <p className="mb-1 leading-relaxed text-muted-foreground">
        {showVerseNumbers && (
          <sup className="mr-1 text-xs font-semibold select-none">{verse.verse}</sup>
        )}
        {content}
      </p>
    )
  }

  // Filter mode: only show verses that have at least one segment matching activeSourceId
  if (mode === 'filter' && activeSourceId) {
    const hasMatch = segments.some(s => s.source.id === activeSourceId)
    if (!hasMatch) return null
  }

  return (
    <p className="mb-1 leading-relaxed">
      {showVerseNumbers && (
        <sup className="mr-1 text-xs font-semibold select-none text-muted-foreground">
          {verse.verse}
        </sup>
      )}
      {segments.map((seg, i) => {
        const text = seg.assignment.char_start != null || seg.assignment.char_end != null
          ? content.slice(seg.assignment.char_start ?? 0, seg.assignment.char_end ?? undefined)
          : content

        const isHidden = hiddenSourceIds.has(seg.source.id)
        const isFilteredOut = mode === 'filter' && activeSourceId && seg.source.id !== activeSourceId

        if (isHidden || isFilteredOut) {
          // In highlight mode, show as gray when hidden; in filter mode, omit
          if (mode === 'filter') return null
          return (
            <span key={i} className="text-muted-foreground/40">{text}</span>
          )
        }

        if (mode === 'highlight') {
          return (
            <mark
              key={i}
              style={{ backgroundColor: seg.source.color + '40', borderBottom: `2px solid ${seg.source.color}` }}
              className="rounded-sm px-0.5"
              title={seg.source.full_name}
            >
              {text}
            </mark>
          )
        }

        // filter mode, matching segment
        return <span key={i}>{text}</span>
      })}
    </p>
  )
}
