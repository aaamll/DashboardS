<template>
  <div class="stat-card animate-fade-in" :class="[`stagger-${stagger}`]">
    <div class="stat-card-header">
      <span class="stat-card-title">{{ title }}</span>
      <span class="stat-card-icon" v-html="icon"></span>
    </div>
    <div class="stat-card-value">{{ value }}</div>
    <div class="stat-card-change" :class="{ positive: isPositive, negative: !isPositive }">
      <span>{{ isPositive ? '↗' : '↘' }}</span>
      <span>{{ change }}</span>
    </div>
  </div>
</template>

<script setup>
defineProps({
  title: {
    type: String,
    required: true
  },
  value: {
    type: String,
    required: true
  },
  change: {
    type: String,
    required: true
  },
  isPositive: {
    type: Boolean,
    default: true
  },
  icon: {
    type: String,
    default: ''
  },
  stagger: {
    type: Number,
    default: 1
  }
})
</script>
