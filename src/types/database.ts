export type Json = string | number | boolean | null | { [key: string]: Json } | Json[]

export interface Database {
  public: {
    Tables: {
      countries: {
        Row: {
          id: string
          name_no: string
          name_sv: string
          name_da: string
          name_en: string
          flag_emoji: string
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['countries']['Row'], 'created_at'>
        Update: Partial<Database['public']['Tables']['countries']['Insert']>
      }
      categories: {
        Row: {
          id: string
          slug: string
          name_no: string
          name_sv: string
          name_da: string
          name_en: string
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['categories']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['categories']['Insert']>
      }
      sources: {
        Row: {
          id: string
          name: string
          url: string
          rss_url: string
          country_id: string
          category_id: string | null
          language: string
          is_active: boolean
          last_fetched_at: string | null
          fetch_error: string | null
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['sources']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['sources']['Insert']>
      }
      articles: {
        Row: {
          id: string
          source_id: string
          country_id: string
          category_id: string | null
          title: string
          slug: string | null
          description: string | null
          content: string | null
          image_url: string | null
          author: string | null
          source_url: string
          published_at: string
          fetched_at: string
          is_visible: boolean
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['articles']['Row'], 'id' | 'fetched_at' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['articles']['Insert']>
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
  }
}

export type Article = Database['public']['Tables']['articles']['Row']
export type Source = Database['public']['Tables']['sources']['Row']
export type Country = Database['public']['Tables']['countries']['Row']
export type Category = Database['public']['Tables']['categories']['Row']

export type ArticleWithRelations = Article & {
  sources: Pick<Source, 'name' | 'url'>
  countries: Pick<Country, 'name_no' | 'name_sv' | 'name_da' | 'name_en' | 'flag_emoji'>
}
