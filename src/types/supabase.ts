export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export interface Database {
  public: {
    Tables: {
      certificates: {
        Row: {
          id: string
          owner_id: string
          title: string
          image_path: string
          image_width: number
          image_height: number
          field_x: number
          field_y: number
          font_family: string
          font_size: number
          font_color: string
          text_align: 'left' | 'center' | 'right'
          status: 'draft' | 'published'
          passcode_protected: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          owner_id: string
          title: string
          image_path: string
          image_width: number
          image_height: number
          field_x?: number
          field_y?: number
          font_family?: string
          font_size?: number
          font_color?: string
          text_align?: 'left' | 'center' | 'right'
          status?: 'draft' | 'published'
          passcode_protected?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          owner_id?: string
          title?: string
          image_path?: string
          image_width?: number
          image_height?: number
          field_x?: number
          field_y?: number
          font_family?: string
          font_size?: number
          font_color?: string
          text_align?: 'left' | 'center' | 'right'
          status?: 'draft' | 'published'
          passcode_protected?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      certificate_claims: {
        Row: {
          id: string
          certificate_id: string
          recipient_name: string
          claimed_at: string
        }
        Insert: {
          id?: string
          certificate_id: string
          recipient_name: string
          claimed_at?: string
        }
        Update: {
          id?: string
          certificate_id?: string
          recipient_name?: string
          claimed_at?: string
        }
      }
      certificate_passcodes: {
        Row: {
          certificate_id: string
          passcode_hash: string
          updated_at: string
        }
        Insert: {
          certificate_id: string
          passcode_hash: string
          updated_at?: string
        }
        Update: {
          certificate_id?: string
          passcode_hash?: string
          updated_at?: string
        }
      }
    }
    Views: Record<string, never>
    Functions: {
      verify_certificate_passcode: {
        Args: {
          p_certificate_id: string
          p_passcode: string
        }
        Returns: boolean
      }
      set_certificate_passcode: {
        Args: {
          p_certificate_id: string
          p_passcode: string
        }
        Returns: void
      }
    }
    Enums: {}
  }
}
