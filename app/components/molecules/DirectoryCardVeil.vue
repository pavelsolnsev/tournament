<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition-opacity duration-200 ease-out motion-reduce:transition-none"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition-opacity duration-200 ease-in motion-reduce:transition-none"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div v-if="visible" class="fixed inset-0 z-40 bg-slate-950/65 backdrop-blur-sm" aria-hidden="true">
        <div v-if="showLoader" class="flex h-full items-center justify-center">
          <span class="app-loader-ring h-9 w-9 rounded-full border-2 border-white/25 border-t-white" role="status" aria-label="Открываем карточку" />
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
const route = useRoute()
const { switching } = useDirectoryCardTransition()
const showLoader = ref(false)
let loaderTimer: ReturnType<typeof setTimeout> | undefined

const visible = computed(() =>
  (route.path === '/players' && routeQueryId(route.query.player) != null) ||
  (route.path === '/teams' && routeQueryId(route.query.team) != null),
)

watch(switching, on => {
  clearTimeout(loaderTimer)
  if (!on) {
    showLoader.value = false
    return
  }
  loaderTimer = setTimeout(() => {
    if (switching.value) showLoader.value = true
  }, 280)
})

onBeforeUnmount(() => clearTimeout(loaderTimer))
</script>
