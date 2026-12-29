import { galleryNominees, galleryPhotoUrl } from '../../../utils/seasonGallery'

export default defineEventHandler(event => {
  setResponseHeader(event, 'Cache-Control', 'no-store')
  return Promise.all(galleryNominees(event).map(async nominee => ({
    ...nominee,
    photo: await galleryPhotoUrl(event, nominee),
  })))
})
