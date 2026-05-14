'use client'

import { useState } from 'react'
import type { VerseWithAssignments, Source } from '@/lib/types'
import { VerseRow } from './VerseRow'
import { ModeControls } from './ModeControls'
import { SourceLegend } from './SourceLegend'

interface Props {
  verses: VerseWithAssignments[]
  sources: Source[]
  book: string
  chapter: number
}

export function PassageView({ verses, sources, book, chapter }: Props) {
  const [mode, setMode] = useState<'highlight' | 'filter'>('highlight')
  const [activeSourceId, setActiveSourceId] = useState<string | null>(null)
  const [showVerseNumbers, setShowVerseNumbers] = useState(true)
  const [hiddenSourceIds, setHiddenSourceIds] = useState<Set<string>>(new Set())

  function toggleSourceVisibility(sourceId: string) {
    setHiddenSourceIds(prev => {
      const next = new Set(prev)
      if (next.has(sourceId)) next.delete(sourceId)
      else next.add(sourceId)
      return next
    })
  }

  return (
    <div className="flex flex-col gap-6">
      <ModeControls
        mode={mode}
        onModeChange={setMode}
        sources={sources}
        activeSourceId={activeSourceId}
        onActiveSourceChange={setActiveSourceId}
        showVerseNumbers={showVerseNumbers}
        onToggleVerseNumbers={() => setShowVerseNumbers(v => !v)}
      />

      <div className="flex gap-8">
        <article className="flex-1 font-serif text-[1.05rem] leading-[1.9]">
          <h2 className="font-sans text-sm font-semibold tracking-widest uppercase text-muted-foreground mb-4">
            {book} {chapter}
          </h2>
          {verses.map(v => (
            <VerseRow
              key={v.verse.id}
              data={v}
              mode={mode}
              activeSourceId={activeSourceId}
              showVerseNumbers={showVerseNumbers}
              hiddenSourceIds={hiddenSourceIds}
            />
          ))}
        </article>

        <aside className="w-48 shrink-0">
          <SourceLegend
            sources={sources}
            hiddenSourceIds={hiddenSourceIds}
            onToggle={toggleSourceVisibility}
          />
        </aside>
      </div>
    </div>
  )
}
