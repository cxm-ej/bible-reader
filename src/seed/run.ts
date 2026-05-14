import { config } from 'dotenv'
config({ path: '.env.local' })
import { createClient } from '@supabase/supabase-js'
import { GENESIS_37_NRSV } from './genesis37-nrsv'
import type { Database } from '../lib/types'

const supabase = createClient<Database>(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

// ─── Source definitions ───────────────────────────────────────────────────────

const SOURCES = [
  { abbreviation: 'J',  full_name: 'Yahwist',  color: '#f59e0b', description: 'The Yahwist source, characterized by use of YHWH, Judah as hero, Ishmaelites as traders.' },
  { abbreviation: 'E',  full_name: 'Elohist',  color: '#38bdf8', description: 'The Elohist source, characterized by use of Elohim, Reuben as hero, Midianites as traders.' },
  { abbreviation: 'P',  full_name: 'Priestly', color: '#a78bfa', description: 'The Priestly source, characterized by genealogical formulae (toledot), systematized theology.' },
  { abbreviation: 'R',  full_name: 'Redactor', color: '#f87171', description: 'Editorial additions or seams joining the sources together.' },
]

// ─── Verse assignment helper types ───────────────────────────────────────────

type Seg = { source: string; char_start?: number; char_end?: number; notes?: string }
type VerseAssignment = { verse: number; segments: Seg[] }

// Genesis 37 source assignments
// Following Joel Baden (2009) and the broad critical consensus.
// Verse 2: P = "This is the story of the family of Jacob." (41 chars); E = rest
// Verse 25: E = "Then they sat down to eat;" (26 chars); J = rest
// Verse 28: E = "When some Midianite traders passed by, they drew Joseph up, lifting him out of the pit," (87 chars); J = rest
const GENESIS_37_ASSIGNMENTS: VerseAssignment[] = [
  // P: the toledot frame and setting notice
  { verse: 1,  segments: [{ source: 'P' }] },
  { verse: 2,  segments: [
    { source: 'P', char_end: 41,  notes: 'Toledot formula: "This is the story of the family of Jacob."' },
    { source: 'E', char_start: 41, notes: 'Introduction of Joseph at 17; bad report of brothers' },
  ]},

  // J: the robe, the dreams, the journey, Judah, Ishmaelites
  { verse: 3,  segments: [{ source: 'J', notes: "Special robe; Israel's partiality" }] },
  { verse: 4,  segments: [{ source: 'J' }] },
  { verse: 5,  segments: [{ source: 'J' }] },
  { verse: 6,  segments: [{ source: 'J' }] },
  { verse: 7,  segments: [{ source: 'J', notes: "Sheaves dream — foreshadows Joseph's rule over brothers" }] },
  { verse: 8,  segments: [{ source: 'J' }] },
  { verse: 9,  segments: [{ source: 'J', notes: "Sun/moon/stars dream — foreshadows Joseph's rule over family" }] },
  { verse: 10, segments: [{ source: 'J' }] },
  { verse: 11, segments: [{ source: 'J', notes: 'Father pondered; brothers jealous' }] },
  { verse: 12, segments: [{ source: 'J' }] },
  { verse: 13, segments: [{ source: 'J' }] },
  { verse: 14, segments: [{ source: 'J' }] },
  { verse: 15, segments: [{ source: 'J' }] },
  { verse: 16, segments: [{ source: 'J' }] },
  { verse: 17, segments: [{ source: 'J', notes: 'Joseph goes to Dothan to find brothers' }] },
  { verse: 18, segments: [{ source: 'J' }] },
  { verse: 19, segments: [{ source: 'J', notes: '"Here comes this dreamer" — J\'s brothers conspire' }] },
  { verse: 20, segments: [{ source: 'J' }] },

  // E: Reuben intervenes, the pit, Midianites
  { verse: 21, segments: [{ source: 'E', notes: 'Reuben (not Judah) tries to save Joseph' }] },
  { verse: 22, segments: [{ source: 'E' }] },
  { verse: 23, segments: [{ source: 'E', notes: 'They strip the robe (E also knows the robe from its J context via redaction)' }] },
  { verse: 24, segments: [{ source: 'E', notes: 'Pit is empty, no water — detail suits E narrative (Midianites will find him)' }] },

  // Verse 25: split — E eating, J seeing the caravan
  { verse: 25, segments: [
    { source: 'E', char_end: 26,  notes: '"Then they sat down to eat" — the brothers eat while Joseph is in the pit (E)' },
    { source: 'J', char_start: 26, notes: 'Ishmaelite caravan approaches — sets up J\'s sale story' },
  ]},

  // J: Judah's proposal
  { verse: 26, segments: [{ source: 'J', notes: 'Judah proposes selling rather than killing' }] },
  { verse: 27, segments: [{ source: 'J' }] },

  // Verse 28: classic crux — E (Midianites draw him out) then J (sold to Ishmaelites)
  { verse: 28, segments: [
    { source: 'E', char_end: 87,  notes: 'Midianites draw Joseph from the pit — in E, the brothers do not sell him; the Midianites simply take him' },
    { source: 'J', char_start: 87, notes: 'Sold to Ishmaelites for 20 silver — in J, the brothers (led by Judah) sell Joseph' },
  ]},

  // E: Reuben returns
  { verse: 29, segments: [{ source: 'E', notes: 'Reuben returns to find pit empty — he was absent when Midianites took Joseph' }] },
  { verse: 30, segments: [{ source: 'E' }] },

  // J: the bloody robe, Jacob's grief
  { verse: 31, segments: [{ source: 'J' }] },
  { verse: 32, segments: [{ source: 'J' }] },
  { verse: 33, segments: [{ source: 'J' }] },
  { verse: 34, segments: [{ source: 'J' }] },
  { verse: 35, segments: [{ source: 'J' }] },

  // E: Midianites deliver Joseph to Potiphar
  { verse: 36, segments: [{ source: 'E', notes: 'Midianites (not Ishmaelites) sold Joseph to Potiphar — closes the E thread' }] },
]

// ─── Main seed function ───────────────────────────────────────────────────────

async function seed() {
  console.log('Seeding Bible Reader database...\n')

  // 1. Insert sources
  console.log('Inserting sources...')
  const { data: insertedSources, error: sourceError } = await supabase
    .from('sources')
    .upsert(SOURCES, { onConflict: 'abbreviation' })
    .select()
  if (sourceError) throw new Error(`Sources error: ${sourceError.message}`)
  const sourceMap = new Map(insertedSources!.map(s => [s.abbreviation, s.id]))
  console.log(`  ✓ ${insertedSources!.length} sources`)

  // 2. Insert Genesis 37 verses
  console.log('Inserting Genesis 37 (NRSV)...')
  const verseRows = GENESIS_37_NRSV.map(v => ({
    book: 'Genesis',
    chapter: v.chapter,
    verse: v.verse,
    translation: 'NRSV',
    content: v.content,
  }))
  const { data: insertedVerses, error: verseError } = await supabase
    .from('bible_verses')
    .upsert(verseRows, { onConflict: 'book,chapter,verse,translation' })
    .select()
  if (verseError) throw new Error(`Verses error: ${verseError.message}`)
  const verseMap = new Map(insertedVerses!.map(v => [v.verse, v.id]))
  console.log(`  ✓ ${insertedVerses!.length} verses`)

  // 3. Insert hypothesis version
  console.log('Inserting hypothesis version...')
  const { data: versions, error: versionError } = await supabase
    .from('hypothesis_versions')
    .upsert(
      [{ name: 'Standard Documentary Hypothesis', description: 'J/E/P/R source division for Genesis 37 following Joel Baden (2009) and the broad critical consensus.' }],
      { onConflict: 'id' }
    )
    .select()
  if (versionError) throw new Error(`Version error: ${versionError.message}`)
  const versionId = versions![0].id
  console.log(`  ✓ Version ID: ${versionId}`)

  // 4. Insert source assignments
  console.log('Inserting source assignments...')
  const assignmentRows = GENESIS_37_ASSIGNMENTS.flatMap(({ verse, segments }) => {
    const verseId = verseMap.get(verse)
    if (!verseId) throw new Error(`No verse ID for Genesis 37:${verse}`)
    return segments.map((seg, idx) => {
      const sourceId = sourceMap.get(seg.source)
      if (!sourceId) throw new Error(`No source ID for ${seg.source}`)
      return {
        hypothesis_version_id: versionId,
        verse_id: verseId,
        source_id: sourceId,
        char_start: seg.char_start ?? null,
        char_end: seg.char_end ?? null,
        segment_order: idx,
        notes: seg.notes ?? null,
      }
    })
  })

  const { error: assignError } = await supabase
    .from('source_assignments')
    .upsert(assignmentRows, { onConflict: 'hypothesis_version_id,verse_id,segment_order' })
  if (assignError) throw new Error(`Assignments error: ${assignError.message}`)
  console.log(`  ✓ ${assignmentRows.length} assignments`)

  console.log('\n✅ Seed complete!')
  console.log(`\nOpen your app and navigate to /reader/${versionId}`)
}

seed().catch(err => {
  console.error('\n❌ Seed failed:', err.message)
  process.exit(1)
})
