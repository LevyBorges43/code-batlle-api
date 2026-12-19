export const SUPPORTED_LANGUAGES = ['typescript', 'java', 'python'] as const

export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number]
