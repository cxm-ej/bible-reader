'use client'

import { useState, useTransition } from 'react'
import type { Source } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter,
} from '@/components/ui/dialog'
import { createSource, updateSource, deleteSource } from '@/lib/actions/sources'

// A small palette of distinct, readable colors for new sources
const COLOR_PALETTE = [
  '#f59e0b', // amber — J
  '#38bdf8', // sky — E
  '#a78bfa', // violet — P
  '#f87171', // red — R
  '#34d399', // emerald
  '#fb923c', // orange
  '#e879f9', // fuchsia
  '#60a5fa', // blue
  '#a3e635', // lime
  '#94a3b8', // slate
]

interface Props {
  sources: Source[]
}

export function SourceManager({ sources }: Props) {
  const [open, setOpen] = useState(false)
  const [isPending, startTransition] = useTransition()

  const [abbr, setAbbr] = useState('')
  const [fullName, setFullName] = useState('')
  const [color, setColor] = useState(COLOR_PALETTE[4])
  const [desc, setDesc] = useState('')

  const [editId, setEditId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')
  const [editColor, setEditColor] = useState('')
  const [editDesc, setEditDesc] = useState('')

  function handleCreate() {
    if (!abbr.trim() || !fullName.trim()) return
    startTransition(async () => {
      await createSource(abbr, fullName, color, desc)
      setAbbr('')
      setFullName('')
      setDesc('')
      setColor(COLOR_PALETTE[4])
    })
  }

  function startEdit(s: Source) {
    setEditId(s.id)
    setEditName(s.full_name)
    setEditColor(s.color)
    setEditDesc(s.description ?? '')
  }

  function handleUpdate() {
    if (!editId) return
    startTransition(async () => {
      await updateSource(editId, editName, editColor, editDesc)
      setEditId(null)
    })
  }

  function handleDelete(id: string, abbr: string) {
    if (!confirm(`Delete source "${abbr}"? All assignments using this source will also be deleted.`)) return
    startTransition(async () => {
      await deleteSource(id)
    })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="outline" size="sm" className="text-xs h-8" />}>
        Manage sources
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Source Manager</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-4 py-2 max-h-[60vh] overflow-y-auto pr-1">
          {/* Existing sources */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2">
              Existing Sources
            </p>
            <ul className="flex flex-col gap-2">
              {sources.map(source => (
                <li key={source.id} className="rounded border bg-muted/30 p-2">
                  {editId === source.id ? (
                    <div className="flex flex-col gap-2">
                      <div className="flex gap-2">
                        <div className="flex-1">
                          <Label className="text-xs">Full name</Label>
                          <Input value={editName} onChange={e => setEditName(e.target.value)} className="h-7 text-xs mt-0.5" />
                        </div>
                        <div>
                          <Label className="text-xs">Color</Label>
                          <div className="flex gap-1 mt-0.5 flex-wrap w-32">
                            {COLOR_PALETTE.map(c => (
                              <button
                                key={c}
                                onClick={() => setEditColor(c)}
                                className="size-5 rounded-full border-2 transition-transform hover:scale-110"
                                style={{ backgroundColor: c, borderColor: editColor === c ? 'black' : 'transparent' }}
                              />
                            ))}
                          </div>
                        </div>
                      </div>
                      <div>
                        <Label className="text-xs">Description</Label>
                        <Textarea value={editDesc} onChange={e => setEditDesc(e.target.value)} className="h-12 text-xs mt-0.5 resize-none" />
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" className="h-7 text-xs" onClick={handleUpdate} disabled={isPending}>Save</Button>
                        <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => setEditId(null)}>Cancel</Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <span className="size-3 rounded-full shrink-0" style={{ backgroundColor: source.color }} />
                      <span className="font-semibold text-sm">{source.abbreviation}</span>
                      <span className="text-sm text-muted-foreground flex-1 truncate">{source.full_name}</span>
                      <button onClick={() => startEdit(source)} className="text-xs text-muted-foreground hover:text-foreground transition-colors">edit</button>
                      <button onClick={() => handleDelete(source.id, source.abbreviation)} className="text-xs text-muted-foreground hover:text-destructive transition-colors ml-1">×</button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Create new source */}
          <div className="border-t pt-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2">
              Add New Source
            </p>
            <div className="flex flex-col gap-2">
              <div className="flex gap-2">
                <div className="w-20">
                  <Label className="text-xs">Abbreviation</Label>
                  <Input value={abbr} onChange={e => setAbbr(e.target.value.toUpperCase())} maxLength={6} placeholder="Dtr1" className="h-7 text-xs mt-0.5" />
                </div>
                <div className="flex-1">
                  <Label className="text-xs">Full name</Label>
                  <Input value={fullName} onChange={e => setFullName(e.target.value)} placeholder="Deuteronomistic Historian 1" className="h-7 text-xs mt-0.5" />
                </div>
              </div>
              <div>
                <Label className="text-xs">Color</Label>
                <div className="flex gap-1 mt-1 flex-wrap">
                  {COLOR_PALETTE.map(c => (
                    <button
                      key={c}
                      onClick={() => setColor(c)}
                      className="size-5 rounded-full border-2 transition-transform hover:scale-110"
                      style={{ backgroundColor: c, borderColor: color === c ? 'black' : 'transparent' }}
                    />
                  ))}
                </div>
              </div>
              <div>
                <Label className="text-xs">Description (optional)</Label>
                <Textarea value={desc} onChange={e => setDesc(e.target.value)} placeholder="Key characteristics of this source…" className="h-12 text-xs mt-0.5 resize-none" />
              </div>
              <Button size="sm" className="h-7 text-xs w-fit" onClick={handleCreate} disabled={isPending || !abbr.trim() || !fullName.trim()}>
                Add source
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
