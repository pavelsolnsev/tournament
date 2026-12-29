<template>
  <span aria-hidden="true" class="relative inline-flex aspect-[5/3] shrink-0 items-center justify-center">
    <svg viewBox="0 0 60 36" class="absolute inset-0 size-full" fill="currentColor">
      <g v-for="side in [1, -1]" :key="side" :transform="side === -1 ? 'translate(60 0) scale(-1 1)' : undefined">
        <path d="M29 34C8 32 2 17 10 5" fill="none" stroke="currentColor" stroke-width="0.9" />
        <path d="M8 9Q8 3 15 1 13 6 8 9ZM6.5 15Q2 12 4 5q4 5 2.5 10Zm0 2Q7 11 13 9q-1 5-6.5 8ZM8 23Q2 21 1 14q6 4 7 9Zm1 1q-2-5 3-10 1 6-3 10Zm4.5 4Q6 29 3 23q6 1 10.5 5Zm1 .5Q9 25 14 19q2 5 .5 9.5Zm6 4Q15 36 9 31q7-2 11.5 1.5Zm1-1Q16 30 17 24q4 2 4.5 7.5Z" />
      </g>
    </svg>
    <slot />
  </span>
</template>
