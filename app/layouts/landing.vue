<template>
  <OrganismsSitePublicSectionFrame>
    <slot />
  </OrganismsSitePublicSectionFrame>
</template>

<script setup lang="ts">
import { tournamentStateKey, useTournamentState } from '~/composables/useTournamentState'

provide(tournamentStateKey, useTournamentState())
</script>
