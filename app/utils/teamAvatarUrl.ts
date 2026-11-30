import { uploadedPlayerPhotoPattern } from './playerPhotoUrl'

export function isTeamAvatarName(value: unknown): value is string {
  return typeof value === 'string' && value.length <= 255 && value.trim() === value &&
    !value.includes('..') && /^[\p{L}\p{M}\p{N}_ .()-]+\.(webp|jpe?g|png|gif|avif)$/iu.test(value)
}

export function teamAvatarUrl(name: string | null | undefined) {
  if (!isTeamAvatarName(name)) return null
  const directory = uploadedPlayerPhotoPattern.test(name) ? '/team-photos/uploads/' : '/team-photos/'
  return directory + encodeURIComponent(name)
}
