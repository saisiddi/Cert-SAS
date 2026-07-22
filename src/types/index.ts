export interface CertificateFieldConfig {
  fieldX: number
  fieldY: number
  fontFamily: string
  fontSize: number
  fontColor: string
  textAlign: 'left' | 'center' | 'right'
}

export interface CertificateWithClaims {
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
  claims?: { count: number }[]
}

export interface CertificateClaim {
  id: string
  certificate_id: string
  recipient_name: string
  claimed_at: string
}
