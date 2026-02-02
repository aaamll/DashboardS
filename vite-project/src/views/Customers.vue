<template>
  <div class="page-container">
    <!-- Toast Notification -->
    <Toast 
      :show="store.toast.show" 
      :title="store.toast.title" 
      :message="store.toast.message" 
      :type="store.toast.type"
      @close="store.hideToast()"
    />

    <!-- Page Header -->
    <header class="page-header">
      <h1 class="page-title">Customers</h1>
      <div class="header-actions">
        <div class="search-bar">
          <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="8"/>
            <line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input type="text" placeholder="Search customers..." v-model="searchQuery" />
        </div>
        <button class="btn btn-secondary" @click="exportCustomers">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
            <polyline points="7 10 12 15 17 10"/>
            <line x1="12" y1="15" x2="12" y2="3"/>
          </svg>
          Export
        </button>
        <button class="btn btn-primary" @click="openAddModal">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
            <circle cx="8.5" cy="7" r="4"/>
            <line x1="20" y1="8" x2="20" y2="14"/>
            <line x1="23" y1="11" x2="17" y2="11"/>
          </svg>
          Add Customer
        </button>
      </div>
    </header>

    <!-- Stats Cards -->
    <div class="stats-grid">
      <StatCard 
        title="Total Customers" 
        :value="totalCustomers.toLocaleString()" 
        change="+12.5% from last month"
        :isPositive="true"
        :stagger="1"
      />
      <StatCard 
        title="Active Users" 
        :value="activeCustomers.toString()" 
        :change="`${activePercent}% of total`"
        :isPositive="true"
        :stagger="2"
      />
      <StatCard 
        title="New This Month" 
        :value="newCustomers.toString()" 
        change="+18% vs last month"
        :isPositive="true"
        :stagger="3"
      />
      <StatCard 
        title="Total Revenue" 
        :value="'$' + totalRevenue.toLocaleString()" 
        change="+15% from customers"
        :isPositive="true"
        :stagger="4"
      />
    </div>

    <!-- Customers Table -->
    <div class="panel animate-fade-in">
      <!-- Table Tabs -->
      <div class="table-tabs">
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
              <th @click="sort('name')" class="sortable">
                Customer
                <span v-if="sortKey === 'name'" class="sort-icon">{{ sortOrder === 'asc' ? '↑' : '↓' }}</span>
              </th>
              <th>Email</th>
              <th>Status</th>
              <th @click="sort('orders')" class="sortable">
                Orders
                <span v-if="sortKey === 'orders'" class="sort-icon">{{ sortOrder === 'asc' ? '↑' : '↓' }}</span>
              </th>
              <th @click="sort('totalSpent')" class="sortable">
                Total Spent
                <span v-if="sortKey === 'totalSpent'" class="sort-icon">{{ sortOrder === 'asc' ? '↑' : '↓' }}</span>
              </th>
              <th>Last Order</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="customer in displayedCustomers" :key="customer.id">
              <td>
                <div 
                  class="checkbox" 
                  :class="{ checked: selectedCustomers.includes(customer.id) }"
                  @click="toggleCustomer(customer.id)"
                ></div>
              </td>
              <td>
                <div class="customer-info">
                  <div class="customer-avatar">
                    <img :src="customer.avatar" :alt="customer.name" />
                  </div>
                  <span class="customer-name">{{ customer.name }}</span>
                </div>
              </td>
              <td class="text-secondary">{{ customer.email }}</td>
              <td>
                <span class="badge" :class="getStatusBadgeClass(customer.status)">
                  {{ customer.status }}
                </span>
              </td>
              <td>{{ customer.orders }}</td>
              <td class="text-accent">${{ customer.totalSpent.toLocaleString('en-US', { minimumFractionDigits: 2 }) }}</td>
              <td class="text-secondary">{{ customer.lastOrder }}</td>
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
                    <button class="action-menu-item" @click="viewCustomer(customer)">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                        <circle cx="12" cy="12" r="3"/>
                      </svg>
                      View Profile
                    </button>
                    <button class="action-menu-item" @click="openEditModal(customer)">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                      </svg>
                      Edit Customer
                    </button>
                    <button class="action-menu-item" @click="sendEmail(customer)">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                        <polyline points="22,6 12,13 2,6"/>
                      </svg>
                      Send Email
                    </button>
                    <button class="action-menu-item danger" @click="openDeleteModal(customer)">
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
            <tr v-if="displayedCustomers.length === 0">
              <td colspan="8" class="empty-state">
                <div class="empty-content">
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                    <circle cx="9" cy="7" r="4"/>
                  </svg>
                  <span>No customers found</span>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div class="pagination">
        <span class="pagination-info">
          Showing {{ startItem }} - {{ endItem }} of {{ totalItems }} customers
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

    <!-- Add/Edit Customer Modal -->
    <Modal :isOpen="showCustomerModal" :title="editingCustomer ? 'Edit Customer' : 'Add Customer'" @close="closeCustomerModal">
      <form @submit.prevent="saveCustomer" class="customer-form">
        <div class="form-group">
          <label>Full Name *</label>
          <input type="text" v-model="customerForm.name" class="form-input" required placeholder="Enter full name" />
        </div>
        <div class="form-group">
          <label>Email Address *</label>
          <input type="email" v-model="customerForm.email" class="form-input" required placeholder="customer@email.com" />
        </div>
        <div class="form-group">
          <label>Status</label>
          <select v-model="customerForm.status" class="form-select">
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
            <option value="Pending">Pending</option>
          </select>
        </div>
      </form>
      <template #footer>
        <button type="button" class="btn btn-secondary" @click="closeCustomerModal">Cancel</button>
        <button type="button" class="btn btn-primary" @click="saveCustomer">
          {{ editingCustomer ? 'Update Customer' : 'Add Customer' }}
        </button>
      </template>
    </Modal>

    <!-- View Customer Modal -->
    <Modal :isOpen="showViewModal" title="Customer Profile" size="md" @close="showViewModal = false">
      <div v-if="viewingCustomer" class="customer-profile">
        <div class="profile-header">
          <div class="profile-avatar">
            <img :src="viewingCustomer.avatar" :alt="viewingCustomer.name" />
          </div>
          <div class="profile-info">
            <h3>{{ viewingCustomer.name }}</h3>
            <span class="profile-email">{{ viewingCustomer.email }}</span>
            <span class="badge" :class="getStatusBadgeClass(viewingCustomer.status)">{{ viewingCustomer.status }}</span>
          </div>
        </div>
        <div class="profile-stats">
          <div class="profile-stat">
            <span class="stat-value">{{ viewingCustomer.orders }}</span>
            <span class="stat-label">Orders</span>
          </div>
          <div class="profile-stat">
            <span class="stat-value">${{ viewingCustomer.totalSpent.toLocaleString() }}</span>
            <span class="stat-label">Total Spent</span>
          </div>
          <div class="profile-stat">
            <span class="stat-value">{{ viewingCustomer.lastOrder }}</span>
            <span class="stat-label">Last Order</span>
          </div>
        </div>
      </div>
      <template #footer>
        <button class="btn btn-secondary" @click="showViewModal = false">Close</button>
        <button class="btn btn-primary" @click="editFromView">Edit Profile</button>
      </template>
    </Modal>

    <!-- Delete Confirmation Modal -->
    <Modal :isOpen="showDeleteModal" title="Delete Customer" size="sm" @close="showDeleteModal = false">
      <ConfirmDialog 
        title="Delete this customer?"
        :message="`${deletingCustomer?.name}'s profile and data will be permanently removed. This action cannot be undone.`"
        type="danger"
        confirmText="Delete"
        @confirm="confirmDelete"
        @cancel="showDeleteModal = false"
      />
    </Modal>
  </div>
</template>

<script setup>
import { ref, computed, reactive, watch } from 'vue'
import StatCard from '../components/StatCard.vue'
import Modal from '../components/Modal.vue'
import Toast from '../components/Toast.vue'
import Dropdown from '../components/Dropdown.vue'
import ConfirmDialog from '../components/ConfirmDialog.vue'
import { useStore } from '../store'

const store = useStore()
const searchQuery = ref('')

// Tabs & Pagination
const tabs = ['All', 'Active', 'Inactive', 'Pending']
const activeTab = ref('All')
const currentPage = ref(1)
const itemsPerPage = 10
const sortKey = ref('')
const sortOrder = ref('asc')

// Selection
const selectedCustomers = ref([])

// Modals State
const showCustomerModal = ref(false)
const showViewModal = ref(false)
const showDeleteModal = ref(false)
const editingCustomer = ref(null)
const viewingCustomer = ref(null)
const deletingCustomer = ref(null)

// Form State
const customerForm = reactive({
  name: '',
  email: '',
  status: 'Active'
})

// Computed
const tabFilteredCustomers = computed(() => {
  if (activeTab.value === 'All') return store.customers.items
  return store.customers.items.filter(c => c.status === activeTab.value)
})

const filteredCustomers = computed(() => {
  if (!searchQuery.value) return tabFilteredCustomers.value
  const query = searchQuery.value.toLowerCase()
  return tabFilteredCustomers.value.filter(c => 
    c.name.toLowerCase().includes(query) ||
    c.email.toLowerCase().includes(query)
  )
})

const sortedCustomers = computed(() => {
  if (!sortKey.value) return filteredCustomers.value
  
  return [...filteredCustomers.value].sort((a, b) => {
    let aVal = a[sortKey.value]
    let bVal = b[sortKey.value]
    
    if (typeof aVal === 'string') {
      aVal = aVal.toLowerCase()
      bVal = bVal.toLowerCase()
    }
    
    if (aVal < bVal) return sortOrder.value === 'asc' ? -1 : 1
    if (aVal > bVal) return sortOrder.value === 'asc' ? 1 : -1
    return 0
  })
})

const totalItems = computed(() => sortedCustomers.value.length)
const totalPages = computed(() => Math.ceil(totalItems.value / itemsPerPage))
const startItem = computed(() => totalItems.value > 0 ? (currentPage.value - 1) * itemsPerPage + 1 : 0)
const endItem = computed(() => Math.min(currentPage.value * itemsPerPage, totalItems.value))

const displayedCustomers = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage
  return sortedCustomers.value.slice(start, start + itemsPerPage)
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
  return displayedCustomers.value.length > 0 && 
         displayedCustomers.value.every(c => selectedCustomers.value.includes(c.id))
})

// Stats
const totalCustomers = computed(() => store.customers.items.length)
const activeCustomers = computed(() => store.customers.items.filter(c => c.status === 'Active').length)
const activePercent = computed(() => totalCustomers.value ? Math.round((activeCustomers.value / totalCustomers.value) * 100) : 0)
const newCustomers = computed(() => 234) // Mock value
const totalRevenue = computed(() => store.customers.items.reduce((sum, c) => sum + c.totalSpent, 0))

// Methods
const sort = (key) => {
  if (sortKey.value === key) {
    sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortKey.value = key
    sortOrder.value = 'asc'
  }
}

const toggleCustomer = (id) => {
  if (selectedCustomers.value.includes(id)) {
    selectedCustomers.value = selectedCustomers.value.filter(c => c !== id)
  } else {
    selectedCustomers.value.push(id)
  }
}

const toggleSelectAll = () => {
  if (isAllSelected.value) {
    const displayedIds = displayedCustomers.value.map(c => c.id)
    selectedCustomers.value = selectedCustomers.value.filter(id => !displayedIds.includes(id))
  } else {
    const displayedIds = displayedCustomers.value.map(c => c.id)
    selectedCustomers.value = [...new Set([...selectedCustomers.value, ...displayedIds])]
  }
}

const openAddModal = () => {
  editingCustomer.value = null
  resetForm()
  showCustomerModal.value = true
}

const openEditModal = (customer) => {
  editingCustomer.value = customer
  customerForm.name = customer.name
  customerForm.email = customer.email
  customerForm.status = customer.status
  showCustomerModal.value = true
}

const closeCustomerModal = () => {
  showCustomerModal.value = false
  editingCustomer.value = null
  resetForm()
}

const resetForm = () => {
  customerForm.name = ''
  customerForm.email = ''
  customerForm.status = 'Active'
}

const saveCustomer = () => {
  if (!customerForm.name || !customerForm.email) {
    store.showToast('Validation Error', 'Please fill in all required fields', 'error')
    return
  }

  if (editingCustomer.value) {
    store.updateCustomer(editingCustomer.value.id, {
      name: customerForm.name,
      email: customerForm.email,
      status: customerForm.status
    })
  } else {
    store.addCustomer({
      name: customerForm.name,
      email: customerForm.email,
      status: customerForm.status
    })
  }
  closeCustomerModal()
}

const viewCustomer = (customer) => {
  viewingCustomer.value = customer
  showViewModal.value = true
}

const editFromView = () => {
  showViewModal.value = false
  openEditModal(viewingCustomer.value)
}

const openDeleteModal = (customer) => {
  deletingCustomer.value = customer
  showDeleteModal.value = true
}

const confirmDelete = () => {
  store.deleteCustomer(deletingCustomer.value.id)
  showDeleteModal.value = false
  deletingCustomer.value = null
}

const sendEmail = (customer) => {
  window.open(`mailto:${customer.email}`, '_blank')
  store.showToast('Email Client Opened', `Composing email to ${customer.name}`, 'info')
}

const exportCustomers = () => {
  const exportData = filteredCustomers.value.map(c => ({
    Name: c.name,
    Email: c.email,
    Status: c.status,
    Orders: c.orders,
    TotalSpent: c.totalSpent,
    LastOrder: c.lastOrder
  }))
  store.exportToCSV(exportData, 'customers.csv')
}

const getStatusBadgeClass = (status) => {
  switch (status.toLowerCase()) {
    case 'active': return 'badge-success'
    case 'inactive': return 'badge-danger'
    case 'pending': return 'badge-warning'
    default: return 'badge-info'
  }
}

// Reset page when tab changes
watch(activeTab, () => {
  currentPage.value = 1
  selectedCustomers.value = []
})
</script>

<style scoped>
.table-tabs {
  display: flex;
  gap: var(--spacing-xs);
  padding: var(--spacing-sm);
  background-color: var(--color-bg-tertiary);
  border-radius: var(--radius-md);
  margin-bottom: var(--spacing-md);
}

.tab {
  padding: var(--spacing-sm) var(--spacing-md);
  font-size: 0.85rem;
  color: var(--color-text-secondary);
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: all var(--transition-fast);
}

.tab:hover {
  color: var(--color-text-primary);
}

.tab.active {
  background-color: var(--color-bg-secondary);
  color: var(--color-text-primary);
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

.customer-form {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-lg);
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xs);
}

.form-group label {
  font-size: 0.8rem;
  font-weight: 500;
  color: var(--color-text-secondary);
}

.form-input,
.form-select {
  padding: var(--spacing-sm) var(--spacing-md);
  background-color: var(--color-bg-tertiary);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  color: var(--color-text-primary);
  font-size: 0.9rem;
  transition: border-color var(--transition-fast);
}

.form-input:focus,
.form-select:focus {
  border-color: var(--color-accent-primary);
}

.customer-profile {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xl);
}

.profile-header {
  display: flex;
  align-items: center;
  gap: var(--spacing-lg);
}

.profile-avatar {
  width: 80px;
  height: 80px;
  border-radius: var(--radius-full);
  overflow: hidden;
  border: 3px solid var(--color-accent-primary);
}

.profile-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.profile-info {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xs);
}

.profile-info h3 {
  font-size: 1.25rem;
  color: var(--color-text-primary);
}

.profile-email {
  font-size: 0.9rem;
  color: var(--color-text-secondary);
}

.profile-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--spacing-md);
}

.profile-stat {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: var(--spacing-md);
  background-color: var(--color-bg-tertiary);
  border-radius: var(--radius-md);
}

.stat-value {
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--color-accent-primary);
}

.stat-label {
  font-size: 0.75rem;
  color: var(--color-text-muted);
}
</style>
