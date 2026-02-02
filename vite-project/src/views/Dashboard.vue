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
      <h1 class="page-title">Overview</h1>
      <div class="header-actions">
        <div class="search-bar">
          <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="8"/>
            <line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input type="text" placeholder="Search..." v-model="searchQuery" @keyup.enter="handleSearch" />
        </div>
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
                v-for="notification in store.notifications.items.slice(0, 5)" 
                :key="notification.id"
                class="notification-item"
                :class="{ unread: !notification.read }"
                @click="handleNotificationClick(notification)"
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
            </div>
            <div class="notification-footer">
              <router-link to="/orders" class="view-all-link">View all notifications</router-link>
            </div>
          </div>
        </Dropdown>
        <Dropdown position="bottom-right">
          <template #trigger>
            <div class="user-avatar">
              <img src="https://i.pravatar.cc/150?img=47" alt="User" />
            </div>
          </template>
          <div class="user-menu">
            <div class="user-menu-header">
              <span class="user-name">Sarah Jenning</span>
              <span class="user-email">sarah@nexusadmin.com</span>
            </div>
            <div class="user-menu-divider"></div>
            <router-link to="/settings" class="user-menu-item">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="3"/>
                <path d="m19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>
              </svg>
              Settings
            </router-link>
            <button class="user-menu-item" @click="handleLogout">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                <polyline points="16 17 21 12 16 7"/>
                <line x1="21" y1="12" x2="9" y2="12"/>
              </svg>
              Log out
            </button>
          </div>
        </Dropdown>
      </div>
    </header>

    <!-- Stats Cards -->
    <div class="stats-grid">
      <StatCard 
        title="Total Revenue" 
        :value="'$' + totalRevenue.toLocaleString('en-US', { minimumFractionDigits: 2 })" 
        change="+20.1% from last month"
        :isPositive="true"
        :stagger="1"
        :icon="dollarIcon"
      />
      <StatCard 
        title="Subscriptions" 
        :value="'+' + store.customers.items.length.toString()" 
        change="+180.1% from last month"
        :isPositive="true"
        :stagger="2"
        :icon="usersIcon"
      />
      <StatCard 
        title="Sales" 
        :value="'+' + store.orders.items.length.toString()" 
        change="+19% from last month"
        :isPositive="true"
        :stagger="3"
        :icon="creditCardIcon"
      />
      <StatCard 
        title="Active Now" 
        :value="'+573'" 
        change="+201 since last hour"
        :isPositive="true"
        :stagger="4"
        :icon="activityIcon"
      />
    </div>

    <!-- Content Grid -->
    <div class="content-grid">
      <!-- Revenue Overview Chart -->
      <div class="panel animate-fade-in">
        <div class="panel-header">
          <h3 class="panel-title">Revenue Overview</h3>
          <Dropdown position="bottom-right">
            <template #trigger>
              <div class="select-dropdown">
                <span>{{ selectedPeriod }}</span>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="6 9 12 15 18 9"/>
                </svg>
              </div>
            </template>
            <div class="period-menu">
              <button 
                v-for="period in periods" 
                :key="period"
                class="period-item"
                :class="{ active: selectedPeriod === period }"
                @click="selectPeriod(period)"
              >
                {{ period }}
              </button>
            </div>
          </Dropdown>
        </div>
        <BarChart :data="chartData" />
      </div>

      <!-- Recent Sales -->
      <div class="panel animate-fade-in stagger-2">
        <div class="panel-header">
          <h3 class="panel-title">Recent Sales</h3>
          <router-link to="/orders" class="panel-action">View All</router-link>
        </div>
        <RecentSales :sales="recentSalesData" />
      </div>
    </div>

    <!-- Quick Actions -->
    <div class="quick-actions">
      <h3 class="section-title">Quick Actions</h3>
      <div class="actions-grid">
        <router-link to="/orders" class="action-card">
          <div class="action-icon orders">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
              <line x1="3" y1="6" x2="21" y2="6"/>
              <path d="M16 10a4 4 0 0 1-8 0"/>
            </svg>
          </div>
          <span>View Orders</span>
        </router-link>
        <router-link to="/products" class="action-card">
          <div class="action-icon products">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
            </svg>
          </div>
          <span>Add Product</span>
        </router-link>
        <router-link to="/customers" class="action-card">
          <div class="action-icon customers">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
              <circle cx="9" cy="7" r="4"/>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
              <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
            </svg>
          </div>
          <span>New Customer</span>
        </router-link>
        <router-link to="/analytics" class="action-card">
          <div class="action-icon analytics">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="20" x2="18" y2="10"/>
              <line x1="12" y1="20" x2="12" y2="4"/>
              <line x1="6" y1="20" x2="6" y2="14"/>
            </svg>
          </div>
          <span>View Analytics</span>
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import StatCard from '../components/StatCard.vue'
import BarChart from '../components/BarChart.vue'
import RecentSales from '../components/RecentSales.vue'
import Toast from '../components/Toast.vue'
import Dropdown from '../components/Dropdown.vue'
import { useStore } from '../store'

const router = useRouter()
const store = useStore()
const searchQuery = ref('')
const selectedPeriod = ref('Last 6 Months')
const periods = ['Last 7 Days', 'Last 30 Days', 'Last 3 Months', 'Last 6 Months', 'Last Year']

// Icons
const dollarIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
  <line x1="12" y1="1" x2="12" y2="23"/>
  <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
</svg>`

const usersIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
  <circle cx="9" cy="7" r="4"/>
  <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
  <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
</svg>`

const creditCardIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
  <rect x="1" y="4" width="22" height="16" rx="2" ry="2"/>
  <line x1="1" y1="10" x2="23" y2="10"/>
</svg>`

const activityIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
  <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
</svg>`

// Computed
const totalRevenue = computed(() => {
  return store.orders.items.reduce((sum, o) => sum + o.total, 0)
})

const chartData = computed(() => {
  // Generate different data based on period
  const baseData = [
    { label: 'Jan', value: 65 },
    { label: 'Feb', value: 45 },
    { label: 'Mar', value: 75 },
    { label: 'Apr', value: 50 },
    { label: 'May', value: 85 },
    { label: 'Jun', value: 60 },
    { label: 'Jul', value: 40 },
    { label: 'Aug', value: 55 },
    { label: 'Sep', value: 70 },
    { label: 'Oct', value: 45 },
    { label: 'Nov', value: 80 },
    { label: 'Dec', value: 35 }
  ]
  
  if (selectedPeriod.value === 'Last 7 Days') {
    return [
      { label: 'Mon', value: 45 },
      { label: 'Tue', value: 62 },
      { label: 'Wed', value: 55 },
      { label: 'Thu', value: 78 },
      { label: 'Fri', value: 85 },
      { label: 'Sat', value: 42 },
      { label: 'Sun', value: 38 }
    ]
  }
  
  if (selectedPeriod.value === 'Last 30 Days') {
    return baseData.slice(-4).map((d, i) => ({ ...d, label: `Week ${i + 1}` }))
  }
  
  if (selectedPeriod.value === 'Last 3 Months') {
    return baseData.slice(-3)
  }
  
  if (selectedPeriod.value === 'Last 6 Months') {
    return baseData.slice(-6)
  }
  
  return baseData
})

const recentSalesData = computed(() => {
  return store.orders.items.slice(0, 5).map(order => ({
    name: order.customer.name,
    email: order.customer.name.toLowerCase().replace(' ', '.') + '@email.com',
    amount: order.total,
    avatar: order.customer.avatar
  }))
})

// Methods
const selectPeriod = (period) => {
  selectedPeriod.value = period
}

const handleSearch = () => {
  if (searchQuery.value.trim()) {
    store.showToast('Search', `Searching for "${searchQuery.value}"...`, 'info')
    // Could navigate to a search results page
  }
}

const handleNotificationClick = (notification) => {
  store.markNotificationRead(notification.id)
  if (notification.type === 'order') {
    router.push('/orders')
  } else if (notification.type === 'warning') {
    router.push('/products')
  }
}

const handleLogout = () => {
  store.showToast('Logged Out', 'You have been successfully logged out', 'success')
  // In a real app, this would handle actual logout logic
}
</script>

<style scoped>
.user-avatar {
  width: 40px;
  height: 40px;
  border-radius: var(--radius-full);
  overflow: hidden;
  cursor: pointer;
  border: 2px solid transparent;
  transition: border-color var(--transition-fast);
}

.user-avatar:hover {
  border-color: var(--color-accent-primary);
}

.user-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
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

.notification-footer {
  padding: var(--spacing-md);
  border-top: 1px solid var(--color-border-light);
  text-align: center;
}

.view-all-link {
  font-size: 0.85rem;
  color: var(--color-accent-primary);
}

/* User Menu */
.user-menu {
  min-width: 200px;
}

.user-menu-header {
  display: flex;
  flex-direction: column;
  padding: var(--spacing-md);
}

.user-name {
  font-weight: 600;
  color: var(--color-text-primary);
}

.user-email {
  font-size: 0.8rem;
  color: var(--color-text-muted);
}

.user-menu-divider {
  height: 1px;
  background-color: var(--color-border-light);
  margin: var(--spacing-xs) 0;
}

.user-menu-item {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  padding: var(--spacing-sm) var(--spacing-md);
  font-size: 0.85rem;
  color: var(--color-text-secondary);
  transition: all var(--transition-fast);
  width: 100%;
  text-align: left;
}

.user-menu-item:hover {
  background-color: var(--color-bg-hover);
  color: var(--color-text-primary);
}

/* Period Menu */
.period-menu {
  display: flex;
  flex-direction: column;
  min-width: 150px;
}

.period-item {
  padding: var(--spacing-sm) var(--spacing-md);
  font-size: 0.85rem;
  color: var(--color-text-secondary);
  transition: all var(--transition-fast);
  text-align: left;
}

.period-item:hover {
  background-color: var(--color-bg-hover);
  color: var(--color-text-primary);
}

.period-item.active {
  color: var(--color-accent-primary);
  background-color: var(--color-accent-light);
}

/* Quick Actions */
.quick-actions {
  margin-top: var(--spacing-xl);
}

.section-title {
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--color-text-primary);
  margin-bottom: var(--spacing-md);
}

.actions-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--spacing-md);
}

.action-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--spacing-md);
  padding: var(--spacing-lg);
  background-color: var(--color-bg-secondary);
  border-radius: var(--radius-lg);
  border: 1px solid var(--color-border-light);
  transition: all var(--transition-fast);
  cursor: pointer;
}

.action-card:hover {
  transform: translateY(-4px);
  border-color: var(--color-accent-primary);
  box-shadow: var(--shadow-md);
}

.action-icon {
  width: 56px;
  height: 56px;
  border-radius: var(--radius-full);
  display: flex;
  align-items: center;
  justify-content: center;
}

.action-icon.orders { background-color: var(--color-info-bg); color: var(--color-info); }
.action-icon.products { background-color: var(--color-success-bg); color: var(--color-success); }
.action-icon.customers { background-color: var(--color-accent-light); color: var(--color-accent-primary); }
.action-icon.analytics { background-color: var(--color-warning-bg); color: var(--color-warning); }

.action-card span {
  font-size: 0.9rem;
  font-weight: 500;
  color: var(--color-text-primary);
}

@media (max-width: 900px) {
  .actions-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 500px) {
  .actions-grid {
    grid-template-columns: 1fr;
  }
}
</style>
