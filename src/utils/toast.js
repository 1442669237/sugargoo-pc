import { shallowRef } from 'vue'

export const toastMessages = shallowRef([])
let nextId = 0

export function showToast(message, { type = 'info', position = 'center', duration = 2000 } = {}) {
  const id = ++nextId
  const close = () => {
    clearTimeout(timer)
    toastMessages.value = toastMessages.value.filter((item) => item.id !== id)
  }
  const timer = setTimeout(close, duration)
  toastMessages.value = [...toastMessages.value, { id, message, type, position, close }]
  return close
}
