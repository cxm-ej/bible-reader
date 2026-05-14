'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import type { HypothesisVersion } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter,
} from '@/components/ui/dialog'
import { createVersion, cloneVersion, deleteVersion, updateVersion } from '@/lib/actions/versions'

interface Props {
  versions: HypothesisVersion[]
  currentVersionId: string
  basePath?: string
}

export function VersionSidebar({ versions, currentVersionId, basePath = '/editor' }: Props) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  const [newName, setNewName] = useState('')
  const [newDesc, setNewDesc] = useState('')
  const [createOpen, setCreateOpen] = useState(false)

  const [cloneOpen, setCloneOpen] = useState(false)
  const [cloneName, setCloneName] = useState('')

  function handleCreate() {
    if (!newName.trim()) return
    startTransition(async () => {
      const v = await createVersion(newName, newDesc)
      setCreateOpen(false)
      setNewName('')
      setNewDesc('')
      router.push(`${basePath}/${v.id}`)
    })
  }

  function handleClone() {
    if (!cloneName.trim()) return
    startTransition(async () => {
      const v = await cloneVersion(currentVersionId, cloneName)
      setCloneOpen(false)
      setCloneName('')
      router.push(`${basePath}/${v.id}`)
    })
  }

  function handleDelete(id: string) {
    if (!confirm('Delete this version and all its assignments? This cannot be undone.')) return
    startTransition(async () => {
      await deleteVersion(id)
      const remaining = versions.filter(v => v.id !== id)
      if (id === currentVersionId && remaining.length > 0) {
        router.push(`${basePath}/${remaining[0].id}`)
      } else if (remaining.length === 0) {
        router.push('/')
      }
    })
  }

  return (
    <aside className="w-64 shrink-0">
      <div className="sticky top-6 rounded-lg border bg-card p-4 flex flex-col gap-4">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2">
            Hypothesis Versions
          </h3>
          <ul className="flex flex-col gap-1">
            {versions.map(v => (
              <li key={v.id}>
                <div
                  className={`group flex items-center justify-between rounded px-2 py-1.5 text-sm cursor-pointer transition-colors ${
                    v.id === currentVersionId ? 'bg-primary/10 text-primary font-medium' : 'hover:bg-muted'
                  }`}
                  onClick={() => router.push(`${basePath}/${v.id}`)}
                >
                  <span className="truncate">{v.name}</span>
                  {v.id !== currentVersionId && (
                    <button
                      onClick={e => { e.stopPropagation(); handleDelete(v.id) }}
                      className="text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity text-xs ml-1 shrink-0"
                      title="Delete version"
                    >
                      ×
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-2">
          {/* Create new */}
          <Dialog open={createOpen} onOpenChange={setCreateOpen}>
            <DialogTrigger render={<Button variant="outline" size="sm" className="w-full text-xs h-8" />}>
              New version
            </DialogTrigger>
            <DialogContent className="max-w-sm">
              <DialogHeader>
                <DialogTitle>Create hypothesis version</DialogTitle>
              </DialogHeader>
              <div className="flex flex-col gap-3 py-2">
                <div>
                  <Label htmlFor="new-name">Name</Label>
                  <Input id="new-name" value={newName} onChange={e => setNewName(e.target.value)} placeholder="e.g. Supplementary Hypothesis" className="mt-1" />
                </div>
                <div>
                  <Label htmlFor="new-desc">Description (optional)</Label>
                  <Textarea id="new-desc" value={newDesc} onChange={e => setNewDesc(e.target.value)} placeholder="Notes about this hypothesis…" className="mt-1 h-20 resize-none" />
                </div>
              </div>
              <DialogFooter>
                <Button onClick={handleCreate} disabled={isPending || !newName.trim()} size="sm">
                  Create
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Clone current */}
          <Dialog open={cloneOpen} onOpenChange={setCloneOpen}>
            <DialogTrigger render={<Button variant="outline" size="sm" className="w-full text-xs h-8" />}>
              Clone current
            </DialogTrigger>
            <DialogContent className="max-w-sm">
              <DialogHeader>
                <DialogTitle>Clone version</DialogTitle>
              </DialogHeader>
              <div className="py-2">
                <Label htmlFor="clone-name">New name</Label>
                <Input id="clone-name" value={cloneName} onChange={e => setCloneName(e.target.value)} placeholder="e.g. My alternative reading" className="mt-1" />
              </div>
              <DialogFooter>
                <Button onClick={handleClone} disabled={isPending || !cloneName.trim()} size="sm">
                  Clone
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </aside>
  )
}
