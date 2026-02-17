<script setup lang="ts">
import { computed, onMounted, ref, useTemplateRef } from 'vue'
import { ElMessage } from 'element-plus'
import TodoInputBar from '../components/TodoInputBar.vue'
import TodoList from '../components/TodoList.vue'
import { TODO_TAGS, useTodoStore } from '../stores/todo'
import type { TodoTag } from '../types/todo'

// Vue3 迁移点：页面直接消费 Pinia store，状态和行为集中管理。
const todoStore = useTodoStore()

// Vue3 迁移点：useTemplateRef（3.5+）提供类型安全的模板 ref。
// Vue2 对比：常通过 this.$refs 拿到 any 类型实例。
const inputBarRef = useTemplateRef<InstanceType<typeof TodoInputBar>>('inputBarRef')
const activeTag = ref<'全部' | TodoTag>('全部')
const tagFilterOptions: Array<'全部' | TodoTag> = ['全部', ...TODO_TAGS]

const filteredTodos = computed(() => {
  if (activeTag.value === '全部') {
    return todoStore.todos
  }
  return todoStore.todos.filter((todo) => todo.tag === activeTag.value)
})

// Vue3 迁移点：onMounted 替代 Vue2 mounted 选项。
onMounted(() => {
  todoStore.loadTodos()
})

const handleAddTodo = (title: string, tag: TodoTag) => {
  const result = todoStore.addTodo(title, tag)
  if (!result.ok) {
    ElMessage.warning(result.message ?? '保存失败')
    return
  }
  inputBarRef.value?.clearInput()
}

const handleToggleTodo = (id: string) => {
  todoStore.toggleTodo(id)
}

const handleUpdateTodo = (id: string, title: string) => {
  const result = todoStore.updateTodo(id, title)
  if (!result.ok) {
    ElMessage.warning(result.message ?? '更新失败')
  }
}

const handleUpdateTodoTag = (id: string, tag: TodoTag) => {
  const result = todoStore.updateTodoTag(id, tag)
  if (!result.ok) {
    ElMessage.warning(result.message ?? '更新标签失败')
  }
}

const handleRemoveTodo = (id: string) => {
  const result = todoStore.removeTodo(id)
  if (!result.ok) {
    ElMessage.warning(result.message ?? '删除失败')
  } else {
    ElMessage.success('删除成功')
  }
}
</script>

<template>
  <main class="mx-auto max-w-3xl px-4 py-8 sm:px-6">
    <section class="rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-sm sm:p-6">
      <header class="mb-5">
        <h1 class="text-2xl font-semibold text-slate-800">极简待办App</h1>
        <p class="mt-1 text-sm text-slate-500">Vue3 + TypeScript + Tailwind + Element Plus</p>
      </header>

      <TodoInputBar ref="inputBarRef" @submit="handleAddTodo" />

      <section class="mt-4">
        <div class="mb-2 text-sm text-slate-600">按标签筛选</div>
        <div class="flex flex-wrap gap-2">
          <el-tag
            v-for="tag in tagFilterOptions"
            :key="tag"
            :effect="activeTag === tag ? 'dark' : 'plain'"
            class="cursor-pointer"
            @click="activeTag = tag"
          >
            {{ tag }}
          </el-tag>
        </div>
      </section>

      <section class="mt-6">
        <TodoList
          v-if="filteredTodos.length > 0"
          :todos="filteredTodos"
          @toggle="handleToggleTodo"
          @update="handleUpdateTodo"
          @update-tag="handleUpdateTodoTag"
          @remove="handleRemoveTodo"
        />

        <el-empty v-else description="当前筛选下暂无待办" />
      </section>
    </section>
  </main>
</template>
