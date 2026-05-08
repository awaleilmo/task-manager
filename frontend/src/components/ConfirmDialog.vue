<template>
  <div class="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
    <div class="bg-white rounded-2xl shadow-xl w-full max-w-sm">
      <div class="p-6">
        <h3 class="text-lg font-semibold text-gray-800 mb-2">{{ title }}</h3>
        <p class="text-gray-500 text-sm" v-html="message" />
      </div>
      <div class="flex border-t border-gray-100">
        <button
          @click="$emit('cancel')"
          class="flex-1 py-3 text-center text-gray-600 hover:bg-gray-50 transition-colors rounded-bl-2xl font-medium"
        >
          Cancel
        </button>
        <button
          @click="$emit('confirm')"
          class="flex-1 py-3 text-center text-red-500 hover:bg-red-50 transition-colors rounded-br-2xl font-medium"
        >
          Delete
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  title: { type: String, default: 'Confirm' },
  message: { type: String, default: 'Are you sure?' },
})
defineEmits(['confirm', 'cancel'])
</script>