<script setup lang="ts">
import { ref } from 'vue'
import { DEFAULT_TODO_TAG, MAX_TODO_TITLE_LENGTH, TODO_TAGS } from '../stores/todo'
import type { TodoTag } from '../types/todo'

// Vue3 迁移点：defineEmits 在 <script setup> 中直接声明事件和类型。
// Vue2 对比：通常在 emits/this.$emit 中分散声明，类型约束较弱。
const emit = defineEmits<{
  submit: [title: string, tag: TodoTag]
}>()

// Vue3 迁移点：ref 取代 Vue2 data()，变量即响应式源。
const draftTitle = ref('')
const selectedTag = ref<TodoTag>(DEFAULT_TODO_TAG)

const submitTodo = () => {
  emit('submit', draftTitle.value, selectedTag.value)
}

const clearInput = () => {
  draftTitle.value = ''
}

// Vue3 迁移点：defineExpose 主动暴露给父组件的方法。
// Vue2 对比：父组件经常通过 $refs 直接访问子组件实例全部成员。
defineExpose({
  clearInput,
})
</script>

<template>
  <div class="flex flex-col gap-3">
    <div class="flex flex-col gap-3 sm:flex-row">
      <el-input
        v-model="draftTitle"
        :maxlength="MAX_TODO_TITLE_LENGTH"
        show-word-limit
        clearable
        placeholder="请输入待办事项"
        @keyup.enter="submitTodo"
      />
      <el-button type="primary" class="sm:w-32" @click="submitTodo">
        保存
      </el-button>
    </div>

    <div class="flex flex-col gap-2 sm:flex-row sm:items-center">
      <span class="text-sm text-slate-600">分类标签</span>
      <el-radio-group v-model="selectedTag" size="small">
        <el-radio-button v-for="tag in TODO_TAGS" :key="tag" :value="tag">
          {{ tag }}
        </el-radio-button>
      </el-radio-group>
    </div>
  </div>
</template>
