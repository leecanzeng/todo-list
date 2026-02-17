<script setup lang="ts">
import { nextTick, ref } from 'vue'
import type { Todo } from '../types/todo'
import { TODO_TAGS } from '../stores/todo'
import type { TodoTag } from '../types/todo'

// Vue3 迁移点：defineProps 直接在 setup 顶层声明并自动推导模板可用类型。
// Vue2 对比：props 在 options 中声明，类型和使用位置分离。
const props = defineProps<{
  todo: Todo
}>()

// Vue3 迁移点：defineEmits + TS 元组，明确事件参数。
const emit = defineEmits<{
  toggle: [id: string]
  update: [id: string, title: string]
  updateTag: [id: string, tag: TodoTag]
  remove: [id: string]
}>()

// Vue3 迁移点：局部交互状态通过 ref 组织，替代 Vue2 data + methods。
const isEditing = ref(false)
const editingTitle = ref('')
const editingInputRef = ref<HTMLInputElement | null>(null)
const swipeOffset = ref(0)
const isPointerDown = ref(false)
const startX = ref(0)
const startOffset = ref(0)
const MAX_SWIPE = 90
const OPEN_THRESHOLD = 45

const startEditing = async () => {
  isEditing.value = true
  editingTitle.value = props.todo.title
  // Vue3 迁移点：nextTick 常用于切换编辑态后再安全访问 DOM。
  await nextTick()
  editingInputRef.value?.focus()
}

const cancelEditing = () => {
  isEditing.value = false
  editingTitle.value = props.todo.title
}

const saveEditing = () => {
  emit('update', props.todo.id, editingTitle.value)
  isEditing.value = false
}

const updateTag = (tag: TodoTag) => {
  emit('updateTag', props.todo.id, tag)
}

const onTagChange = (value: string) => {
  updateTag(value as TodoTag)
}

const onPointerDown = (event: PointerEvent) => {
  if (isEditing.value) {
    return
  }
  isPointerDown.value = true
  startX.value = event.clientX
  startOffset.value = swipeOffset.value
}

const onPointerMove = (event: PointerEvent) => {
  if (!isPointerDown.value) {
    return
  }
  const delta = startX.value - event.clientX
  const nextOffset = Math.max(0, Math.min(MAX_SWIPE, startOffset.value + delta))
  swipeOffset.value = nextOffset
}

const onPointerUp = () => {
  if (!isPointerDown.value) {
    return
  }
  isPointerDown.value = false
  swipeOffset.value = swipeOffset.value >= OPEN_THRESHOLD ? MAX_SWIPE : 0
}

const closeSwipe = () => {
  swipeOffset.value = 0
}

const removeTodo = () => {
  emit('remove', props.todo.id)
  closeSwipe()
}
</script>

<template>
  <li class="relative overflow-hidden rounded-lg border border-slate-200 shadow-sm">
    <button
      class="absolute right-0 top-0 h-full w-[90px] bg-rose-500 text-sm font-medium text-white"
      type="button"
      @click="removeTodo"
    >
      删除
    </button>

    <div
      class="relative bg-white p-3 transition-transform duration-150"
      :style="{ transform: `translateX(-${swipeOffset}px)` }"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="onPointerUp"
      @pointercancel="onPointerUp"
      @pointerleave="onPointerUp"
    >
      <div class="flex items-start gap-3">
        <input
          class="mt-1 h-4 w-4 cursor-pointer rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
          type="checkbox"
          :checked="todo.completed"
          @change="emit('toggle', todo.id)"
          @click.stop
        />

        <div class="min-w-0 flex-1">
          <input
            v-if="isEditing"
            ref="editingInputRef"
            v-model="editingTitle"
            class="w-full rounded-md border border-slate-300 px-2 py-1 text-sm focus:border-emerald-500 focus:outline-none"
            type="text"
            maxlength="120"
            @keydown.enter="saveEditing"
            @keydown.esc="cancelEditing"
            @blur="saveEditing"
          />

          <p
            v-else
            class="cursor-text break-words text-sm text-slate-700 transition-colors"
            :class="{ 'text-slate-400 line-through': todo.completed }"
            @dblclick="startEditing"
          >
            {{ todo.title }}
          </p>
        </div>

        <div class="shrink-0">
          <el-select
            :model-value="todo.tag"
            size="small"
            class="w-20"
            @change="onTagChange"
            @click.stop
          >
            <el-option v-for="tag in TODO_TAGS" :key="tag" :label="tag" :value="tag" />
          </el-select>
        </div>
      </div>

      <div class="mt-2 flex items-center justify-between">
        <el-tag size="small" type="info">{{ todo.tag }}</el-tag>
        <el-button v-if="swipeOffset > 0" size="small" text @click="closeSwipe">收起</el-button>
      </div>
    </div>
  </li>
</template>
