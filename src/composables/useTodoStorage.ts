import type { Todo } from '../types/todo'

export const TODO_STORAGE_KEY = 'minimal-todo-app/todos/v1'

export function useTodoStorage() {
  // Vue3 迁移点：把可复用逻辑抽到 composable（useXxx）。
  // Vue2 对比：通常会放在 mixin / util，类型约束和依赖边界更分散。
  const loadTodos = (): Todo[] => {
    try {
      const rawValue = localStorage.getItem(TODO_STORAGE_KEY)
      if (!rawValue) {
        return []
      }
      const parsed = JSON.parse(rawValue) as Todo[]
      return Array.isArray(parsed) ? parsed : []
    } catch (error) {
      console.warn('读取本地待办失败，已回退为空列表。', error)
      return []
    }
  }

  const saveTodos = (todos: Todo[]) => {
    try {
      localStorage.setItem(TODO_STORAGE_KEY, JSON.stringify(todos))
    } catch (error) {
      console.warn('写入本地待办失败。', error)
    }
  }

  return {
    loadTodos,
    saveTodos,
  }
}
