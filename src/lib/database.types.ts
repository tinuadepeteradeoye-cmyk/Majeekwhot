export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      player_profiles: {
        Row: {
          id: string
          username: string
          display_name: string
          account_status: 'active' | 'suspended' | 'closed'
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          username?: string
          display_name: string
          account_status?: 'active' | 'suspended' | 'closed'
          created_at?: string
          updated_at?: string
        }
        Update: {
          username?: string
          display_name?: string
          updated_at?: string
        }
        Relationships: []
      }
      platform_accounts: {
        Row: {
          user_id: string
          platform: 'web' | 'android' | 'ios'
          created_at: string
        }
        Insert: {
          user_id: string
          platform?: 'web' | 'android' | 'ios'
          created_at?: string
        }
        Update: never
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}
