export interface User {
  id: string
  name: string
  email: string
  password: string
  banner?: string | null
  avatar?: string | null
  bio?: string | null
  location?: string | null
  favorite_language?: string | null
  github?: string | null
  created_at: Date
}
