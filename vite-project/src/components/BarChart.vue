<template>
  <div class="chart-container">
    <div class="bar-chart">
      <div v-for="(item, index) in data" :key="index" class="bar-item">
        <div 
          class="bar" 
          :style="{ height: `${(item.value / maxValue) * 100}%` }"
        ></div>
        <span class="bar-label">{{ item.label }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  data: {
    type: Array,
    required: true,
    // Expected format: [{ label: 'Jan', value: 100 }, ...]
  }
})

const maxValue = computed(() => {
  return Math.max(...props.data.map(item => item.value))
})
</script>
