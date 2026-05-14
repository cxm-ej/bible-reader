import { notFound } from 'next/navigation'
import { getVersion, getVersesWithAssignments, getAllSources, getAllVersions } from '@/lib/queries'
import { PassageView } from '@/components/reader/PassageView'
import { VersionSwitcher } from '@/components/VersionSwitcher'

interface Props {
  params: Promise<{ versionId: string }>
}

// Hardcoded to Genesis 37 for initial build
const BOOK = 'Genesis'
const CHAPTER = 37

export default async function ReaderPage({ params }: Props) {
  const { versionId } = await params
  const [version, verses, sources, allVersions] = await Promise.all([
    getVersion(versionId),
    getVersesWithAssignments(BOOK, CHAPTER, versionId),
    getAllSources(),
    getAllVersions(),
  ])

  if (!version) notFound()

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card px-6 py-3">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <span className="font-semibold text-sm">Bible Reader</span>
            <nav className="flex items-center gap-4 text-sm text-muted-foreground">
              <span className="text-foreground font-medium">Reader</span>
              <a href={`/editor/${versionId}`} className="hover:text-foreground transition-colors">
                Editor
              </a>
            </nav>
          </div>
          <VersionSwitcher
            currentVersionId={versionId}
            versions={allVersions}
            basePath="/reader"
          />
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8">
        <div className="mb-2">
          <h1 className="text-lg font-semibold">{version.name}</h1>
          {version.description && (
            <p className="text-sm text-muted-foreground">{version.description}</p>
          )}
        </div>
        <PassageView verses={verses} sources={sources} book={BOOK} chapter={CHAPTER} />
      </main>
    </div>
  )
}
