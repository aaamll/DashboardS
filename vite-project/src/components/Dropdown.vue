<template>
  <div class="dropdown" ref="dropdownRef">
    <div @click="toggle">
      <slot name="trigger"></slot>
    </div>
    <Transition name="dropdown">
      <div v-if="isOpen" class="dropdown-menu" :class="position">
        <slot></slot>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

defineProps({
  position: {
    type: String,
    default: 'bottom-right',
    validator: (val) => ['bottom-left', 'bottom-right', 'top-left', 'top-right'].includes(val)
  }
})

const isOpen = ref(false)
const dropdownRef = ref(null)

const toggle = () => {
  isOpen.value = !isOpen.value
}

const close = () => {
  isOpen.value = false
}

const handleClickOutside = (event) => {
  if (dropdownRef.value && !dropdownRef.value.contains(event.target)) {
    close()
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})

defineExpose({ close })
</script>

<style scoped>
.dropdown {
  position: relative;
  display: inline-block;
}

.dropdown-menu {
  position: absolute;
  min-width: 200px;
  background-color: var(--color-bg-secondary);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-lg);
  z-index: 100;
  padding: var(--spacing-xs);
}

.dropdown-menu.bottom-right {
  top: 100%;
  right: 0;
  margin-top: var(--spacing-xs);
}

.dropdown-menu.bottom-left {
  top: 100%;
  left: 0;
  margin-top: var(--spacing-xs);
}

.dropdown-menu.top-right {
  bottom: 100%;
  right: 0;
  margin-bottom: var(--spacing-xs);
}

.dropdown-menu.top-left {
  bottom: 100%;
  left: 0;
  margin-bottom: var(--spacing-xs);
}

/* Transitions */
.dropdown-enter-active,
.dropdown-leave-active {
  transition: all 0.2s ease;
}

.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
</style>
