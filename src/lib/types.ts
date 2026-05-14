// Supabase Database type — replace with generated output from:
// supabase gen types typescript --project-id <your-id> > src/lib/types.ts

export type Json = string | number | boolean | null | { [key: string]: Json } | Json[]

export interface Database {
  public: {
    Tables: {
      bible_verses: {
        Row: {
          id: string
          book: string
          chapter: number
          verse: number
          translation: string
          content: string
        }
        Insert: {
          id?: string
          book: string
          chapter: number
          verse: number
          translation: string
          content: string
        }
        Update: {
          id?: string
          book?: string
          chapter?: number
          verse?: number
          translation?: string
          content?: string
        }
        Relationships: []
      }
      sources: {
        Row: {
          id: string
          abbreviation: string
          full_name: string
          color: string
          description: string | null
          created_at: string
        }
        Insert: {
          id?: string
          abbreviation: string
          full_name: string
          color: string
          description?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          abbreviation?: string
          full_name?: string
          color?: string
          description?: string | null
          created_at?: string
        }
        Relationships: []
      }
      hypothesis_versions: {
        Row: {
          id: string
          name: string
          description: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      source_assignments: {
        Row: {
          id: string
          hypothesis_version_id: string
          verse_id: string
          source_id: string
          char_start: number | null
          char_end: number | null
          segment_order: number
          notes: string | null
          created_at: string
        }
        Insert: {
          id?: string
          hypothesis_version_id: string
          verse_id: string
          source_id: string
          char_start?: number | null
          char_end?: number | null
          segment_order?: number
          notes?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          hypothesis_version_id?: string
          verse_id?: string
          source_id?: string
          char_start?: number | null
          char_end?: number | null
          segment_order?: number
          notes?: string | null
          created_at?: string
        }
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}

// ─── Domain types ────────────────────────────────────────────────────────────

export type BibleVerse = Database['public']['Tables']['bible_verses']['Row']
export type Source = Database['public']['Tables']['sources']['Row']
export type HypothesisVersion = Database['public']['Tables']['hypothesis_versions']['Row']
export type SourceAssignment = Database['public']['Tables']['source_assignments']['Row']

/** A verse with all its source segment assignments, ready for rendering. */
export interface VerseWithAssignments {
  verse: BibleVerse
  segments: SegmentWithSource[]
}

/** A source assignment joined with its source data. */
export interface SegmentWithSource {
  assignment: SourceAssignment
  source: Source
}

/** Reader display mode */
export type ReaderMode = 'highlight' | 'filter'
