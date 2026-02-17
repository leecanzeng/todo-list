export interface Todo {
  id: string
  title: string
  tag: TodoTag
  completed: boolean
  createdAt: number
  updatedAt: number
}

export type TodoTag = '工作' | '学习' | '生活' | '其他'

export interface TodoActionResult {
  ok: boolean
  message?: string
}
