import { notFound } from 'next/navigation'
import { getVersion, getVersesWithAssignments, getAllSources, getAllVersions } from '@/lib/queries'
import { EditorPassage } from '@/components/editor/EditorPassage'
import { VersionSidebar } from '@/components/editor/VersionSidebar'
import { SourceManager } from '@/components/editor/SourceManager'
import { VersionSwitcher } from '@/components/VersionSwitcher'

interface Props {
  params: Promise<{ versionId: string }>
}

const BOOK = 'Genesis'
const CHAPTER = 37

export default async function EditorPage({ params }: Props) {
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
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <span className="font-semibold text-sm">Bible Reader</span>
            <nav className="flex items-center gap-4 text-sm text-muted-foreground">
              <a href={`/reader/${versionId}`} className="hover:text-foreground transition-colors">
                Reader
              </a>
              <span className="text-foreground font-medium">Editor</span>
            </nav>
          </div>
          <div className="flex items-center gap-3">
            <SourceManager sources={sources} />
            <VersionSwitcher
              currentVersionId={versionId}
              versions={allVersions}
              basePath="/editor"
            />
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8 flex gap-8">
        <div className="flex-1 min-w-0">
          <div className="mb-4">
            <h1 className="text-lg font-semibold">{version.name}</h1>
            {version.description && (
              <p className="text-sm text-muted-foreground">{version.description}</p>
            )}
          </div>
          <EditorPassage
            verses={verses}
            sources={sources}
            versionId={versionId}
            book={BOOK}
            chapter={CHAPTER}
          />
        </div>

        <VersionSidebar
          versions={allVersions}
          currentVersionId={versionId}
        />
      </main>
    </div>
  )
}
