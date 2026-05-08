<template>
  <div class="card p-5 hover:shadow-md transition-shadow">
    <div class="flex items-start justify-between gap-4">
      <div class="flex-1 min-w-0">
        <div class="flex items-center gap-2 flex-wrap">
          <h3 class="font-semibold text-gray-800">{{ task.title }}</h3>
          <span :class="['px-2 py-0.5 rounded-full text-xs font-medium', statusClass]">
            {{ statusLabel }}
          </span>
        </div>

        <div v-if="task.description" class="mt-1 text-sm text-gray-500">
          <p v-if="isLongDescription" class="line-clamp-3" v-html="truncatedDescription"></p>
          <div v-else>
            <p v-if="isPlainText" class="line-clamp-3">{{ task.description }}</p>
            <div v-else class="line-clamp-3 prose prose-sm max-w-none" v-html="task.description"></div>
          </div>
          <button v-if="isLongDescription" @click="showFullDescription = true"
            class="mt-1 text-xs text-indigo-500 hover:text-indigo-700 font-medium">
            Show more
          </button>
        </div>

        <p v-if="task.deadline" class="mt-2 text-xs text-gray-400">
          Deadline: {{ formatDate(task.deadline) }}
        </p>
      </div>

      <div class="flex items-center gap-2 flex-shrink-0">
        <select :value="task.status" @change="quickStatusUpdate($event.target.value)"
          class="text-sm border border-gray-200 rounded-lg px-2 py-1 bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer">
          <option value="pending">Pending</option>
          <option value="in-progress">In Progress</option>
          <option value="done">Done</option>
        </select>

        <button @click="$emit('edit', task)" class="p-2 text-gray-400 hover:text-indigo-600 transition-colors"
          title="Edit">
          ✏️
        </button>
        <button @click="$emit('delete', task)" class="p-2 text-gray-400 hover:text-red-500 transition-colors"
          title="Delete">
          🗑️
        </button>
      </div>
    </div>

    <div v-if="showFullDescription" class="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50"
      @click.self="showFullDescription = false">
      <div class="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[80vh] flex flex-col">
        <div class="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 class="text-lg font-semibold text-gray-800">Description</h2>
          <button @click="showFullDescription = false" class="text-gray-400 hover:text-gray-600 text-xl leading-none">
            &times;
          </button>
        </div>
        <div class="px-6 py-4 overflow-y-auto flex-1">
          <QuillEditor v-model:content="task.description" contentType="html" :options="options" theme="bubble"
            class="description-editor h-[300px]" />
        </div>
        <div class="px-6 py-4 border-t border-gray-100 flex justify-end">
          <button @click="showFullDescription = false" class="btn btn-primary">
            Close
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useTaskStore } from '@/stores/tasks'
import { QuillEditor } from '@vueup/vue-quill'

const props = defineProps({
  task: { type: Object, required: true },
})

const emit = defineEmits(['edit', 'delete'])
const taskStore = useTaskStore()
const showFullDescription = ref(false)
const options = ref({
  debug: 'info',
  readOnly: true,
})

const MAX_CHARS = 100

const plainTextDescription = computed(() => {
  if (!props.task.description) return ''
  const div = document.createElement('div')
  div.innerHTML = props.task.description
  return div.textContent || ''
})

const isLongDescription = computed(() => plainTextDescription.value.length > MAX_CHARS)

const isPlainText = computed(() => {
  if (!props.task.description) return true
  return !/<(?!br\s*\/?)(?!p\s*)(?!li\s*)/i.test(props.task.description)
})

const truncatedDescription = computed(() => {
  if (!isLongDescription.value) return props.task.description
  const text = plainTextDescription.value
  return props.task.description.length > 0 && !isPlainText.value
    ? props.task.description
    : text.slice(0, MAX_CHARS) + '…'
})

const statusClass = computed(() => {
  const classes = {
    pending: 'bg-yellow-100 text-yellow-700',
    'in-progress': 'bg-blue-100 text-blue-700',
    done: 'bg-green-100 text-green-700',
  }
  return classes[props.task.status] || classes.pending
})

const statusLabel = computed(() => {
  const labels = {
    pending: 'Pending',
    'in-progress': 'In Progress',
    done: 'Done',
  }
  return labels[props.task.status] || props.task.status
})

const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

const quickStatusUpdate = async (newStatus) => {
  if (newStatus !== props.task.status) {
    await taskStore.updateTask(props.task._id, { status: newStatus })
  }
}
</script>