<template>
  <div class="chart-wrapper" ref="chartRef"></div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import * as echarts from 'echarts'

const props = defineProps({
  names: {
    type: Array,
    default: () => []
  },
  values: {
    type: Array,
    default: () => []
  }
})

const chartRef = ref(null)
let chartInstance = null

const colors = ['#1976d2', '#42a5f5', '#26a69a', '#66bb6a', '#ffa726', '#ef5350']

function buildOption() {
  return {
    title: {
      text: 'Project Hours Distribution',
      left: 'center',
      top: 16,
      textStyle: {
        fontSize: 15,
        fontWeight: 600,
        color: '#1a1a2e'
      }
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      formatter: (params) => {
        const p = params[0]
        return `<b>${p.name}</b><br/>Hours: <b>${p.value} h</b>`
      },
      backgroundColor: '#fff',
      borderColor: '#e0e0e0',
      textStyle: { color: '#333' }
    },
    grid: {
      left: 40,
      right: 20,
      top: 70,
      bottom: 60
    },
    xAxis: {
      type: 'category',
      data: props.names,
      axisLabel: {
        interval: 0,
        rotate: props.names.length > 3 ? 15 : 0,
        fontSize: 11,
        color: '#555',
        formatter: (val) => val.length > 12 ? val.slice(0, 12) + '…' : val
      },
      axisLine: { lineStyle: { color: '#ddd' } },
      axisTick: { show: false }
    },
    yAxis: {
      type: 'value',
      name: 'Hours',
      nameTextStyle: { color: '#888', fontSize: 11 },
      axisLabel: { color: '#888', fontSize: 11 },
      splitLine: { lineStyle: { color: '#f0f0f0', type: 'dashed' } },
      axisLine: { show: false },
      axisTick: { show: false }
    },
    series: [
      {
        type: 'bar',
        data: props.values.map((v, i) => ({
          value: v,
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: colors[i % colors.length] },
              { offset: 1, color: colors[i % colors.length] + '88' }
            ]),
            borderRadius: [6, 6, 0, 0]
          }
        })),
        barMaxWidth: 56,
        label: {
          show: true,
          position: 'top',
          fontSize: 11,
          color: '#555',
          formatter: '{c} h'
        }
      }
    ]
  }
}

function initChart() {
  if (!chartRef.value) return
  chartInstance = echarts.init(chartRef.value)
  chartInstance.setOption(buildOption())
}

watch(
  () => [props.names, props.values],
  () => {
    if (chartInstance) {
      chartInstance.setOption(buildOption(), true)
    }
  },
  { deep: true }
)

function handleResize() {
  chartInstance?.resize()
}

onMounted(() => {
  initChart()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  chartInstance?.dispose()
})
</script>

<style lang="less" scoped>
.chart-wrapper {
  width: 100%;
  height: 320px;
}
</style>
