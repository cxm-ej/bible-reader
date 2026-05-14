'use client'

import { useState, useTransition } from 'react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import type { VerseWithAssignments, Source } from '@/lib/types'
import { assignWholeVerse, unassignWholeVerse, updateAssignmentNotes } from '@/lib/actions/assignments'

interface Props {
  data: VerseWithAssignments
  sources: Source[]
  versionId: string
}

export function VerseAssigner({ data, sources, versionId }: Props) {
  const { verse, segments } = data
  const [open, setOpen] = useState(false)
  const [isPending, startTransition] = useTransition()

  // For whole-verse assignments, there's one segment with no char offsets
  const wholeVerseSegment = segments.find(
    s => s.assignment.char_start == null && s.assignment.char_end == null
  )
  const hasSubVerseSegments = segments.some(
    s => s.assignment.char_start != null || s.assignment.char_end != null
  )

  const [notes, setNotes] = useState(wholeVerseSegment?.assignment.notes ?? '')

  function handleAssign(sourceId: string) {
    startTransition(async () => {
      await assignWholeVerse(versionId, verse.id, sourceId, notes)
      setOpen(false)
    })
  }

  function handleUnassign() {
    startTransition(async () => {
      await unassignWholeVerse(versionId, verse.id)
      setOpen(false)
    })
  }

  function handleSaveNotes() {
    if (!wholeVerseSegment) return
    startTransition(async () => {
      await updateAssignmentNotes(wholeVerseSegment.assignment.id, notes)
      setOpen(false)
    })
  }

  return (
    <div className="flex gap-3 items-start py-1.5 group hover:bg-muted/40 rounded px-2 -mx-2 transition-colors">
      {/* Verse number */}
      <span className="text-xs text-muted-foreground font-mono w-6 pt-0.5 shrink-0 select-none">
        {verse.verse}
      </span>

      {/* Verse text with segment highlights */}
      <div className="flex-1 font-serif text-sm leading-relaxed">
        {hasSubVerseSegments ? (
          // Sub-verse segments: render each span with its color
          segments.map((seg, i) => {
            const text = seg.assignment.char_start != null || seg.assignment.char_end != null
              ? verse.content.slice(seg.assignment.char_start ?? 0, seg.assignment.char_end ?? undefined)
              : verse.content
            return (
              <mark
                key={i}
                style={{ backgroundColor: seg.source.color + '30', borderBottom: `2px solid ${seg.source.color}` }}
                className="rounded-sm px-0.5"
                title={`${seg.source.abbreviation}: ${seg.source.full_name}${seg.assignment.notes ? '\n' + seg.assignment.notes : ''}`}
              >
                {text}
              </mark>
            )
          })
        ) : (
          verse.content
        )}
      </div>

      {/* Assignment badge / popover trigger */}
      <div className="shrink-0 pt-0.5">
        {hasSubVerseSegments ? (
          <div className="flex gap-1 flex-wrap">
            {segments.map((seg, i) => (
              <Badge
                key={i}
                variant="outline"
                className="text-xs px-1.5 py-0"
                style={{ borderColor: seg.source.color, color: seg.source.color }}
              >
                {seg.source.abbreviation}
              </Badge>
            ))}
            <span className="text-xs text-muted-foreground italic">split</span>
          </div>
        ) : (
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger className="focus:outline-none bg-transparent border-0 p-0">
              {wholeVerseSegment ? (
                <Badge
                  variant="outline"
                  style={{
                    borderColor: wholeVerseSegment.source.color,
                    color: wholeVerseSegment.source.color,
                    backgroundColor: wholeVerseSegment.source.color + '15',
                  }}
                  className="text-xs px-2 cursor-pointer hover:opacity-80 transition-opacity"
                >
                  {wholeVerseSegment.source.abbreviation}
                </Badge>
              ) : (
                <Badge
                  variant="outline"
                  className="text-xs px-2 text-muted-foreground cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  assign
                </Badge>
              )}
            </PopoverTrigger>
            <PopoverContent className="w-72 p-3" align="end">
              <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wide">
                Assign source — verse {verse.verse}
              </p>

              <div className="grid grid-cols-2 gap-1.5 mb-3">
                {sources.map(source => (
                  <button
                    key={source.id}
                    disabled={isPending}
                    onClick={() => handleAssign(source.id)}
                    className="flex items-center gap-1.5 rounded border px-2 py-1.5 text-sm hover:bg-muted transition-colors text-left"
                    style={{
                      borderColor: wholeVerseSegment?.source.id === source.id ? source.color : undefined,
                      backgroundColor: wholeVerseSegment?.source.id === source.id ? source.color + '15' : undefined,
                    }}
                  >
                    <span
                      className="inline-block size-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: source.color }}
                    />
                    <span className="font-medium">{source.abbreviation}</span>
                    <span className="text-muted-foreground text-xs truncate">{source.full_name}</span>
                  </button>
                ))}
              </div>

              <div className="mb-2">
                <Label htmlFor={`notes-${verse.id}`} className="text-xs mb-1 block">Notes</Label>
                <Textarea
                  id={`notes-${verse.id}`}
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  placeholder="Scholarly notes, rationale…"
                  className="text-xs h-16 resize-none"
                />
              </div>

              <div className="flex gap-2">
                {wholeVerseSegment && (
                  <>
                    <Button size="sm" variant="outline" className="text-xs h-7" onClick={handleSaveNotes} disabled={isPending}>
                      Save notes
                    </Button>
                    <Button size="sm" variant="ghost" className="text-xs h-7 text-destructive hover:text-destructive" onClick={handleUnassign} disabled={isPending}>
                      Unassign
                    </Button>
                  </>
                )}
              </div>
            </PopoverContent>
          </Popover>
        )}
      </div>
    </div>
  )
}
