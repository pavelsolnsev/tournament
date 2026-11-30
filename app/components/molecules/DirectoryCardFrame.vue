<template>
  <div class="transition duration-200 ease-out motion-reduce:transition-none" :class="cardMotionClass">
    <slot />
  </div>
</template>

<script setup lang="ts">
const { switching } = useDirectoryCardTransition()
const revealed = ref(false)

onMounted(() => {
  requestAnimationFrame(() => {
    requestAnimationFrame(() => { revealed.value = true })
  })
})

const cardMotionClass = computed(() => revealed.value && !switching.value
  ? 'translate-y-0 scale-100 opacity-100'
  : 'translate-y-1 scale-[0.985] opacity-0')
</script>
