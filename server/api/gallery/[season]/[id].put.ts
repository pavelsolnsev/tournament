import { rename, rm } from 'node:fs/promises'
import { dirname } from 'node:path'
import { galleryNominee, galleryPhotoPath, galleryPhotoUrl, prepareGalleryPhoto } from '../../../utils/seasonGallery'
import { readPlayerEditBody, storeAvatarPhoto } from '../../../utils/uploadedPlayerPhoto'

export default defineEventHandler(async event => {
  if (getCookie(event, 'admin_session') !== 'full') throw createError({ statusCode: 403 })
  const nominee = galleryNominee(event)
  const path = galleryPhotoPath(event, nominee)
  const body = await readPlayerEditBody(event) as { photo?: unknown } | null
  if (body?.photo === null) {
    await rm(path, { force: true })
    return { photo: null }
  }
  const photo = await prepareGalleryPhoto(body?.photo)
  const temporary = await storeAvatarPhoto(dirname(path), photo, nominee.key)
  try {
    await rename(temporary.path, path)
  } catch (error) {
    await rm(temporary.path, { force: true })
    throw error
  }
  return { photo: await galleryPhotoUrl(event, nominee) }
})
