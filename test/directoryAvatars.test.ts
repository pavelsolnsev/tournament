import { mount } from '@vue/test-utils'
import { computed, onMounted, ref, useTemplateRef, watch } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import PlayerAvatar from '~/components/atoms/PlayerAvatar.vue'
import TeamMarkerOrLogo from '~/components/atoms/TeamMarkerOrLogo.vue'

describe('Аватары игроков и эмблемы команд', () => {
  beforeEach(() => {
    vi.stubGlobal('computed', computed)
    vi.stubGlobal('ref', ref)
    vi.stubGlobal('watch', watch)
    vi.stubGlobal('onMounted', onMounted)
    vi.stubGlobal('useTemplateRef', useTemplateRef)
  })

  afterEach(() => vi.unstubAllGlobals())

  it.each(['xs', 'sm', 'md', 'roster', 'lg'] as const)('показывает инициалы в размере %s при отсутствии фотографии', async (size) => {
    const avatar = mount(PlayerAvatar, { props: { size, fallbackName: 'Максим Юдин', photo: 'default.webp' } })
    expect(avatar.text()).toBe('МЮ')
    expect(avatar.find('img').exists()).toBe(false)
    await avatar.setProps({ photo: 'default.jpg' })
    expect(avatar.text()).toBe('МЮ')
    await avatar.setProps({ photo: 'broken.webp' })
    await avatar.get('img').trigger('error')
    expect(avatar.text()).toBe('МЮ')
    await avatar.setProps({ photo: 'new.webp' })
    expect(avatar.get('img').attributes('src')).toBe('/player-photos/new.webp')
    await avatar.setProps({ photo: null, fallbackName: 'Иван' })
    expect(avatar.text()).toBe('И')
    avatar.unmount()
  })

  it('сохраняет размер и цвет щита при ошибке загрузки эмблемы и сбрасывает цвет без маркера', async () => {
    const logo = ref({ src: '/team-photos/team.webp' as string | null, fallback: null })
    vi.stubGlobal('useTeamAvatar', () => logo)
    const team = mount(TeamMarkerOrLogo, {
      props: { teamName: 'Север', size: 'lg', marker: '🔵' },
    })
    const box = team.classes()
    expect(team.get('img').classes()).toContain('size-full')
    await team.get('img').trigger('error')
    expect(team.classes()).toEqual(box)
    const shield = team.get('[aria-hidden="true"]')
    expect(shield.classes()).toContain('size-full')
    expect(shield.attributes('style')).toContain('rgb(59, 130, 246)')
    expect(shield.find('.bg-current').exists()).toBe(true)
    logo.value.src = '/team-photos/other.webp'
    await team.setProps({ teamName: 'Юг' })
    expect(team.get('img').attributes('alt')).toBe('Юг')
    logo.value.src = null
    await team.setProps({ marker: '' })
    expect(team.find('img').exists()).toBe(false)
    expect(team.classes()).toEqual(box)
    expect(team.get('[aria-hidden="true"]').attributes('style')).toBeFalsy()
    team.unmount()
  })
})
