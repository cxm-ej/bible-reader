import { createClient } from '@/lib/supabase/server'
import type { VerseWithAssignments, HypothesisVersion, Source, SourceAssignment } from '@/lib/types'

export async function getAllVersions(): Promise<HypothesisVersion[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('hypothesis_versions')
    .select('*')
    .order('created_at', { ascending: true })
  if (error) throw error
  return data ?? []
}

export async function getVersion(id: string): Promise<HypothesisVersion | null> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('hypothesis_versions')
    .select('*')
    .eq('id', id)
    .single()
  if (error) return null
  return data
}

export async function getAllSources(): Promise<Source[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('sources')
    .select('*')
    .order('created_at', { ascending: true })
  if (error) throw error
  return data ?? []
}

/** Fetch all verses for a passage with their source assignments for a given version. */
export async function getVersesWithAssignments(
  book: string,
  chapter: number,
  versionId: string
): Promise<VerseWithAssignments[]> {
  const supabase = await createClient()

  const { data: verses, error: verseError } = await supabase
    .from('bible_verses')
    .select('*')
    .eq('book', book)
    .eq('chapter', chapter)
    .order('verse', { ascending: true })
  if (verseError) throw verseError

  // The joined query returns SourceAssignment rows with an embedded `sources` object.
  // Cast explicitly because hand-written Database types don't carry Relationships metadata.
  type AssignmentWithSource = SourceAssignment & { sources: Source }

  const { data: assignmentsRaw, error: assignError } = await supabase
    .from('source_assignments')
    .select('*, sources(*)')
    .eq('hypothesis_version_id', versionId)
    .in('verse_id', verses?.map(v => v.id) ?? [])
    .order('segment_order', { ascending: true })
  if (assignError) throw assignError

  const assignments = (assignmentsRaw ?? []) as unknown as AssignmentWithSource[]

  return (verses ?? []).map(verse => {
    const verseAssignments = assignments
      .filter(a => a.verse_id === verse.id)
      .map(a => ({
        assignment: {
          id: a.id,
          hypothesis_version_id: a.hypothesis_version_id,
          verse_id: a.verse_id,
          source_id: a.source_id,
          char_start: a.char_start,
          char_end: a.char_end,
          segment_order: a.segment_order,
          notes: a.notes,
          created_at: a.created_at,
        } satisfies SourceAssignment,
        source: a.sources,
      }))
    return { verse, segments: verseAssignments }
  })
}
