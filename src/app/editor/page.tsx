import { redirect } from 'next/navigation'
import { getAllVersions } from '@/lib/queries'

export default async function EditorIndexPage() {
  const versions = await getAllVersions()
  if (versions.length > 0) redirect(`/editor/${versions[0].id}`)
  redirect('/')
}
