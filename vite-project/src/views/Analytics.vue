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
      <h1 class="page-title">Analytics</h1>
      <div class="header-actions">
        <!-- Date Range Picker -->
        <Dropdown position="bottom-right">
          <template #trigger>
            <button class="btn btn-secondary">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                <line x1="16" y1="2" x2="16" y2="6"/>
                <line x1="8" y1="2" x2="8" y2="6"/>
                <line x1="3" y1="10" x2="21" y2="10"/>
              </svg>
              {{ selectedDateRange }}
            </button>
          </template>
          <div class="date-range-menu">
            <button 
              v-for="range in dateRanges" 
              :key="range"
              class="date-range-item"
              :class="{ active: selectedDateRange === range }"
              @click="selectDateRange(range)"
            >
              {{ range }}
            </button>
          </div>
        </Dropdown>
        <button class="btn btn-secondary" @click="refreshData">
          <svg :class="{ 'spin': isRefreshing }" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="23 4 23 10 17 10"/>
            <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>
          </svg>
          Refresh
        </button>
        <button class="btn btn-primary" @click="exportAnalytics">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
            <polyline points="7 10 12 15 17 10"/>
            <line x1="12" y1="15" x2="12" y2="3"/>
          </svg>
          Download Report
        </button>
      </div>
    </header>

    <!-- KPI Cards -->
    <div class="stats-grid">
      <StatCard 
        title="Total Revenue" 
        :value="'$' + kpis.revenue.toLocaleString()" 
        :change="kpis.revenueChange"
        :isPositive="true"
        :stagger="1"
      />
      <StatCard 
        title="Conversion Rate" 
        :value="kpis.conversionRate + '%'" 
        :change="kpis.conversionChange"
        :isPositive="true"
        :stagger="2"
      />
      <StatCard 
        title="Avg. Order Value" 
        :value="'$' + kpis.avgOrderValue.toFixed(2)" 
        :change="kpis.aovChange"
        :isPositive="true"
        :stagger="3"
      />
      <StatCard 
        title="Bounce Rate" 
        :value="kpis.bounceRate + '%'" 
        :change="kpis.bounceChange"
        :isPositive="false"
        :stagger="4"
      />
    </div>

    <!-- Charts Row -->
    <div class="charts-row">
      <!-- Revenue Chart -->
      <div class="panel chart-panel animate-fade-in">
        <div class="panel-header">
          <h3 class="panel-title">Revenue Overview</h3>
          <div class="chart-tabs">
            <button 
              v-for="tab in chartTabs" 
              :key="tab"
              class="chart-tab"
              :class="{ active: activeChartTab === tab }"
              @click="activeChartTab = tab"
            >
              {{ tab }}
            </button>
          </div>
        </div>
        <BarChart :data="currentChartData" />
      </div>

      <!-- Traffic Sources -->
      <div class="panel traffic-panel animate-fade-in stagger-2">
        <div class="panel-header">
          <h3 class="panel-title">Traffic Sources</h3>
        </div>
        <div class="traffic-list">
          <div v-for="source in trafficSources" :key="source.name" class="traffic-item">
            <div class="traffic-info">
              <div class="traffic-icon" :style="{ backgroundColor: source.color + '20', color: source.color }">
                <component :is="source.icon" />
              </div>
              <div class="traffic-details">
                <span class="traffic-name">{{ source.name }}</span>
                <span class="traffic-visits">{{ source.visits.toLocaleString() }} visits</span>
              </div>
            </div>
            <div class="traffic-bar-wrapper">
              <div class="traffic-bar">
                <div 
                  class="traffic-bar-fill" 
                  :style="{ width: source.percent + '%', backgroundColor: source.color }"
                ></div>
              </div>
              <span class="traffic-percent">{{ source.percent }}%</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Additional Analytics -->
    <div class="analytics-grid">
      <!-- Top Products -->
      <div class="panel animate-fade-in stagger-3">
        <div class="panel-header">
          <h3 class="panel-title">Top Products</h3>
          <router-link to="/products" class="panel-action">View All</router-link>
        </div>
        <div class="top-products-list">
          <div v-for="(product, index) in topProducts" :key="product.id" class="top-product-item">
            <span class="product-rank">#{{ index + 1 }}</span>
            <div class="product-image">
              <img :src="product.image" :alt="product.name" />
            </div>
            <div class="product-details">
              <span class="product-name">{{ product.name }}</span>
              <span class="product-category">{{ product.category }}</span>
            </div>
            <div class="product-stats">
              <span class="product-sales">{{ product.sales }} sold</span>
              <span class="product-revenue">${{ product.revenue.toLocaleString() }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Recent Activity -->
      <div class="panel animate-fade-in stagger-4">
        <div class="panel-header">
          <h3 class="panel-title">Recent Signups</h3>
          <router-link to="/customers" class="panel-action">View All</router-link>
        </div>
        <RecentSales :sales="recentSignups" />
      </div>

      <!-- Performance Metrics -->
      <div class="panel animate-fade-in stagger-5">
        <div class="panel-header">
          <h3 class="panel-title">Performance Metrics</h3>
        </div>
        <div class="metrics-list">
          <div v-for="metric in performanceMetrics" :key="metric.name" class="metric-item">
            <div class="metric-header">
              <span class="metric-name">{{ metric.name }}</span>
              <span class="metric-value" :class="{ positive: metric.isPositive, negative: !metric.isPositive }">
                {{ metric.change }}
              </span>
            </div>
            <div class="metric-bar">
              <div 
                class="metric-bar-fill" 
                :style="{ width: metric.percent + '%' }"
                :class="{ positive: metric.isPositive, negative: !metric.isPositive }"
              ></div>
            </div>
            <span class="metric-description">{{ metric.description }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, h } from 'vue'
import StatCard from '../components/StatCard.vue'
import BarChart from '../components/BarChart.vue'
import RecentSales from '../components/RecentSales.vue'
import Toast from '../components/Toast.vue'
import Dropdown from '../components/Dropdown.vue'
import { useStore } from '../store'

const store = useStore()

// Date Range
const dateRanges = ['Last 7 Days', 'Last 30 Days', 'Last 3 Months', 'Last 6 Months', 'Last Year']
const selectedDateRange = ref('Last 30 Days')
const isRefreshing = ref(false)

// Chart Tabs
const chartTabs = ['Revenue', 'Orders', 'Visitors']
const activeChartTab = ref('Revenue')

// KPIs
const kpis = ref({
  revenue: 125847,
  revenueChange: '+12.5% from last period',
  conversionRate: 3.24,
  conversionChange: '+0.8% from last period',
  avgOrderValue: 127.50,
  aovChange: '+5.2% from last period',
  bounceRate: 42.3,
  bounceChange: '-2.1% from last period'
})

// Chart Data
const revenueData = [
  { label: 'Week 1', value: 45000 },
  { label: 'Week 2', value: 52000 },
  { label: 'Week 3', value: 48000 },
  { label: 'Week 4', value: 61000 }
]

const ordersData = [
  { label: 'Week 1', value: 234 },
  { label: 'Week 2', value: 289 },
  { label: 'Week 3', value: 265 },
  { label: 'Week 4', value: 324 }
]

const visitorsData = [
  { label: 'Week 1', value: 12500 },
  { label: 'Week 2', value: 14200 },
  { label: 'Week 3', value: 13800 },
  { label: 'Week 4', value: 16400 }
]

const currentChartData = computed(() => {
  switch (activeChartTab.value) {
    case 'Revenue': return revenueData
    case 'Orders': return ordersData
    case 'Visitors': return visitorsData
    default: return revenueData
  }
})

// Traffic Sources with icon components
const SearchIcon = {
  render: () => h('svg', { 
    width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2
  }, [
    h('circle', { cx: 11, cy: 11, r: 8 }),
    h('line', { x1: 21, y1: 21, x2: 16.65, y2: 16.65 })
  ])
}

const ShareIcon = {
  render: () => h('svg', { 
    width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2
  }, [
    h('circle', { cx: 18, cy: 5, r: 3 }),
    h('circle', { cx: 6, cy: 12, r: 3 }),
    h('circle', { cx: 18, cy: 19, r: 3 }),
    h('line', { x1: 8.59, y1: 13.51, x2: 15.42, y2: 17.49 }),
    h('line', { x1: 15.41, y1: 6.51, x2: 8.59, y2: 10.49 })
  ])
}

const LinkIcon = {
  render: () => h('svg', { 
    width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2
  }, [
    h('path', { d: 'M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71' }),
    h('path', { d: 'M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71' })
  ])
}

const MailIcon = {
  render: () => h('svg', { 
    width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2
  }, [
    h('path', { d: 'M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z' }),
    h('polyline', { points: '22,6 12,13 2,6' })
  ])
}

const trafficSources = ref([
  { name: 'Organic Search', visits: 45230, percent: 42, color: '#10b981', icon: SearchIcon },
  { name: 'Social Media', visits: 28540, percent: 26, color: '#8b5cf6', icon: ShareIcon },
  { name: 'Direct Traffic', visits: 21340, percent: 20, color: '#3b82f6', icon: LinkIcon },
  { name: 'Email Campaign', visits: 12890, percent: 12, color: '#f59e0b', icon: MailIcon }
])

// Top Products
const topProducts = computed(() => [
  { id: 1, name: 'Wireless Headphones', category: 'Electronics', sales: 1234, revenue: 184466, image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=80&h=80&fit=crop' },
  { id: 2, name: 'Smart Watch Pro', category: 'Electronics', sales: 856, revenue: 256488, image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=80&h=80&fit=crop' },
  { id: 3, name: 'Leather Backpack', category: 'Accessories', sales: 654, revenue: 58806, image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=80&h=80&fit=crop' },
  { id: 4, name: 'Running Shoes', category: 'Footwear', sales: 543, revenue: 70557, image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=80&h=80&fit=crop' }
])

// Recent Signups
const recentSignups = computed(() => 
  store.customers.items.slice(0, 5).map(customer => ({
    name: customer.name,
    email: customer.email,
    amount: customer.orders,
    avatar: customer.avatar
  }))
)

// Performance Metrics
const performanceMetrics = ref([
  { name: 'Page Load Time', change: '-15%', percent: 85, isPositive: true, description: 'Average: 1.2s' },
  { name: 'Server Response Time', change: '-8%', percent: 92, isPositive: true, description: 'Average: 180ms' },
  { name: 'Error Rate', change: '+2%', percent: 12, isPositive: false, description: '0.12% of requests' },
  { name: 'User Satisfaction', change: '+5%', percent: 89, isPositive: true, description: 'Based on surveys' }
])

// Methods
const selectDateRange = (range) => {
  selectedDateRange.value = range
  refreshData()
}

const refreshData = async () => {
  isRefreshing.value = true
  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 1500))
  isRefreshing.value = false
  store.showToast('Data Refreshed', 'Analytics data has been updated', 'success')
}

const exportAnalytics = () => {
  const exportData = {
    dateRange: selectedDateRange.value,
    kpis: kpis.value,
    trafficSources: trafficSources.value.map(s => ({
      name: s.name,
      visits: s.visits,
      percent: s.percent
    })),
    topProducts: topProducts.value,
    exportedAt: new Date().toISOString()
  }
  
  const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `analytics-report-${new Date().toISOString().slice(0, 10)}.json`
  link.click()
  
  store.showToast('Report Downloaded', 'Analytics report has been exported', 'success')
}
</script>

<style scoped>
.charts-row {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: var(--spacing-lg);
  margin-bottom: var(--spacing-lg);
}

.chart-panel {
  padding: var(--spacing-lg);
}

.chart-tabs {
  display: flex;
  gap: var(--spacing-xs);
  background-color: var(--color-bg-tertiary);
  border-radius: var(--radius-md);
  padding: var(--spacing-xs);
}

.chart-tab {
  padding: var(--spacing-xs) var(--spacing-md);
  font-size: 0.8rem;
  color: var(--color-text-secondary);
  border-radius: var(--radius-sm);
  transition: all var(--transition-fast);
}

.chart-tab:hover {
  color: var(--color-text-primary);
}

.chart-tab.active {
  background-color: var(--color-bg-secondary);
  color: var(--color-text-primary);
}

.traffic-panel {
  padding: var(--spacing-lg);
}

.traffic-list {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
}

.traffic-item {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}

.traffic-info {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
}

.traffic-icon {
  width: 32px;
  height: 32px;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
}

.traffic-details {
  display: flex;
  flex-direction: column;
}

.traffic-name {
  font-size: 0.9rem;
  font-weight: 500;
  color: var(--color-text-primary);
}

.traffic-visits {
  font-size: 0.75rem;
  color: var(--color-text-muted);
}

.traffic-bar-wrapper {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
}

.traffic-bar {
  flex: 1;
  height: 6px;
  background-color: var(--color-bg-tertiary);
  border-radius: var(--radius-full);
  overflow: hidden;
}

.traffic-bar-fill {
  height: 100%;
  border-radius: var(--radius-full);
  transition: width 0.5s ease;
}

.traffic-percent {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--color-text-primary);
  min-width: 40px;
  text-align: right;
}

.analytics-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--spacing-lg);
}

/* Top Products */
.top-products-list {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
  padding: var(--spacing-md);
}

.top-product-item {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  padding: var(--spacing-sm);
  background-color: var(--color-bg-tertiary);
  border-radius: var(--radius-md);
}

.product-rank {
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--color-accent-primary);
  min-width: 24px;
}

.product-image {
  width: 40px;
  height: 40px;
  border-radius: var(--radius-sm);
  overflow: hidden;
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.product-details {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.product-name {
  font-size: 0.85rem;
  font-weight: 500;
  color: var(--color-text-primary);
}

.product-category {
  font-size: 0.7rem;
  color: var(--color-text-muted);
}

.product-stats {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.product-sales {
  font-size: 0.75rem;
  color: var(--color-text-muted);
}

.product-revenue {
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--color-accent-primary);
}

/* Metrics */
.metrics-list {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-lg);
  padding: var(--spacing-md);
}

.metric-item {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xs);
}

.metric-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.metric-name {
  font-size: 0.85rem;
  color: var(--color-text-primary);
}

.metric-value {
  font-size: 0.8rem;
  font-weight: 600;
}

.metric-value.positive { color: var(--color-success); }
.metric-value.negative { color: var(--color-danger); }

.metric-bar {
  height: 6px;
  background-color: var(--color-bg-tertiary);
  border-radius: var(--radius-full);
  overflow: hidden;
}

.metric-bar-fill {
  height: 100%;
  border-radius: var(--radius-full);
  transition: width 0.5s ease;
}

.metric-bar-fill.positive { background-color: var(--color-success); }
.metric-bar-fill.negative { background-color: var(--color-danger); }

.metric-description {
  font-size: 0.7rem;
  color: var(--color-text-muted);
}

/* Date Range Menu */
.date-range-menu {
  display: flex;
  flex-direction: column;
  min-width: 150px;
}

.date-range-item {
  padding: var(--spacing-sm) var(--spacing-md);
  font-size: 0.85rem;
  color: var(--color-text-secondary);
  transition: all var(--transition-fast);
  text-align: left;
}

.date-range-item:hover {
  background-color: var(--color-bg-hover);
  color: var(--color-text-primary);
}

.date-range-item.active {
  color: var(--color-accent-primary);
  background-color: var(--color-accent-light);
}

/* Spinner */
.spin {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

@media (max-width: 1100px) {
  .charts-row {
    grid-template-columns: 1fr;
  }

  .analytics-grid {
    grid-template-columns: 1fr;
  }
}
</style>
