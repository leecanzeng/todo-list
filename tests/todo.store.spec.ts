import { beforeEach, describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { nextTick } from 'vue'
import { TODO_STORAGE_KEY } from '../src/composables/useTodoStorage'
import { useTodoStore } from '../src/stores/todo'

describe('todo store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
  })

  it('adds todo and persists to localStorage', async () => {
    const store = useTodoStore()
    const result = store.addTodo('Learn Vue3 composition API', '学习')
    await nextTick()

    expect(result.ok).toBe(true)
    expect(store.todos).toHaveLength(1)
    expect(store.todos[0].tag).toBe('学习')

    const rawValue = localStorage.getItem(TODO_STORAGE_KEY)
    expect(rawValue).toBeTruthy()
    expect(rawValue).toContain('Learn Vue3 composition API')
  })

  it('rejects empty todo title', () => {
    const store = useTodoStore()
    const result = store.addTodo('   ', '工作')

    expect(result.ok).toBe(false)
    expect(store.todos).toHaveLength(0)
  })

  it('toggles completed state', () => {
    const store = useTodoStore()
    store.addTodo('Write tests', '工作')
    const id = store.todos[0].id

    store.toggleTodo(id)
    expect(store.todos[0].completed).toBe(true)
  })

  it('updates todo title and updatedAt', () => {
    const store = useTodoStore()
    store.addTodo('Old text', '工作')
    const todo = store.todos[0]
    const oldUpdatedAt = todo.updatedAt

    const result = store.updateTodo(todo.id, 'New text')

    expect(result.ok).toBe(true)
    expect(store.todos[0].title).toBe('New text')
    expect(store.todos[0].updatedAt).toBeGreaterThanOrEqual(oldUpdatedAt)
  })

  it('loads todos from localStorage', () => {
    const now = Date.now()
    localStorage.setItem(
      TODO_STORAGE_KEY,
      JSON.stringify([
        {
          id: '1',
          title: 'Loaded from localStorage',
          tag: '生活',
          completed: false,
          createdAt: now,
          updatedAt: now,
        },
      ]),
    )

    const store = useTodoStore()
    store.loadTodos()

    expect(store.todos).toHaveLength(1)
    expect(store.todos[0].title).toBe('Loaded from localStorage')
    expect(store.todos[0].tag).toBe('生活')
  })

  it('removes todo by id', () => {
    const store = useTodoStore()
    store.addTodo('To delete', '其他')
    const id = store.todos[0].id

    const result = store.removeTodo(id)
    expect(result.ok).toBe(true)
    expect(store.todos).toHaveLength(0)
  })

  it('updates todo tag', () => {
    const store = useTodoStore()
    store.addTodo('Change tag', '工作')
    const id = store.todos[0].id

    const result = store.updateTodoTag(id, '学习')
    expect(result.ok).toBe(true)
    expect(store.todos[0].tag).toBe('学习')
  })
})
