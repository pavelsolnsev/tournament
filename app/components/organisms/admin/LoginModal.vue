<template>
  <!-- Затемнённый фон. Нажатие на фон закрывает форму. -->
  <div
    class="app-modal-viewport app-modal-layout z-50 bg-black/70 backdrop-blur-sm"
    role="dialog"
    aria-modal="true"
    aria-labelledby="admin-login-title"
    @click.self="$emit('close')"
    @keydown.esc="$emit('close')"
  >
    <div class="flex max-h-full w-full max-w-sm flex-col overflow-hidden rounded-2xl border border-slate-300 bg-slate-50 shadow-2xl dark:border-slate-700/60 dark:bg-slate-800">

      <div class="flex shrink-0 items-center justify-between gap-2 px-4 pt-4 sm:px-6 sm:pt-6">
        <h2 id="admin-login-title" class="text-lg font-bold leading-tight text-slate-800 dark:text-slate-100">Вход для администратора</h2>
        <!-- Кнопка закрытия: 44×44px тач-зона -->
        <button
          ref="closeButton"
          type="button"
          class="-mr-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-slate-700 dark:hover:text-slate-200 active:bg-slate-200 dark:active:bg-slate-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50"
          aria-label="Закрыть"
          @click="$emit('close')"
        >
          <svg class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
          </svg>
        </button>
      </div>

      <div class="min-h-0 space-y-4 overflow-y-auto overscroll-contain p-4 sm:p-6 sm:pt-4">
        <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          Введите пароль администратора. При первом входе он станет мастер-паролем.
        </p>

        <form class="flex flex-col gap-4" @submit.prevent="handleSubmit">
          <div class="flex flex-col gap-2">
            <label for="admin-password" class="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
              Пароль
            </label>
            <!-- font-size: 16px — предотвращает автозум на iOS Safari при фокусе -->
            <input
              id="admin-password"
              v-model="password"
              type="password"
              placeholder="Введите пароль..."
              autocomplete="current-password"
              :disabled="isLoading"
              class="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700/80 px-4 py-3 text-base text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 transition-colors focus:border-emerald-500/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 disabled:opacity-50"
            />
          </div>

          <p v-if="errorMessage" role="alert" class="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-400">
            {{ errorMessage }}
          </p>

          <!-- Кнопка входа: высота 48px — удобно тапать -->
          <AtomsPrimaryButton
            native-type="submit"
            size="block"
            :disabled="isLoading || !password"
          >
            {{ isLoading ? 'Проверяем...' : 'Войти' }}
          </AtomsPrimaryButton>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useAdminAuth } from '~/composables/useAdminAuth'

const emit = defineEmits<{ close: [], authenticated: [] }>()

const { login } = useAdminAuth()
const closeButton = useTemplateRef<HTMLButtonElement>('closeButton')

const password = ref('')
const isLoading = ref(false)
const errorMessage = ref('')

onMounted(() => closeButton.value?.focus({ preventScroll: true }))

async function handleSubmit() {
  if (!password.value || isLoading.value) return

  isLoading.value = true
  errorMessage.value = ''

  const result = await login(password.value)

  isLoading.value = false

  if (result.ok) {
    emit('authenticated')
    emit('close')
  } else {
    errorMessage.value = result.error ?? 'Ошибка входа'
    password.value = ''
  }
}
</script>
