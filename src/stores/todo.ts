import { defineStore } from 'pinia'
import { ref, watch } from 'vue'
import { useTodoStorage } from '../composables/useTodoStorage'
import type { Todo, TodoActionResult, TodoTag } from '../types/todo'

export const MAX_TODO_TITLE_LENGTH = 120
export const TODO_TAGS: TodoTag[] = ['工作', '学习', '生活', '其他']
export const DEFAULT_TODO_TAG: TodoTag = '其他'

export const useTodoStore = defineStore('todo', () => {
  // Vue3 迁移点：Pinia setup store 将状态与方法放在同一作用域。
  // Vue2 对比：Vuex 常分散在 state/mutations/actions/getters 中。
  const todos = ref<Todo[]>([])
  const storage = useTodoStorage()

  const validateTitle = (title: string): { valid: true; value: string } | { valid: false; message: string } => {
    const value = title.trim()
    if (!value) {
      return { valid: false, message: '待办内容不能为空。' }
    }
    if (value.length > MAX_TODO_TITLE_LENGTH) {
      return { valid: false, message: `待办内容不能超过 ${MAX_TODO_TITLE_LENGTH} 个字符。` }
    }
    return { valid: true, value }
  }

  const normalizeTag = (tag?: string): TodoTag => {
    if (tag && TODO_TAGS.includes(tag as TodoTag)) {
      return tag as TodoTag
    }
    return DEFAULT_TODO_TAG
  }

  const loadTodos = () => {
    // 兼容旧数据：如果本地历史数据没有 tag 字段，自动补默认标签。
    const rawTodos = storage.loadTodos()
    todos.value = rawTodos.map((todo) => ({
      ...todo,
      tag: normalizeTag(todo.tag),
    }))
  }

  const persistTodos = () => {
    storage.saveTodos(todos.value)
  }

  const addTodo = (title: string, tag: TodoTag): TodoActionResult => {
    const validated = validateTitle(title)
    if (!validated.valid) {
      return { ok: false, message: validated.message }
    }

    const now = Date.now()
    todos.value.push({
      id: `${now}-${Math.random().toString(36).slice(2, 8)}`,
      title: validated.value,
      tag: normalizeTag(tag),
      completed: false,
      createdAt: now,
      updatedAt: now,
    })

    return { ok: true }
  }

  const removeTodo = (id: string): TodoActionResult => {
    const originalLength = todos.value.length
    todos.value = todos.value.filter((todo) => todo.id !== id)
    if (todos.value.length === originalLength) {
      return { ok: false, message: '待办不存在。' }
    }
    return { ok: true }
  }

  const toggleTodo = (id: string) => {
    const target = todos.value.find((todo) => todo.id === id)
    if (!target) {
      return
    }
    target.completed = !target.completed
    target.updatedAt = Date.now()
  }

  const updateTodo = (id: string, title: string): TodoActionResult => {
    const target = todos.value.find((todo) => todo.id === id)
    if (!target) {
      return { ok: false, message: '待办不存在。' }
    }

    const validated = validateTitle(title)
    if (!validated.valid) {
      return { ok: false, message: validated.message }
    }

    target.title = validated.value
    target.updatedAt = Date.now()
    return { ok: true }
  }

  const updateTodoTag = (id: string, tag: TodoTag): TodoActionResult => {
    const target = todos.value.find((todo) => todo.id === id)
    if (!target) {
      return { ok: false, message: '待办不存在。' }
    }
    target.tag = normalizeTag(tag)
    target.updatedAt = Date.now()
    return { ok: true }
  }

  // Vue3 迁移点：watch 深度监听响应式数组并自动持久化。
  // Vue2 对比：常见在 watcher 或 mutation 中手动触发持久化。
  watch(todos, persistTodos, { deep: true })

  return {
    todos,
    loadTodos,
    persistTodos,
    addTodo,
    removeTodo,
    toggleTodo,
    updateTodo,
    updateTodoTag,
  }
})
