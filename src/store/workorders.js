import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

const initialData = [
  {
    id: '001',
    project: 'Road Project A',
    overtime: true,
    hours: 3.5,
    created_at: '2024-04-10 10:30'
  },
  {
    id: '002',
    project: 'Bridge Maintenance B',
    overtime: false,
    hours: 2,
    created_at: '2024-04-09 13:00'
  },
  {
    id: '003',
    project: 'Pipeline Fix C',
    overtime: true,
    hours: 4.5,
    created_at: '2024-04-08 08:00'
  },
  {
    id: '004',
    project: 'Bridge Maintenance B',
    overtime: true,
    hours: 3,
    created_at: '2024-04-07 16:45'
  },
  {
    id: '005',
    project: 'Tunnel Cleaning D',
    overtime: false,
    hours: 8.1,
    created_at: '2024-04-03 11:43'
  }
]

export const useWorkOrderStore = defineStore('workorders', () => {
  const orders = ref([...initialData])

  function deleteOrder(id) {
    orders.value = orders.value.filter(o => o.id !== id)
  }

  const chartData = computed(() => {
    const map = {}
    orders.value.forEach(o => {
      if (map[o.project]) {
        map[o.project] += o.hours
      } else {
        map[o.project] = o.hours
      }
    })
    return {
      names: Object.keys(map),
      values: Object.values(map)
    }
  })

  return { orders, deleteOrder, chartData }
})
