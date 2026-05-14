'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

export async function createSource(
  abbreviation: string,
  fullName: string,
  color: string,
  description?: string
) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('sources')
    .insert({ abbreviation: abbreviation.trim(), full_name: fullName.trim(), color, description: description?.trim() || null })
    .select()
    .single()
  if (error) throw new Error(error.message)
  revalidatePath('/', 'layout')
  return data
}

export async function updateSource(
  id: string,
  fullName: string,
  color: string,
  description?: string
) {
  const supabase = await createClient()
  const { error } = await supabase
    .from('sources')
    .update({ full_name: fullName.trim(), color, description: description?.trim() || null })
    .eq('id', id)
  if (error) throw new Error(error.message)
  revalidatePath('/', 'layout')
}

export async function deleteSource(id: string) {
  const supabase = await createClient()
  const { error } = await supabase.from('sources').delete().eq('id', id)
  if (error) throw new Error(error.message)
  revalidatePath('/', 'layout')
}
