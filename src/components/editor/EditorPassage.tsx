'use client'

import type { VerseWithAssignments, Source } from '@/lib/types'
import { VerseAssigner } from './VerseAssigner'

interface Props {
  verses: VerseWithAssignments[]
  sources: Source[]
  versionId: string
  book: string
  chapter: number
}

export function EditorPassage({ verses, sources, versionId, book, chapter }: Props) {
  return (
    <div>
      <h2 className="font-sans text-sm font-semibold tracking-widest uppercase text-muted-foreground mb-4">
        {book} {chapter}
      </h2>
      <div className="divide-y">
        {verses.map(v => (
          <VerseAssigner
            key={v.verse.id}
            data={v}
            sources={sources}
            versionId={versionId}
          />
        ))}
      </div>
      <p className="text-xs text-muted-foreground mt-4 italic">
        Click a source badge or the "assign" button on any verse to change its assignment.
        Verses with sub-verse splits (shown as multiple badges) cannot be re-assigned here — edit them directly in the database.
      </p>
    </div>
  )
}
