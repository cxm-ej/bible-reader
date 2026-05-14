'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

/** Assign a whole verse to a source. Replaces any existing whole-verse assignment. */
export async function assignWholeVerse(
  versionId: string,
  verseId: string,
  sourceId: string,
  notes?: string
) {
  const supabase = await createClient()

  // Remove any existing whole-verse assignment (char_start IS NULL, char_end IS NULL, segment_order = 0)
  await supabase
    .from('source_assignments')
    .delete()
    .eq('hypothesis_version_id', versionId)
    .eq('verse_id', verseId)
    .eq('segment_order', 0)
    .is('char_start', null)
    .is('char_end', null)

  const { error } = await supabase.from('source_assignments').insert({
    hypothesis_version_id: versionId,
    verse_id: verseId,
    source_id: sourceId,
    char_start: null,
    char_end: null,
    segment_order: 0,
    notes: notes ?? null,
  })
  if (error) throw new Error(error.message)
  revalidatePath('/', 'layout')
}

/** Remove the whole-verse assignment for a verse in a given version. */
export async function unassignWholeVerse(versionId: string, verseId: string) {
  const supabase = await createClient()
  await supabase
    .from('source_assignments')
    .delete()
    .eq('hypothesis_version_id', versionId)
    .eq('verse_id', verseId)
    .is('char_start', null)
    .is('char_end', null)
  revalidatePath('/', 'layout')
}

/** Update the notes on an existing assignment. */
export async function updateAssignmentNotes(assignmentId: string, notes: string) {
  const supabase = await createClient()
  const { error } = await supabase
    .from('source_assignments')
    .update({ notes: notes.trim() || null })
    .eq('id', assignmentId)
  if (error) throw new Error(error.message)
  revalidatePath('/', 'layout')
}
