import type { TransitionProps } from 'vue'

function pageHost() {
  const host = document.querySelector('[data-page-host]')
  return host instanceof HTMLElement ? host : null
}

function releasePageHost() {
  const host = pageHost()
  if (host) host.style.minHeight = ''
}

export function scrollPageToTop() {
  document.getElementById('scroll-root')?.scrollTo({ top: 0, behavior: 'instant' })
}

export const pageTransition: TransitionProps = {
  mode: 'out-in',
  css: true,
  enterActiveClass: 'transition duration-300 ease-out motion-reduce:transition-none',
  enterFromClass: 'opacity-0 translate-y-2',
  enterToClass: 'opacity-100 translate-y-0',
  leaveActiveClass: 'transition duration-200 ease-in motion-reduce:transition-none',
  leaveFromClass: 'opacity-100 translate-y-0',
  leaveToClass: 'opacity-0',
  onBeforeLeave() {
    const host = pageHost()
    if (host) host.style.minHeight = `${host.offsetHeight}px`
  },
  onBeforeEnter() {
    scrollPageToTop()
  },
  onAfterEnter() {
    releasePageHost()
  },
  onLeaveCancelled() {
    releasePageHost()
  },
  onEnterCancelled() {
    releasePageHost()
  },
}
