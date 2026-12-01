export function useModalViewport() {
  let viewport: VisualViewport | null = null

  function updateViewport() {
    if (!viewport) return
    const root = document.documentElement
    root.style.setProperty('--app-visual-viewport-top', `${viewport.offsetTop}px`)
    root.style.setProperty('--app-visual-viewport-height', `${viewport.height}px`)
  }

  onMounted(() => {
    viewport = window.visualViewport
    viewport?.addEventListener('resize', updateViewport)
    viewport?.addEventListener('scroll', updateViewport)
    updateViewport()
  })

  onBeforeUnmount(() => {
    viewport?.removeEventListener('resize', updateViewport)
    viewport?.removeEventListener('scroll', updateViewport)
    document.documentElement.style.removeProperty('--app-visual-viewport-top')
    document.documentElement.style.removeProperty('--app-visual-viewport-height')
  })
}
