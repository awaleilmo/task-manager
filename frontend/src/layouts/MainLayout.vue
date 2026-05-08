<template>
  <div class="min-h-screen bg-gray-50">
    <nav class="bg-white shadow-sm border-b border-gray-100">
      <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between items-center h-16">
          <h1 class="text-xl font-bold text-indigo-600">Task Manager</h1>
          <div class="flex items-center gap-4">
            <span class="text-sm text-gray-600 hidden sm:block">
              {{ authStore.user?.name }}
            </span>
            <button
              @click="handleLogout"
              class="btn btn-secondary text-sm"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>

    <main class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <router-view />
    </main>

    <TaskModal
      v-if="showModal"
      :task="selectedTask"
      @close="closeModal"
      @saved="onTaskSaved"
    />
  </div>
</template>

<script setup>
import { ref, provide } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import TaskModal from '@/components/TaskModal.vue'

const router = useRouter()
const authStore = useAuthStore()

const showModal = ref(false)
const selectedTask = ref(null)

provide('openTaskModal', (task = null) => {
  selectedTask.value = task
  showModal.value = true
})

provide('closeTaskModal', () => {
  showModal.value = false
  selectedTask.value = null
})

const handleLogout = () => {
  authStore.logout()
  router.push('/login')
}

const closeModal = () => {
  showModal.value = false
  selectedTask.value = null
}

const onTaskSaved = () => {
  closeModal()
}
</script>