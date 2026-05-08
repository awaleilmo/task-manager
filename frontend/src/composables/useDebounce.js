import { ref, watch } from 'vue'

export function useDebounce(fn, delay = 300) {
  const value = ref('')
  let timer = null

  watch(value, (newVal) => {
    clearTimeout(timer)
    timer = setTimeout(() => {
      fn(newVal)
    }, delay)
  })

  const setValue = (val) => {
    value.value = val
  }

  return { value, setValue }
}
