import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

export const useCartStore = defineStore('cart', () => {
  const rows = ref([
    {
      id: 'coat-m',
      product: 'coat',
      variant: 'brown',
      shop: 'EXQUISITE',
      cents: 17660,
      quantity: 4,
      selected: true,
    },
    {
      id: 'hoodie-l',
      product: 'hoodie',
      variant: 'greyL',
      shop: 'EXQUISITE',
      cents: 12408,
      quantity: 1,
    },
    {
      id: 'hoodie-m',
      product: 'hoodie',
      variant: 'greyM',
      shop: 'EXQUISITE',
      cents: 12408,
      quantity: 1,
    },
    {
      id: 'mouse-black',
      product: 'mouse',
      variant: 'black',
      shop: 'Cheerdots',
      cents: 51288,
      quantity: 3,
    },
  ])
  const count = computed(() => rows.value.reduce((sum, row) => sum + row.quantity, 0))
  return { rows, count }
})
