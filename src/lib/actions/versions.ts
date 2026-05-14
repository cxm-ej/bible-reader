'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

export async function createVersion(name: string, description: string) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('hypothesis_versions')
    .insert({ name: name.trim(), description: description.trim() || null })
    .select()
    .single()
  if (error) throw new Error(error.message)
  revalidatePath('/', 'layout')
  return data
}

export async function cloneVersion(sourceId: string, newName: string) {
  const supabase = await createClient()

  const { data: version, error: vErr } = await supabase
    .from('hypothesis_versions')
    .insert({ name: newName.trim(), description: `Cloned from another version` })
    .select()
    .single()
  if (vErr) throw new Error(vErr.message)

  const { data: assignments, error: aErr } = await supabase
    .from('source_assignments')
    .select('*')
    .eq('hypothesis_version_id', sourceId)
  if (aErr) throw new Error(aErr.message)

  if (assignments && assignments.length > 0) {
    const cloned = assignments.map(({ id: _id, created_at: _ca, hypothesis_version_id: _hv, ...rest }) => ({
      ...rest,
      hypothesis_version_id: version.id,
    }))
    const { error: insertErr } = await supabase.from('source_assignments').insert(cloned)
    if (insertErr) throw new Error(insertErr.message)
  }

  revalidatePath('/', 'layout')
  return version
}

export async function updateVersion(id: string, name: string, description: string) {
  const supabase = await createClient()
  const { error } = await supabase
    .from('hypothesis_versions')
    .update({ name: name.trim(), description: description.trim() || null })
    .eq('id', id)
  if (error) throw new Error(error.message)
  revalidatePath('/', 'layout')
}

export async function deleteVersion(id: string) {
  const supabase = await createClient()
  const { error } = await supabase.from('hypothesis_versions').delete().eq('id', id)
  if (error) throw new Error(error.message)
  revalidatePath('/', 'layout')
}
