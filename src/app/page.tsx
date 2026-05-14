import { redirect } from 'next/navigation'
import { getAllVersions } from '@/lib/queries'

export default async function RootPage() {
  const versions = await getAllVersions()
  if (versions.length > 0) redirect(`/reader/${versions[0].id}`)

  return (
    <div className="min-h-screen flex items-center justify-center text-center px-6">
      <div>
        <h1 className="text-2xl font-semibold mb-3">Bible Reader</h1>
        <p className="text-muted-foreground mb-6">
          No hypothesis versions found. Run the seed script to get started.
        </p>
        <pre className="text-sm bg-muted rounded p-4 text-left inline-block">
          {`# 1. Copy .env.local.example → .env.local and fill in your Supabase credentials\n# 2. Run the migration SQL in the Supabase SQL editor\n# 3. Run:\nnpm run seed`}
        </pre>
      </div>
    </div>
  )
}
