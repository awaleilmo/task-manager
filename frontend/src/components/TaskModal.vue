<template>
  <div class="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50" @click.self="$emit('close')">
    <div class="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] flex flex-col">
      <div class="px-6 py-4 border-b border-gray-100 flex items-center justify-between flex-shrink-0">
        <h2 class="text-lg font-semibold text-gray-800">
          {{ isEdit ? 'Edit Task' : 'Add New Task' }}
        </h2>
        <button @click="$emit('close')" class="text-gray-400 hover:text-gray-600 text-xl leading-none">
          &times;
        </button>
      </div>

      <form @submit.prevent="handleSubmit" class="px-6 py-5 space-y-4 overflow-y-auto flex-1">
        <div>
          <label class="label" for="title">Title <span class="text-red-500">*</span></label>
          <input id="title" v-model="form.title" type="text" class="input" placeholder="What needs to be done?"
            required />
          <p v-if="errors.title" class="mt-1 text-xs text-red-500">{{ errors.title }}</p>
        </div>

        <div>
          <label class="label">Description</label>
          <div class="border border-gray-300 rounded-lg overflow-hidden">
            <QuillEditor v-model:content="form.description" contentType="html" :options="optionsEditor"
              placeholder="Optional details..." theme="snow" class="description-editor h-[300px]" />
          </div>
          <div class="flex items-center justify-between mt-1">
            <p v-if="errors.description" class="text-xs text-red-500">{{ errors.description }}</p>
            <span class="text-xs text-gray-400 ml-auto">{{ descriptionLength }} chars</span>
          </div>
        </div>

        <div class="flex justify-end">
          <button type="button" @click="showPreview = true"
            class="text-sm text-indigo-600 hover:text-indigo-700 font-medium">
            👁 Preview Description
          </button>
        </div>

        <div>
          <label class="label" for="status">Status</label>
          <select id="status" v-model="form.status" class="input cursor-pointer">
            <option value="pending">Pending</option>
            <option value="in-progress">In Progress</option>
            <option value="done">Done</option>
          </select>
        </div>

        <div>
          <label class="label" for="deadline">Deadline</label>
          <input id="deadline" v-model="form.deadline" type="date" class="input" />
        </div>

        <div v-if="errorMessage" class="p-3 bg-red-50 text-red-600 text-sm rounded-lg">
          {{ errorMessage }}
        </div>

        <div class="flex justify-end gap-3 pt-2">
          <button type="button" @click="$emit('close')" class="btn btn-secondary">
            Cancel
          </button>
          <button type="submit" class="btn btn-primary" :disabled="saving">
            {{ saving ? (isEdit ? 'Saving...' : 'Creating...') : (isEdit ? 'Save Changes' : 'Create Task') }}
          </button>
        </div>
      </form>
    </div>

    <div v-if="showPreview" class="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-[60]"
      @click.self="showPreview = false">
      <div class="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[80vh] flex flex-col">
        <div class="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 class="text-lg font-semibold text-gray-800">Description Preview</h2>
          <button @click="showPreview = false" class="text-gray-400 hover:text-gray-600 text-xl leading-none">
            &times;
          </button>
        </div>
        <div class="px-6 py-4 overflow-y-auto flex-1">
          <QuillEditor v-if="form.description && form.description !== '<p><br></p>'" v-model:content="form.description"
            contentType="html" :options="optionsPreview" theme="bubble" />
          <div v-else class="text-gray-400 italic">No description provided.</div>
        </div>
        <div class="px-6 py-4 border-t border-gray-100 flex justify-end">
          <button @click="showPreview = false" class="btn btn-primary">
            Done
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref, computed, onMounted } from 'vue'
import { useTaskStore } from '@/stores/tasks'
import { QuillEditor } from '@vueup/vue-quill'
import '@vueup/vue-quill/dist/vue-quill.snow.css'

const props = defineProps({
  task: { type: Object, default: null },
})

const emit = defineEmits(['close', 'saved'])

const taskStore = useTaskStore()
const saving = ref(false)
const errorMessage = ref('')
const showPreview = ref(false)
const errors = reactive({ title: '', description: '' })
const optionsPreview = ref({
  debug: 'info',
  readOnly: true,
})
const optionsEditor = ref({
  debug: 'info',
  readOnly: false,
  modules: {
    toolbar: ['bold', 'italic', 'underline', 'strike', { list: 'ordered' }, { list: 'bullet' }]
  },
})

const isEdit = computed(() => !!props.task)

const form = reactive({
  title: '',
  description: '',
  status: 'pending',
  deadline: '',
})

const descriptionLength = computed(() => {
  const div = document.createElement('div')
  div.innerHTML = form.description || ''
  return div.textContent.trim().length
})

onMounted(() => {
  if (props.task) {
    form.title = props.task.title || ''
    form.description = props.task.description || ''
    form.status = props.task.status || 'pending'
    form.deadline = props.task.deadline
      ? props.task.deadline.split('T')[0]
      : ''
  }
})

const handleSubmit = async () => {
  errors.title = ''
  errors.description = ''
  errorMessage.value = ''

  if (!form.title.trim()) {
    errors.title = 'Title is required.'
    return
  }

  let desc = form.description || ''
  if (desc === '<p><br></p>') desc = ''

  saving.value = true

  const payload = {
    title: form.title.trim(),
    description: desc,
    status: form.status,
    deadline: form.deadline || null,
  }

  let result
  if (isEdit.value) {
    result = await taskStore.updateTask(props.task._id, payload)
  } else {
    result = await taskStore.createTask(payload)
  }

  saving.value = false

  if (result.success) {
    emit('saved')
  } else {
    errorMessage.value = result.message
  }
}
</script>

<style scoped></style>