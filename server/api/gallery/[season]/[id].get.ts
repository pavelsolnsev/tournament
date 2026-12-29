import { readFile } from 'node:fs/promises'
import { galleryNominee, galleryPhotoPath } from '../../../utils/seasonGallery'

export default defineEventHandler(async event => {
  const path = galleryPhotoPath(event, galleryNominee(event))
  try {
    const photo = await readFile(path)
    setResponseHeader(event, 'Content-Type', 'image/webp')
    setResponseHeader(event, 'Cache-Control', 'no-cache')
    return photo
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') throw createError({ statusCode: 404 })
    throw error
  }
})
