<template>
  <div class="sales-list">
    <div v-for="(sale, index) in sales" :key="index" class="sale-item">
      <div class="sale-info">
        <div class="sale-avatar">
          <img v-if="sale.avatar" :src="sale.avatar" :alt="sale.name" />
          <span v-else>{{ getInitials(sale.name) }}</span>
        </div>
        <div class="sale-details">
          <span class="sale-name">{{ sale.name }}</span>
          <span class="sale-email">{{ sale.email }}</span>
        </div>
      </div>
      <span class="sale-amount">+${{ sale.amount.toLocaleString('en-US', { minimumFractionDigits: 2 }) }}</span>
    </div>
  </div>
</template>

<script setup>
defineProps({
  sales: {
    type: Array,
    required: true
    // Expected format: [{ name: 'John', email: 'john@email.com', amount: 1500, avatar?: 'url' }, ...]
  }
})

const getInitials = (name) => {
  return name.split(' ').map(n => n[0]).join('').toUpperCase()
}
</script>
