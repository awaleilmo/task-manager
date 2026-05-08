<template>
  <div>
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
      <div>
        <h2 class="text-2xl font-bold text-gray-800">My Tasks</h2>
        <p class="text-sm text-gray-500 mt-1">
          <span v-if="taskStore.loading">Loading tasks...</span>
          <span v-else>
            {{ filteredCount }} task{{ filteredCount !== 1 ? 's' : '' }}
            <span v-if="taskStore.loadingMore" class="text-indigo-500">— loading more...</span>
          </span>
        </p>
      </div>
      <button @click="openModal()" class="btn btn-primary">
        + Add Task
      </button>
    </div>

    <div class="flex flex-col sm:flex-row gap-3 mb-6">
      <div class="relative flex-1 max-w-md">
        <input
          v-model="searchInput"
          type="text"
          placeholder="Search tasks..."
          class="w-full pl-9 pr-8 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
        />
        <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">🔍</span>
        <button
          v-if="searchInput"
          @click="clearSearch"
          class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-lg leading-none"
        >
          &times;
        </button>
      </div>

      <div class="flex flex-wrap gap-2">
        <button
          v-for="filter in filters"
          :key="filter.value"
          @click="setFilter(filter.value)"
          :class="[
            'px-4 py-2 rounded-full text-sm font-medium transition-colors',
            currentFilter === filter.value
              ? 'bg-indigo-600 text-white'
              : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
          ]"
        >
          {{ filter.label }}
        </button>
      </div>
    </div>

    <div v-if="taskStore.loading" class="text-center py-12 text-gray-400">
      Loading tasks...
    </div>

    <div
      v-else-if="filteredTasks.length === 0"
      class="text-center py-16 bg-white rounded-xl border border-gray-100"
    >
      <div class="text-4xl mb-4">📋</div>
      <h3 class="text-lg font-semibold text-gray-700">
        No tasks found
      </h3>
      <p class="text-gray-400 mt-1">
        {{ currentFilter || searchInput ? 'Try a different filter or search.' : 'Create your first task to get started.' }}
      </p>
      <button v-if="!currentFilter && !searchInput" @click="openModal()" class="btn btn-primary mt-4">
        + Add Task
      </button>
    </div>

    <div v-else>
      <div class="space-y-4">
        <TaskCard
          v-for="task in filteredTasks"
          :key="task._id"
          :task="task"
          @edit="openModal(task)"
          @delete="confirmDelete(task)"
        />
      </div>

      <div class="py-6 text-center">
        <div v-if="taskStore.loadingMore" class="flex items-center justify-center gap-2">
          <span class="w-4 h-4 border-2 border-gray-300 border-t-indigo-600 rounded-full animate-spin"></span>
          <span class="text-sm text-gray-400">Loading more...</span>
        </div>
        <div v-else-if="!taskStore.hasMore" class="text-sm text-gray-400">
          All {{ taskStore.tasks.length }} tasks loaded
        </div>
        <div v-else class="text-xs text-gray-300">
          Scroll down for more
        </div>
      </div>
    </div>

    <ConfirmDialog
      v-if="taskToDelete"
      title="Delete Task"
      :message="`Are you sure you want to delete &quot;${taskToDelete.title}&quot;?`"
      @confirm="handleDelete"
      @cancel="taskToDelete = null"
    />
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted, inject } from 'vue'
import { useTaskStore } from '@/stores/tasks'
import TaskCard from '@/components/TaskCard.vue'
import ConfirmDialog from '@/components/ConfirmDialog.vue'

const taskStore = useTaskStore()
const openTaskModal = inject('openTaskModal')

const filters = [
  { label: 'All', value: '' },
  { label: 'Pending', value: 'pending' },
  { label: 'In Progress', value: 'in-progress' },
  { label: 'Done', value: 'done' },
]

const currentFilter = ref('')
const taskToDelete = ref(null)
const searchInput = ref('')

let searchTimer = null

const filteredTasks = computed(() => {
  if (!currentFilter.value) return taskStore.tasks
  return taskStore.tasks.filter((t) => t.status === currentFilter.value)
})

const filteredCount = computed(() => filteredTasks.value.length)

const loadTasksBase = (nextPage) => {
  taskStore.fetchTasks({
    status: currentFilter.value,
    search: searchInput.value,
    page: nextPage,
    append: nextPage > 1,
  })
}

const onScroll = () => {
  if (taskStore.loadingMore || !taskStore.hasMore) return

  const scrollTop = window.scrollY
  const docHeight = document.documentElement.scrollHeight
  const winHeight = window.innerHeight

  if (docHeight - scrollTop - winHeight < 400) {
    loadTasksBase(taskStore.currentPage + 1)
  }
}

const setFilter = (value) => {
  if (currentFilter.value === value) return
  currentFilter.value = value
  searchInput.value = ''
  taskStore.clearTasks()
  loadTasksBase(1)
}

const clearSearch = () => {
  searchInput.value = ''
  taskStore.clearTasks()
  loadTasksBase(1)
}

watch(searchInput, () => {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(() => {
    taskStore.clearTasks()
    loadTasksBase(1)
  }, 300)
})

onMounted(() => {
  loadTasksBase(1)
  window.addEventListener('scroll', onScroll, { passive: true })
})

onUnmounted(() => {
  clearTimeout(searchTimer)
  window.removeEventListener('scroll', onScroll)
})

const openModal = (task = null) => {
  openTaskModal(task)
}

const confirmDelete = (task) => {
  taskToDelete.value = task
}

const handleDelete = async () => {
  if (!taskToDelete.value) return
  await taskStore.deleteTask(taskToDelete.value._id)
  taskToDelete.value = null
}
</script>