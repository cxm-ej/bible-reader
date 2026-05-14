'use client'

import { useRouter } from 'next/navigation'
import type { HypothesisVersion } from '@/lib/types'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'

interface Props {
  currentVersionId: string
  versions: HypothesisVersion[]
  basePath: '/reader' | '/editor'
}

export function VersionSwitcher({ currentVersionId, versions, basePath }: Props) {
  const router = useRouter()
  return (
    <Select
      value={currentVersionId}
      onValueChange={id => router.push(`${basePath}/${id}`)}
    >
      <SelectTrigger className="h-8 text-sm w-64">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {versions.map(v => (
          <SelectItem key={v.id} value={v.id}>
            {v.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
