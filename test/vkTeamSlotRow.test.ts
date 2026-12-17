import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import VkTeamSlotRow from '~/components/molecules/VkTeamSlotRow.vue'

async function edit() {
  const rename = vi.fn().mockResolvedValue(undefined)
  const row = mount(VkTeamSlotRow, {
    props: { name: 'РФОИ', names: ['РФОИ', 'Солянка'], rename },
    slots: { default: '<button>Удалить</button>' },
  })
  await row.get('button').trigger('click')
  return { row, rename, input: row.get('input') }
}

describe('Переименование команды в списке ВК', () => {
  it('скрывает удаление при вводе, сохраняет название без лишних пробелов', async () => {
    const { row, rename, input } = await edit()
    expect(input.element.value).toBe('РФОИ')
    expect(row.text()).not.toContain('Удалить')
    await input.setValue(' ФК   Восток ')
    await row.get('form').trigger('submit')
    expect(rename).toHaveBeenCalledWith('РФОИ', 'ФК Восток')
  })

  it('не отправляет пустое имя и дубликат, позволяет отменить правку', async () => {
    const { row, rename, input } = await edit()
    for (const name of ['  ', ' соЛЯНка ']) {
      await input.setValue(name)
      await row.get('form').trigger('submit')
      expect(row.get('[role="alert"]').text()).toBeTruthy()
    }
    await input.trigger('keydown', { key: 'Escape' })
    expect(row.text()).toContain('РФОИ')
    expect(row.text()).toContain('Удалить')
    expect(rename).not.toHaveBeenCalled()
  })

  it('при ошибке сохраняет введённое название для повтора', async () => {
    const { row, rename, input } = await edit()
    rename.mockRejectedValueOnce(new Error('offline'))
    await input.setValue('Восток')
    await row.get('form').trigger('submit')
    await row.vm.$nextTick()
    expect(row.get('[role="alert"]').text()).toContain('Не удалось')
    expect(row.get('input').element.value).toBe('Восток')
  })
})
