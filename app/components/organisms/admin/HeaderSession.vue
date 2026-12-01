<template>
  <div class="relative shrink-0">
    <button
      type="button"
      class="inline-flex h-11 min-w-11 items-center justify-center whitespace-nowrap rounded-xl border border-slate-300/70 bg-slate-100/60 px-2 text-sm font-semibold text-slate-700 transition-colors hover:border-brand-400 hover:text-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-200 dark:hover:border-brand-500 dark:hover:text-white sm:px-3"
      :aria-label="isAdmin ? 'Выйти' : 'Войти как администратор'"
      :disabled="isLoggingOut"
      @click="handleAction"
    >
      {{ isAdmin ? 'Выйти' : 'Войти' }}
    </button>

    <p
      v-if="logoutError"
      role="alert"
      class="absolute right-0 top-full z-30 mt-2 w-56 rounded-lg border border-red-300 bg-white p-3 text-sm text-red-800 shadow-lg dark:border-red-800 dark:bg-slate-900 dark:text-red-200"
    >
      Не удалось выйти. Попробуйте ещё раз.
    </p>

    <Teleport to="body">
      <OrganismsAdminLoginModal
        v-if="showLoginModal"
        @close="showLoginModal = false"
        @authenticated="openAdmin"
      />
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { useAdminAuth } from '~/composables/useAdminAuth'
import { useTournamentViewerPreview } from '~/composables/useTournamentViewerPreview'

const { isAdmin, logout, restoreSession } = useAdminAuth()
const { showViewerPreview } = useTournamentViewerPreview()
const showLoginModal = ref(false)
const isLoggingOut = ref(false)
const logoutError = ref(false)

function openAdmin() {
  showLoginModal.value = false
  showViewerPreview.value = false
  if (window.location.pathname !== '/') {
    window.location.assign('/')
  }
}

async function handleAction() {
  if (!isAdmin.value) {
    if (restoreSession()) {
      openAdmin()
    } else {
      showLoginModal.value = true
    }
    return
  }

  if (isLoggingOut.value) return
  isLoggingOut.value = true
  logoutError.value = false
  try {
    await logout()
  } catch {
    logoutError.value = true
  } finally {
    isLoggingOut.value = false
  }
}
</script>
