import { scrollPageToTop } from '~/utils/pageTransition'

export function useTournamentViewerPreview() {
  const route = useRoute()
  const showViewerPreview = useState('tournament-viewer-preview', () => false)

  function setHomeMode(preview: boolean, event?: MouseEvent) {
    if (event && (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)) return
    showViewerPreview.value = preview
    if (route.path === '/') scrollPageToTop()
  }

  return { showViewerPreview, setHomeMode }
}
