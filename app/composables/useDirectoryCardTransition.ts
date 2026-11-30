export function useDirectoryCardTransition() {
  const switching = useState('directory-card-switch', () => false)

  async function go(to: { path: string, query: Record<string, string> }) {
    if (switching.value) return
    switching.value = true
    const wait = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 180
    try {
      const ready = preloadRouteComponents(to.path)
      await new Promise(resolve => setTimeout(resolve, wait))
      await ready
      await navigateTo(to)
      await nextTick()
    } finally {
      switching.value = false
    }
  }

  function openDirectoryCard(event: MouseEvent, to: { path: string, query: Record<string, string> }) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return
    event.preventDefault()
    event.stopImmediatePropagation()
    void go(to)
  }

  return { switching, go, openDirectoryCard }
}
