import { stat } from 'node:fs/promises'
import { resolve } from 'node:path'
import type { H3Event } from 'h3'
import { createError, getRouterParam } from 'h3'
import sharp from 'sharp'
import archive2025 from '../../public/ranking-seasons/2025.json'
import archive2026 from '../../public/ranking-seasons/2026.json'
import { findRankingArchiveSeason } from '../../app/utils/rankingSeasons'
import { seasonNominees, seasonNominees2025, type SeasonNominee } from '../../app/utils/seasonNominees'
import { uploadedPlayerPhotoDirectory } from './uploadedPlayerPhoto'

const galleries = {
  2025: seasonNominees2025(archive2025.players),
  2026: seasonNominees(archive2026.players, archive2026.teams),
}

export function galleryNominees(event: H3Event) {
  const season = findRankingArchiveSeason(getRouterParam(event, 'season'))
  if (!season) throw createError({ statusCode: 404 })
  return galleries[season]
}

export function galleryNominee(event: H3Event) {
  const key = getRouterParam(event, 'id')
  const nominee = galleryNominees(event).find(item => item.key === key)
  if (!nominee) throw createError({ statusCode: 404 })
  return nominee
}

export function galleryPhotoPath(event: H3Event, nominee: SeasonNominee) {
  return resolve(uploadedPlayerPhotoDirectory(event), `gallery-${nominee.season}`, `${nominee.key}.webp`)
}

export async function galleryPhotoUrl(event: H3Event, nominee: SeasonNominee) {
  try {
    const { mtimeMs } = await stat(galleryPhotoPath(event, nominee))
    return `/api/gallery/${nominee.season}/${nominee.key}?v=${mtimeMs}`
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null
    throw error
  }
}

export async function prepareGalleryPhoto(encoded: unknown) {
  if (typeof encoded !== 'string' || !encoded || !/^[A-Za-z0-9+/]+={0,2}$/.test(encoded)) {
    throw createError({ statusCode: 400 })
  }
  try {
    const image = sharp(Buffer.from(encoded, 'base64'), { limitInputPixels: 1600 ** 2 })
    const { format } = await image.metadata()
    if (!format || !['jpeg', 'png', 'webp'].includes(format)) throw new Error()
    return await image.rotate().resize(1600, 1600, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 88 }).toBuffer()
  } catch {
    throw createError({ statusCode: 400, data: { message: 'Не удалось обработать фотографию.' } })
  }
}
