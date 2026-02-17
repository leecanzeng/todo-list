<script setup lang="ts">
import TodoItemRow from './TodoItemRow.vue'
import type { Todo, TodoTag } from '../types/todo'

// Vue3 迁移点：defineProps/defineEmits 让“输入 + 输出”在同一文件顶部可读。
// Vue2 对比：props、methods、$emit 分散在 options 不同区块。
defineProps<{
  todos: Todo[]
}>()

const emit = defineEmits<{
  toggle: [id: string]
  update: [id: string, title: string]
  updateTag: [id: string, tag: TodoTag]
  remove: [id: string]
}>()
</script>

<template>
  <ul class="space-y-2">
    <TodoItemRow
      v-for="todo in todos"
      :key="todo.id"
      :todo="todo"
      @toggle="emit('toggle', $event)"
      @update="(id, title) => emit('update', id, title)"
      @update-tag="(id, tag) => emit('updateTag', id, tag)"
      @remove="emit('remove', $event)"
    />
  </ul>
</template>
