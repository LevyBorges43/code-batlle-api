export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
] as const

export const AVATAR_MAX_SIZE_BYTES = 5 * 1024 * 1024 // 5MB
export const BANNER_MAX_SIZE_BYTES = 10 * 1024 * 1024 // 10MB

export const AVATAR_STORAGE_FOLDER = 'users/avatars'
export const BANNER_STORAGE_FOLDER = 'users/banners'
