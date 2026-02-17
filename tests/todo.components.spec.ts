import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import ElementPlus from 'element-plus'
import TodoInputBar from '../src/components/TodoInputBar.vue'
import TodoItemRow from '../src/components/TodoItemRow.vue'
import type { Todo } from '../src/types/todo'

const createTodo = (completed = false): Todo => ({
  id: 'todo-1',
  title: 'Learn Vue3',
  tag: '工作',
  completed,
  createdAt: Date.now(),
  updatedAt: Date.now(),
})

describe('todo components', () => {
  it('submits new todo by pressing Enter in input bar', async () => {
    const wrapper = mount(TodoInputBar, {
      global: {
        plugins: [ElementPlus],
      },
    })

    const input = wrapper.get('input')
    await input.setValue('Finish weekly report')
    await input.trigger('keyup.enter')

    const emitted = wrapper.emitted('submit')
    expect(emitted).toBeTruthy()
    expect(emitted?.[0]).toEqual(['Finish weekly report', '其他'])
  })

  it('enters inline edit mode and saves by Enter', async () => {
    const wrapper = mount(TodoItemRow, {
      global: {
        plugins: [ElementPlus],
      },
      props: {
        todo: createTodo(),
      },
    })

    const title = wrapper.get('p')
    await title.trigger('dblclick')

    const editInput = wrapper.get('input[type="text"]')
    await editInput.setValue('Learn Vue3 + Pinia')
    await editInput.trigger('keydown.enter')

    const emitted = wrapper.emitted('update')
    expect(emitted).toBeTruthy()
    expect(emitted?.[0]).toEqual(['todo-1', 'Learn Vue3 + Pinia'])
  })

  it('cancels inline edit by Esc', async () => {
    const wrapper = mount(TodoItemRow, {
      global: {
        plugins: [ElementPlus],
      },
      props: {
        todo: createTodo(),
      },
    })

    await wrapper.get('p').trigger('dblclick')
    const editInput = wrapper.get('input[type="text"]')
    await editInput.setValue('Will not be saved')
    await editInput.trigger('keydown.esc')

    expect(wrapper.emitted('update')).toBeFalsy()
  })

  it('applies completed style and emits toggle event', async () => {
    const wrapper = mount(TodoItemRow, {
      global: {
        plugins: [ElementPlus],
      },
      props: {
        todo: createTodo(true),
      },
    })

    const title = wrapper.get('p')
    expect(title.classes()).toContain('line-through')

    const checkbox = wrapper.get('input[type="checkbox"]')
    await checkbox.trigger('change')

    const emitted = wrapper.emitted('toggle')
    expect(emitted).toBeTruthy()
    expect(emitted?.[0]).toEqual(['todo-1'])
  })

  it('emits remove event when delete button is clicked', async () => {
    const wrapper = mount(TodoItemRow, {
      global: {
        plugins: [ElementPlus],
      },
      props: {
        todo: createTodo(),
      },
    })

    await wrapper.get('button').trigger('click')
    const emitted = wrapper.emitted('remove')
    expect(emitted).toBeTruthy()
    expect(emitted?.[0]).toEqual(['todo-1'])
  })
})
