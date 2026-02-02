<template>
  <div class="panel table-panel">
    <!-- Table Actions -->
    <div class="table-actions">
      <div class="tabs">
        <button 
          v-for="tab in tabs" 
          :key="tab" 
          class="tab" 
          :class="{ active: activeTab === tab }"
          @click="activeTab = tab"
        >
          {{ tab }}
        </button>
      </div>
      <div class="table-action-btns">
        <button class="btn btn-secondary" @click="showFilterMenu = !showFilterMenu">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>
          </svg>
          Filter
        </button>
        <button class="btn btn-secondary" @click="$emit('export')">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
            <polyline points="7 10 12 15 17 10"/>
            <line x1="12" y1="15" x2="12" y2="3"/>
          </svg>
          Export
        </button>
      </div>
    </div>

    <!-- Filter Panel -->
    <Transition name="slide">
      <div v-if="showFilterMenu" class="filter-panel">
        <div class="filter-group">
          <label>Payment Status</label>
          <select v-model="filters.payment" class="form-select">
            <option value="">All</option>
            <option value="Paid">Paid</option>
            <option value="Pending">Pending</option>
            <option value="Failed">Failed</option>
          </select>
        </div>
        <div class="filter-group">
          <label>Fulfillment Status</label>
          <select v-model="filters.fulfillment" class="form-select">
            <option value="">All</option>
            <option value="Fulfilled">Fulfilled</option>
            <option value="Processing">Processing</option>
            <option value="Unfulfilled">Unfulfilled</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>
        <div class="filter-group">
          <label>Min Total</label>
          <input type="number" v-model.number="filters.minTotal" class="form-input" placeholder="0" />
        </div>
        <div class="filter-group">
          <label>Max Total</label>
          <input type="number" v-model.number="filters.maxTotal" class="form-input" placeholder="No limit" />
        </div>
        <div class="filter-actions">
          <button class="btn btn-secondary" @click="resetFilters">Reset</button>
          <button class="btn btn-primary" @click="applyFilters">Apply</button>
        </div>
      </div>
    </Transition>

    <!-- Bulk Actions -->
    <div v-if="selectedOrders.length > 0" class="bulk-actions">
      <span>{{ selectedOrders.length }} selected</span>
      <button class="btn btn-secondary btn-sm" @click="bulkUpdateStatus('Fulfilled')">Mark Fulfilled</button>
      <button class="btn btn-secondary btn-sm" @click="bulkUpdateStatus('Cancelled')">Cancel Orders</button>
      <button class="btn btn-secondary btn-sm" @click="selectedOrders = []">Clear Selection</button>
    </div>

    <!-- Table -->
    <div class="table-container">
      <table class="data-table">
        <thead>
          <tr>
            <th>
              <div 
                class="checkbox" 
                :class="{ checked: isAllSelected }"
                @click="toggleSelectAll"
              ></div>
            </th>
            <th @click="sort('id')" class="sortable">
              Order
              <span v-if="sortKey === 'id'" class="sort-icon">{{ sortOrder === 'asc' ? '↑' : '↓' }}</span>
            </th>
            <th @click="sort('date')" class="sortable">
              Date
              <span v-if="sortKey === 'date'" class="sort-icon">{{ sortOrder === 'asc' ? '↑' : '↓' }}</span>
            </th>
            <th>Customer</th>
            <th>Payment</th>
            <th>Fulfillment</th>
            <th @click="sort('total')" class="sortable">
              Total
              <span v-if="sortKey === 'total'" class="sort-icon">{{ sortOrder === 'asc' ? '↑' : '↓' }}</span>
            </th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="order in displayedOrders" :key="order.id">
            <td>
              <div 
                class="checkbox" 
                :class="{ checked: selectedOrders.includes(order.id) }"
                @click="toggleOrder(order.id)"
              ></div>
            </td>
            <td class="text-accent">#{{ order.id }}</td>
            <td class="text-secondary">{{ order.date }}</td>
            <td>
              <div class="customer-info">
                <div class="customer-avatar">
                  <img v-if="order.customer.avatar" :src="order.customer.avatar" :alt="order.customer.name" />
                  <span v-else>{{ getInitials(order.customer.name) }}</span>
                </div>
                <span class="customer-name">{{ order.customer.name }}</span>
              </div>
            </td>
            <td>
              <span class="badge" :class="getPaymentBadgeClass(order.payment)">
                {{ order.payment }}
              </span>
            </td>
            <td>
              <div class="status-indicator" :class="getFulfillmentClass(order.fulfillment)">
                <span class="status-dot" :class="getFulfillmentClass(order.fulfillment)"></span>
                <span>{{ order.fulfillment }}</span>
              </div>
            </td>
            <td class="text-primary">${{ order.total.toLocaleString('en-US', { minimumFractionDigits: 2 }) }}</td>
            <td>
              <Dropdown position="bottom-right">
                <template #trigger>
                  <button class="action-btn">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                      <circle cx="12" cy="5" r="1.5"/>
                      <circle cx="12" cy="12" r="1.5"/>
                      <circle cx="12" cy="19" r="1.5"/>
                    </svg>
                  </button>
                </template>
                <div class="action-menu">
                  <button class="action-menu-item" @click="$emit('view', order)">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                      <circle cx="12" cy="12" r="3"/>
                    </svg>
                    View Details
                  </button>
                  <button class="action-menu-item" @click="$emit('edit', order)">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                    </svg>
                    Edit Order
                  </button>
                  <button class="action-menu-item danger" @click="$emit('delete', order)">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <polyline points="3 6 5 6 21 6"/>
                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                    </svg>
                    Delete
                  </button>
                </div>
              </Dropdown>
            </td>
          </tr>
          <tr v-if="displayedOrders.length === 0">
            <td colspan="8" class="empty-state">
              <div class="empty-content">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1">
                  <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
                  <line x1="3" y1="6" x2="21" y2="6"/>
                  <path d="M16 10a4 4 0 0 1-8 0"/>
                </svg>
                <span>No orders found</span>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Pagination -->
    <div class="pagination">
      <span class="pagination-info">
        Showing {{ startItem }} - {{ endItem }} of {{ totalItems }} orders
      </span>
      <div class="pagination-controls">
        <button 
          class="pagination-btn" 
          :disabled="currentPage === 1"
          @click="currentPage--"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
        </button>
        <button 
          v-for="page in displayedPages" 
          :key="page"
          class="pagination-btn"
          :class="{ active: currentPage === page }"
          @click="currentPage = page"
        >
          {{ page }}
        </button>
        <button 
          class="pagination-btn" 
          :disabled="currentPage === totalPages"
          @click="currentPage++"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="9 18 15 12 9 6"/>
          </svg>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, reactive, watch } from 'vue'
import Dropdown from './Dropdown.vue'

const props = defineProps({
  orders: {
    type: Array,
    required: true
  }
})

const emit = defineEmits(['edit', 'delete', 'view', 'export'])

const tabs = ['All Orders', 'Unfulfilled', 'Unpaid', 'Open', 'Archived']
const activeTab = ref('All Orders')
const selectedOrders = ref([])
const showFilterMenu = ref(false)
const currentPage = ref(1)
const itemsPerPage = 10
const sortKey = ref('')
const sortOrder = ref('asc')

const filters = reactive({
  payment: '',
  fulfillment: '',
  minTotal: null,
  maxTotal: null
})

const appliedFilters = reactive({
  payment: '',
  fulfillment: '',
  minTotal: null,
  maxTotal: null
})

// Computed
const tabFilteredOrders = computed(() => {
  let orders = props.orders
  if (activeTab.value === 'Unfulfilled') orders = orders.filter(o => o.fulfillment === 'Unfulfilled')
  else if (activeTab.value === 'Unpaid') orders = orders.filter(o => o.payment === 'Pending' || o.payment === 'Failed')
  else if (activeTab.value === 'Open') orders = orders.filter(o => o.fulfillment === 'Processing')
  else if (activeTab.value === 'Archived') orders = orders.filter(o => o.fulfillment === 'Cancelled')
  return orders
})

const filteredOrders = computed(() => {
  let orders = tabFilteredOrders.value
  
  if (appliedFilters.payment) {
    orders = orders.filter(o => o.payment === appliedFilters.payment)
  }
  if (appliedFilters.fulfillment) {
    orders = orders.filter(o => o.fulfillment === appliedFilters.fulfillment)
  }
  if (appliedFilters.minTotal !== null && appliedFilters.minTotal !== '') {
    orders = orders.filter(o => o.total >= appliedFilters.minTotal)
  }
  if (appliedFilters.maxTotal !== null && appliedFilters.maxTotal !== '') {
    orders = orders.filter(o => o.total <= appliedFilters.maxTotal)
  }
  
  return orders
})

const sortedOrders = computed(() => {
  if (!sortKey.value) return filteredOrders.value
  
  return [...filteredOrders.value].sort((a, b) => {
    let aVal = a[sortKey.value]
    let bVal = b[sortKey.value]
    
    if (sortKey.value === 'id') {
      aVal = parseInt(aVal)
      bVal = parseInt(bVal)
    }
    
    if (aVal < bVal) return sortOrder.value === 'asc' ? -1 : 1
    if (aVal > bVal) return sortOrder.value === 'asc' ? 1 : -1
    return 0
  })
})

const totalItems = computed(() => sortedOrders.value.length)
const totalPages = computed(() => Math.ceil(totalItems.value / itemsPerPage))
const startItem = computed(() => (currentPage.value - 1) * itemsPerPage + 1)
const endItem = computed(() => Math.min(currentPage.value * itemsPerPage, totalItems.value))

const displayedOrders = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage
  return sortedOrders.value.slice(start, start + itemsPerPage)
})

const displayedPages = computed(() => {
  const pages = []
  const total = totalPages.value
  const current = currentPage.value
  
  if (total <= 5) {
    for (let i = 1; i <= total; i++) pages.push(i)
  } else {
    if (current <= 3) {
      for (let i = 1; i <= 5; i++) pages.push(i)
    } else if (current >= total - 2) {
      for (let i = total - 4; i <= total; i++) pages.push(i)
    } else {
      for (let i = current - 2; i <= current + 2; i++) pages.push(i)
    }
  }
  
  return pages
})

const isAllSelected = computed(() => {
  return displayedOrders.value.length > 0 && 
         displayedOrders.value.every(o => selectedOrders.value.includes(o.id))
})

// Methods
const toggleOrder = (id) => {
  if (selectedOrders.value.includes(id)) {
    selectedOrders.value = selectedOrders.value.filter(o => o !== id)
  } else {
    selectedOrders.value.push(id)
  }
}

const toggleSelectAll = () => {
  if (isAllSelected.value) {
    const displayedIds = displayedOrders.value.map(o => o.id)
    selectedOrders.value = selectedOrders.value.filter(id => !displayedIds.includes(id))
  } else {
    const displayedIds = displayedOrders.value.map(o => o.id)
    selectedOrders.value = [...new Set([...selectedOrders.value, ...displayedIds])]
  }
}

const sort = (key) => {
  if (sortKey.value === key) {
    sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortKey.value = key
    sortOrder.value = 'asc'
  }
}

const applyFilters = () => {
  Object.assign(appliedFilters, filters)
  showFilterMenu.value = false
  currentPage.value = 1
}

const resetFilters = () => {
  filters.payment = ''
  filters.fulfillment = ''
  filters.minTotal = null
  filters.maxTotal = null
  Object.assign(appliedFilters, filters)
  currentPage.value = 1
}

const bulkUpdateStatus = (status) => {
  // This would typically update the store
  console.log('Bulk update to:', status, selectedOrders.value)
  selectedOrders.value = []
}

const getInitials = (name) => {
  return name.split(' ').map(n => n[0]).join('').toUpperCase()
}

const getPaymentBadgeClass = (status) => {
  switch (status.toLowerCase()) {
    case 'paid': return 'badge-success'
    case 'pending': return 'badge-warning'
    case 'failed': return 'badge-danger'
    default: return 'badge-info'
  }
}

const getFulfillmentClass = (status) => {
  switch (status.toLowerCase()) {
    case 'fulfilled': return 'success'
    case 'processing': return 'info'
    case 'unfulfilled': return 'warning'
    case 'cancelled': return 'danger'
    default: return 'info'
  }
}

// Reset page when tab changes
watch(activeTab, () => {
  currentPage.value = 1
  selectedOrders.value = []
})
</script>

<style scoped>
.table-panel {
  padding: var(--spacing-lg);
}

.sortable {
  cursor: pointer;
  user-select: none;
}

.sortable:hover {
  color: var(--color-accent-primary);
}

.sort-icon {
  margin-left: var(--spacing-xs);
  color: var(--color-accent-primary);
}

.filter-panel {
  display: grid;
  grid-template-columns: repeat(4, 1fr) auto;
  gap: var(--spacing-md);
  padding: var(--spacing-md);
  background-color: var(--color-bg-tertiary);
  border-radius: var(--radius-md);
  margin-bottom: var(--spacing-md);
  align-items: end;
}

.filter-group {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xs);
}

.filter-group label {
  font-size: 0.75rem;
  color: var(--color-text-secondary);
}

.filter-actions {
  display: flex;
  gap: var(--spacing-sm);
}

.bulk-actions {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  padding: var(--spacing-sm) var(--spacing-md);
  background-color: var(--color-accent-light);
  border-radius: var(--radius-md);
  margin-bottom: var(--spacing-md);
  font-size: 0.875rem;
  color: var(--color-accent-primary);
}

.btn-sm {
  padding: var(--spacing-xs) var(--spacing-sm);
  font-size: 0.75rem;
}

.action-menu {
  display: flex;
  flex-direction: column;
  min-width: 160px;
}

.action-menu-item {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  padding: var(--spacing-sm) var(--spacing-md);
  font-size: 0.85rem;
  color: var(--color-text-secondary);
  transition: all var(--transition-fast);
  border-radius: var(--radius-sm);
}

.action-menu-item:hover {
  background-color: var(--color-bg-hover);
  color: var(--color-text-primary);
}

.action-menu-item.danger:hover {
  background-color: var(--color-danger-bg);
  color: var(--color-danger);
}

.empty-state {
  text-align: center;
  padding: var(--spacing-2xl) !important;
}

.empty-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--spacing-md);
  color: var(--color-text-muted);
}

.pagination {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: var(--spacing-lg);
  border-top: 1px solid var(--color-border-light);
  margin-top: var(--spacing-md);
}

.pagination-info {
  font-size: 0.85rem;
  color: var(--color-text-secondary);
}

.pagination-controls {
  display: flex;
  gap: var(--spacing-xs);
}

.pagination-btn {
  min-width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: var(--color-bg-tertiary);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  color: var(--color-text-secondary);
  font-size: 0.85rem;
  transition: all var(--transition-fast);
}

.pagination-btn:hover:not(:disabled) {
  background-color: var(--color-bg-hover);
  color: var(--color-text-primary);
}

.pagination-btn.active {
  background-color: var(--color-accent-primary);
  border-color: var(--color-accent-primary);
  color: var(--color-bg-primary);
}

.pagination-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.form-input,
.form-select {
  padding: var(--spacing-xs) var(--spacing-sm);
  background-color: var(--color-bg-secondary);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  color: var(--color-text-primary);
  font-size: 0.8rem;
}

/* Transitions */
.slide-enter-active,
.slide-leave-active {
  transition: all 0.2s ease;
}

.slide-enter-from,
.slide-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

@media (max-width: 900px) {
  .filter-panel {
    grid-template-columns: 1fr 1fr;
  }
}
</style>
