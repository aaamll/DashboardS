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
      <h1 class="page-title">Orders</h1>
      <div class="header-actions">
        <div class="search-bar">
          <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="8"/>
            <line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input type="text" placeholder="Search orders..." v-model="searchQuery" />
        </div>
        
        <!-- Notifications Dropdown -->
        <Dropdown position="bottom-right">
          <template #trigger>
            <button class="notification-btn">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
                <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
              </svg>
              <span v-if="store.notifications.unreadCount > 0" class="notification-badge"></span>
            </button>
          </template>
          <div class="notification-dropdown">
            <div class="notification-header">
              <span>Notifications</span>
              <button @click="store.markAllNotificationsRead()" class="mark-read-btn">Mark all read</button>
            </div>
            <div class="notification-list">
              <div 
                v-for="notification in store.notifications.items" 
                :key="notification.id"
                class="notification-item"
                :class="{ unread: !notification.read }"
                @click="store.markNotificationRead(notification.id)"
              >
                <div class="notification-icon" :class="notification.type">
                  <svg v-if="notification.type === 'order'" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
                  </svg>
                  <svg v-else-if="notification.type === 'warning'" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/>
                  </svg>
                  <svg v-else-if="notification.type === 'payment'" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <rect x="1" y="4" width="22" height="16" rx="2" ry="2"/>
                    <line x1="1" y1="10" x2="23" y2="10"/>
                  </svg>
                  <svg v-else width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                    <circle cx="12" cy="7" r="4"/>
                  </svg>
                </div>
                <div class="notification-content">
                  <span class="notification-title">{{ notification.title }}</span>
                  <span class="notification-message">{{ notification.message }}</span>
                  <span class="notification-time">{{ notification.time }}</span>
                </div>
              </div>
              <div v-if="store.notifications.items.length === 0" class="notification-empty">
                No notifications
              </div>
            </div>
          </div>
        </Dropdown>

        <button class="btn btn-primary" @click="openCreateModal">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="12" y1="5" x2="12" y2="19"/>
            <line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          Create Order
        </button>
      </div>
    </header>

    <!-- Stats Cards -->
    <div class="stats-grid">
      <StatCard 
        title="Total Orders" 
        :value="totalOrders.toString()" 
        change="+12% from last month"
        :isPositive="true"
        :stagger="1"
      />
      <StatCard 
        title="Pending Processing" 
        :value="pendingOrders.toString()" 
        change="-5% from last month"
        :isPositive="true"
        :stagger="2"
      />
      <StatCard 
        title="Returns Requested" 
        value="12" 
        change="+3% from last month"
        :isPositive="false"
        :stagger="3"
      />
      <StatCard 
        title="Avg. Order Value" 
        :value="'$' + avgOrderValue" 
        change="+8% from last month"
        :isPositive="true"
        :stagger="4"
      />
    </div>

    <!-- Orders Table -->
    <OrdersTable 
      :orders="filteredOrders" 
      @edit="openEditModal"
      @delete="openDeleteModal"
      @view="viewOrder"
      @export="exportOrders"
    />

    <!-- Create/Edit Order Modal -->
    <Modal :isOpen="showOrderModal" :title="editingOrder ? 'Edit Order' : 'Create Order'" @close="closeOrderModal">
      <form @submit.prevent="saveOrder" class="order-form">
        <div class="form-row">
          <div class="form-group">
            <label>Customer Name</label>
            <input type="text" v-model="orderForm.customerName" class="form-input" required placeholder="Enter customer name" />
          </div>
          <div class="form-group">
            <label>Customer Email</label>
            <input type="email" v-model="orderForm.customerEmail" class="form-input" placeholder="customer@email.com" />
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Payment Status</label>
            <select v-model="orderForm.payment" class="form-select">
              <option value="Paid">Paid</option>
              <option value="Pending">Pending</option>
              <option value="Failed">Failed</option>
            </select>
          </div>
          <div class="form-group">
            <label>Fulfillment Status</label>
            <select v-model="orderForm.fulfillment" class="form-select">
              <option value="Unfulfilled">Unfulfilled</option>
              <option value="Processing">Processing</option>
              <option value="Fulfilled">Fulfilled</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
        </div>
        <div class="form-group">
          <label>Order Total ($)</label>
          <input type="number" v-model.number="orderForm.total" class="form-input" required min="0" step="0.01" placeholder="0.00" />
        </div>
      </form>
      <template #footer>
        <button type="button" class="btn btn-secondary" @click="closeOrderModal">Cancel</button>
        <button type="button" class="btn btn-primary" @click="saveOrder">
          {{ editingOrder ? 'Update Order' : 'Create Order' }}
        </button>
      </template>
    </Modal>

    <!-- View Order Modal -->
    <Modal :isOpen="showViewModal" title="Order Details" size="md" @close="showViewModal = false">
      <div v-if="viewingOrder" class="order-details">
        <div class="detail-header">
          <span class="order-id">#{{ viewingOrder.id }}</span>
          <span class="badge" :class="getPaymentBadgeClass(viewingOrder.payment)">{{ viewingOrder.payment }}</span>
        </div>
        <div class="detail-grid">
          <div class="detail-item">
            <span class="detail-label">Customer</span>
            <div class="customer-info">
              <div class="customer-avatar">
                <img :src="viewingOrder.customer.avatar" :alt="viewingOrder.customer.name" />
              </div>
              <span>{{ viewingOrder.customer.name }}</span>
            </div>
          </div>
          <div class="detail-item">
            <span class="detail-label">Date</span>
            <span class="detail-value">{{ viewingOrder.date }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Fulfillment</span>
            <div class="status-indicator" :class="getFulfillmentClass(viewingOrder.fulfillment)">
              <span class="status-dot" :class="getFulfillmentClass(viewingOrder.fulfillment)"></span>
              <span>{{ viewingOrder.fulfillment }}</span>
            </div>
          </div>
          <div class="detail-item">
            <span class="detail-label">Total</span>
            <span class="detail-value text-accent">${{ viewingOrder.total.toLocaleString('en-US', { minimumFractionDigits: 2 }) }}</span>
          </div>
        </div>
      </div>
      <template #footer>
        <button class="btn btn-secondary" @click="showViewModal = false">Close</button>
        <button class="btn btn-primary" @click="editFromView">Edit Order</button>
      </template>
    </Modal>

    <!-- Delete Confirmation Modal -->
    <Modal :isOpen="showDeleteModal" title="Delete Order" size="sm" @close="showDeleteModal = false">
      <ConfirmDialog 
        title="Delete this order?"
        :message="`Order #${deletingOrderId} will be permanently removed. This action cannot be undone.`"
        type="danger"
        confirmText="Delete"
        @confirm="confirmDelete"
        @cancel="showDeleteModal = false"
      />
    </Modal>
  </div>
</template>

<script setup>
import { ref, computed, reactive } from 'vue'
import StatCard from '../components/StatCard.vue'
import OrdersTable from '../components/OrdersTable.vue'
import Modal from '../components/Modal.vue'
import Toast from '../components/Toast.vue'
import Dropdown from '../components/Dropdown.vue'
import ConfirmDialog from '../components/ConfirmDialog.vue'
import { useStore } from '../store'

const store = useStore()
const searchQuery = ref('')

// Modals State
const showOrderModal = ref(false)
const showViewModal = ref(false)
const showDeleteModal = ref(false)
const editingOrder = ref(null)
const viewingOrder = ref(null)
const deletingOrderId = ref(null)

// Form State
const orderForm = reactive({
  customerName: '',
  customerEmail: '',
  payment: 'Pending',
  fulfillment: 'Unfulfilled',
  total: 0
})

// Computed
const filteredOrders = computed(() => {
  if (!searchQuery.value) return store.orders.items
  const query = searchQuery.value.toLowerCase()
  return store.orders.items.filter(order => 
    order.id.includes(query) ||
    order.customer.name.toLowerCase().includes(query)
  )
})

const totalOrders = computed(() => store.orders.items.length)
const pendingOrders = computed(() => store.orders.items.filter(o => o.fulfillment === 'Processing').length)
const avgOrderValue = computed(() => {
  if (!store.orders.items.length) return '0.00'
  const total = store.orders.items.reduce((sum, o) => sum + o.total, 0)
  return (total / store.orders.items.length).toFixed(2)
})

// Methods
const openCreateModal = () => {
  editingOrder.value = null
  resetForm()
  showOrderModal.value = true
}

const openEditModal = (order) => {
  editingOrder.value = order
  orderForm.customerName = order.customer.name
  orderForm.customerEmail = ''
  orderForm.payment = order.payment
  orderForm.fulfillment = order.fulfillment
  orderForm.total = order.total
  showOrderModal.value = true
}

const closeOrderModal = () => {
  showOrderModal.value = false
  editingOrder.value = null
  resetForm()
}

const resetForm = () => {
  orderForm.customerName = ''
  orderForm.customerEmail = ''
  orderForm.payment = 'Pending'
  orderForm.fulfillment = 'Unfulfilled'
  orderForm.total = 0
}

const saveOrder = () => {
  if (!orderForm.customerName || !orderForm.total) {
    store.showToast('Validation Error', 'Please fill in all required fields', 'error')
    return
  }

  if (editingOrder.value) {
    store.updateOrder(editingOrder.value.id, {
      customer: { name: orderForm.customerName, avatar: editingOrder.value.customer.avatar },
      payment: orderForm.payment,
      fulfillment: orderForm.fulfillment,
      total: orderForm.total
    })
  } else {
    const avatarNum = Math.floor(Math.random() * 70) + 1
    store.addOrder({
      customer: { name: orderForm.customerName, avatar: `https://i.pravatar.cc/150?img=${avatarNum}` },
      payment: orderForm.payment,
      fulfillment: orderForm.fulfillment,
      total: orderForm.total
    })
  }
  closeOrderModal()
}

const viewOrder = (order) => {
  viewingOrder.value = order
  showViewModal.value = true
}

const editFromView = () => {
  showViewModal.value = false
  openEditModal(viewingOrder.value)
}

const openDeleteModal = (order) => {
  deletingOrderId.value = order.id
  showDeleteModal.value = true
}

const confirmDelete = () => {
  store.deleteOrder(deletingOrderId.value)
  showDeleteModal.value = false
  deletingOrderId.value = null
}

const exportOrders = () => {
  const exportData = filteredOrders.value.map(o => ({
    OrderID: o.id,
    Date: o.date,
    Customer: o.customer.name,
    Payment: o.payment,
    Fulfillment: o.fulfillment,
    Total: o.total
  }))
  store.exportToCSV(exportData, 'orders.csv')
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
</script>

<style scoped>
.order-form {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-lg);
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--spacing-md);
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

.order-details {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-lg);
}

.detail-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.order-id {
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--color-accent-primary);
}

.detail-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--spacing-lg);
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xs);
}

.detail-label {
  font-size: 0.8rem;
  color: var(--color-text-muted);
}

.detail-value {
  font-size: 1rem;
  font-weight: 500;
  color: var(--color-text-primary);
}

/* Notification Dropdown */
.notification-dropdown {
  width: 320px;
}

.notification-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--spacing-md);
  border-bottom: 1px solid var(--color-border-light);
  font-weight: 600;
  color: var(--color-text-primary);
}

.mark-read-btn {
  font-size: 0.75rem;
  color: var(--color-accent-primary);
  cursor: pointer;
}

.notification-list {
  max-height: 300px;
  overflow-y: auto;
}

.notification-item {
  display: flex;
  gap: var(--spacing-md);
  padding: var(--spacing-md);
  cursor: pointer;
  transition: background-color var(--transition-fast);
}

.notification-item:hover {
  background-color: var(--color-bg-hover);
}

.notification-item.unread {
  background-color: var(--color-accent-light);
}

.notification-icon {
  width: 32px;
  height: 32px;
  border-radius: var(--radius-full);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.notification-icon.order { background-color: var(--color-info-bg); color: var(--color-info); }
.notification-icon.warning { background-color: var(--color-warning-bg); color: var(--color-warning); }
.notification-icon.payment { background-color: var(--color-success-bg); color: var(--color-success); }
.notification-icon.user { background-color: var(--color-accent-light); color: var(--color-accent-primary); }

.notification-content {
  display: flex;
  flex-direction: column;
  gap: 2px;
  flex: 1;
}

.notification-title {
  font-size: 0.85rem;
  font-weight: 500;
  color: var(--color-text-primary);
}

.notification-message {
  font-size: 0.75rem;
  color: var(--color-text-secondary);
}

.notification-time {
  font-size: 0.7rem;
  color: var(--color-text-muted);
}

.notification-empty {
  padding: var(--spacing-xl);
  text-align: center;
  color: var(--color-text-muted);
}
</style>
