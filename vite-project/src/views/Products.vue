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
      <h1 class="page-title">Products</h1>
      <div class="header-actions">
        <div class="search-bar">
          <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="8"/>
            <line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input type="text" placeholder="Search products..." v-model="searchQuery" />
        </div>
        <Dropdown position="bottom-right">
          <template #trigger>
            <button class="btn btn-secondary">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>
              </svg>
              Filter
            </button>
          </template>
          <div class="filter-dropdown">
            <div class="filter-item">
              <label>Category</label>
              <select v-model="categoryFilter" class="form-select">
                <option value="">All Categories</option>
                <option v-for="cat in categories" :key="cat" :value="cat">{{ cat }}</option>
              </select>
            </div>
            <div class="filter-item">
              <label>Status</label>
              <select v-model="statusFilter" class="form-select">
                <option value="">All Status</option>
                <option value="Active">In Stock</option>
                <option value="Low">Low Stock</option>
                <option value="Out">Out of Stock</option>
              </select>
            </div>
          </div>
        </Dropdown>
        <button class="btn btn-primary" @click="openAddModal">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="12" y1="5" x2="12" y2="19"/>
            <line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          Add Product
        </button>
      </div>
    </header>

    <!-- Stats Cards -->
    <div class="stats-grid">
      <StatCard 
        title="Total Products" 
        :value="totalProducts.toString()" 
        change="+24 this month"
        :isPositive="true"
        :stagger="1"
      />
      <StatCard 
        title="In Stock" 
        :value="inStockCount.toString()" 
        :change="`${inStockPercent}% availability`"
        :isPositive="true"
        :stagger="2"
      />
      <StatCard 
        title="Low Stock" 
        :value="lowStockCount.toString()" 
        change="Needs restock"
        :isPositive="false"
        :stagger="3"
      />
      <StatCard 
        title="Out of Stock" 
        :value="outOfStockCount.toString()" 
        :change="`${outOfStockPercent}% of total`"
        :isPositive="false"
        :stagger="4"
      />
    </div>

    <!-- Products Grid -->
    <div class="products-grid">
      <div v-for="product in filteredProducts" :key="product.id" class="product-card animate-fade-in">
        <div class="product-image">
          <img :src="product.image" :alt="product.name" />
          <span class="product-badge" :class="product.status.toLowerCase()">{{ getStatusLabel(product.status) }}</span>
          <div class="product-overlay">
            <button class="overlay-btn" @click="viewProduct(product)" title="View">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                <circle cx="12" cy="12" r="3"/>
              </svg>
            </button>
            <button class="overlay-btn" @click="openEditModal(product)" title="Edit">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
              </svg>
            </button>
            <button class="overlay-btn danger" @click="openDeleteModal(product)" title="Delete">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="3 6 5 6 21 6"/>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
              </svg>
            </button>
          </div>
        </div>
        <div class="product-info">
          <h4 class="product-name">{{ product.name }}</h4>
          <p class="product-category">{{ product.category }}</p>
          <div class="product-footer">
            <span class="product-price">${{ product.price.toFixed(2) }}</span>
            <span class="product-stock" :class="{ 'low-stock': product.stock < 20 }">
              {{ product.stock }} in stock
            </span>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div v-if="filteredProducts.length === 0" class="empty-state">
        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1">
          <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
        </svg>
        <h3>No products found</h3>
        <p>Try adjusting your search or filter criteria</p>
      </div>
    </div>

    <!-- Add/Edit Product Modal -->
    <Modal :isOpen="showProductModal" :title="editingProduct ? 'Edit Product' : 'Add Product'" @close="closeProductModal">
      <form @submit.prevent="saveProduct" class="product-form">
        <div class="form-group">
          <label>Product Name *</label>
          <input type="text" v-model="productForm.name" class="form-input" required placeholder="Enter product name" />
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Category *</label>
            <select v-model="productForm.category" class="form-select" required>
              <option value="">Select category</option>
              <option v-for="cat in categories" :key="cat" :value="cat">{{ cat }}</option>
            </select>
          </div>
          <div class="form-group">
            <label>Price *</label>
            <input type="number" v-model.number="productForm.price" class="form-input" required min="0" step="0.01" placeholder="0.00" />
          </div>
        </div>
        <div class="form-group">
          <label>Stock Quantity *</label>
          <input type="number" v-model.number="productForm.stock" class="form-input" required min="0" placeholder="0" />
        </div>
        <div class="form-group">
          <label>Image URL</label>
          <input type="url" v-model="productForm.image" class="form-input" placeholder="https://example.com/image.jpg" />
        </div>
        <div v-if="productForm.image" class="image-preview">
          <img :src="productForm.image" alt="Preview" @error="handleImageError" />
        </div>
      </form>
      <template #footer>
        <button type="button" class="btn btn-secondary" @click="closeProductModal">Cancel</button>
        <button type="button" class="btn btn-primary" @click="saveProduct">
          {{ editingProduct ? 'Update Product' : 'Add Product' }}
        </button>
      </template>
    </Modal>

    <!-- View Product Modal -->
    <Modal :isOpen="showViewModal" title="Product Details" size="md" @close="showViewModal = false">
      <div v-if="viewingProduct" class="product-details">
        <div class="product-detail-image">
          <img :src="viewingProduct.image" :alt="viewingProduct.name" />
        </div>
        <div class="product-detail-info">
          <div class="detail-row">
            <span class="detail-label">Name</span>
            <span class="detail-value">{{ viewingProduct.name }}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Category</span>
            <span class="detail-value">{{ viewingProduct.category }}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Price</span>
            <span class="detail-value text-accent">${{ viewingProduct.price.toFixed(2) }}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Stock</span>
            <span class="detail-value">{{ viewingProduct.stock }} units</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Status</span>
            <span class="product-badge" :class="viewingProduct.status.toLowerCase()">
              {{ getStatusLabel(viewingProduct.status) }}
            </span>
          </div>
        </div>
      </div>
      <template #footer>
        <button class="btn btn-secondary" @click="showViewModal = false">Close</button>
        <button class="btn btn-primary" @click="editFromView">Edit Product</button>
      </template>
    </Modal>

    <!-- Delete Confirmation Modal -->
    <Modal :isOpen="showDeleteModal" title="Delete Product" size="sm" @close="showDeleteModal = false">
      <ConfirmDialog 
        title="Delete this product?"
        :message="`${deletingProduct?.name} will be permanently removed. This action cannot be undone.`"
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
import Modal from '../components/Modal.vue'
import Toast from '../components/Toast.vue'
import Dropdown from '../components/Dropdown.vue'
import ConfirmDialog from '../components/ConfirmDialog.vue'
import { useStore } from '../store'

const store = useStore()
const searchQuery = ref('')
const categoryFilter = ref('')
const statusFilter = ref('')

// Modals State
const showProductModal = ref(false)
const showViewModal = ref(false)
const showDeleteModal = ref(false)
const editingProduct = ref(null)
const viewingProduct = ref(null)
const deletingProduct = ref(null)

// Categories
const categories = ['Electronics', 'Accessories', 'Footwear', 'Home', 'Clothing', 'Sports']

// Form State
const productForm = reactive({
  name: '',
  category: '',
  price: 0,
  stock: 0,
  image: ''
})

// Computed
const filteredProducts = computed(() => {
  let products = store.products.items
  
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    products = products.filter(p => 
      p.name.toLowerCase().includes(query) ||
      p.category.toLowerCase().includes(query)
    )
  }
  
  if (categoryFilter.value) {
    products = products.filter(p => p.category === categoryFilter.value)
  }
  
  if (statusFilter.value) {
    products = products.filter(p => p.status === statusFilter.value)
  }
  
  return products
})

const totalProducts = computed(() => store.products.items.length)
const inStockCount = computed(() => store.products.items.filter(p => p.status === 'Active').length)
const lowStockCount = computed(() => store.products.items.filter(p => p.status === 'Low').length)
const outOfStockCount = computed(() => store.products.items.filter(p => p.status === 'Out').length)
const inStockPercent = computed(() => totalProducts.value ? Math.round((inStockCount.value / totalProducts.value) * 100) : 0)
const outOfStockPercent = computed(() => totalProducts.value ? Math.round((outOfStockCount.value / totalProducts.value) * 100) : 0)

// Methods
const getStatusLabel = (status) => {
  switch (status) {
    case 'Active': return 'In Stock'
    case 'Low': return 'Low Stock'
    case 'Out': return 'Out of Stock'
    default: return status
  }
}

const openAddModal = () => {
  editingProduct.value = null
  resetForm()
  showProductModal.value = true
}

const openEditModal = (product) => {
  editingProduct.value = product
  productForm.name = product.name
  productForm.category = product.category
  productForm.price = product.price
  productForm.stock = product.stock
  productForm.image = product.image
  showProductModal.value = true
}

const closeProductModal = () => {
  showProductModal.value = false
  editingProduct.value = null
  resetForm()
}

const resetForm = () => {
  productForm.name = ''
  productForm.category = ''
  productForm.price = 0
  productForm.stock = 0
  productForm.image = ''
}

const handleImageError = (e) => {
  e.target.style.display = 'none'
}

const saveProduct = () => {
  if (!productForm.name || !productForm.category || productForm.price < 0) {
    store.showToast('Validation Error', 'Please fill in all required fields', 'error')
    return
  }

  const defaultImage = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300&h=300&fit=crop'

  if (editingProduct.value) {
    store.updateProduct(editingProduct.value.id, {
      name: productForm.name,
      category: productForm.category,
      price: productForm.price,
      stock: productForm.stock,
      image: productForm.image || defaultImage
    })
  } else {
    store.addProduct({
      name: productForm.name,
      category: productForm.category,
      price: productForm.price,
      stock: productForm.stock,
      image: productForm.image || defaultImage
    })
  }
  closeProductModal()
}

const viewProduct = (product) => {
  viewingProduct.value = product
  showViewModal.value = true
}

const editFromView = () => {
  showViewModal.value = false
  openEditModal(viewingProduct.value)
}

const openDeleteModal = (product) => {
  deletingProduct.value = product
  showDeleteModal.value = true
}

const confirmDelete = () => {
  store.deleteProduct(deletingProduct.value.id)
  showDeleteModal.value = false
  deletingProduct.value = null
}
</script>

<style scoped>
.products-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: var(--spacing-lg);
}

.product-card {
  background-color: var(--color-bg-secondary);
  border-radius: var(--radius-lg);
  overflow: hidden;
  border: 1px solid var(--color-border-light);
  transition: transform var(--transition-fast), box-shadow var(--transition-fast);
}

.product-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-lg);
}

.product-image {
  position: relative;
  height: 200px;
  overflow: hidden;
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform var(--transition-normal);
}

.product-card:hover .product-image img {
  transform: scale(1.05);
}

.product-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--spacing-md);
  opacity: 0;
  transition: opacity var(--transition-fast);
}

.product-card:hover .product-overlay {
  opacity: 1;
}

.overlay-btn {
  width: 40px;
  height: 40px;
  border-radius: var(--radius-full);
  background-color: var(--color-bg-secondary);
  color: var(--color-text-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all var(--transition-fast);
}

.overlay-btn:hover {
  background-color: var(--color-accent-primary);
  color: var(--color-bg-primary);
}

.overlay-btn.danger:hover {
  background-color: var(--color-danger);
}

.product-badge {
  position: absolute;
  top: var(--spacing-sm);
  right: var(--spacing-sm);
  padding: var(--spacing-xs) var(--spacing-sm);
  border-radius: var(--radius-full);
  font-size: 0.7rem;
  font-weight: 600;
  text-transform: uppercase;
}

.product-badge.active {
  background-color: var(--color-success-bg);
  color: var(--color-success);
}

.product-badge.low {
  background-color: var(--color-warning-bg);
  color: var(--color-warning);
}

.product-badge.out {
  background-color: var(--color-danger-bg);
  color: var(--color-danger);
}

.product-info {
  padding: var(--spacing-md);
}

.product-name {
  font-size: 1rem;
  font-weight: 600;
  color: var(--color-text-primary);
  margin-bottom: var(--spacing-xs);
}

.product-category {
  font-size: 0.8rem;
  color: var(--color-text-muted);
  margin-bottom: var(--spacing-md);
}

.product-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.product-price {
  font-size: 1.125rem;
  font-weight: 700;
  color: var(--color-accent-primary);
}

.product-stock {
  font-size: 0.75rem;
  color: var(--color-text-secondary);
}

.product-stock.low-stock {
  color: var(--color-warning);
}

.empty-state {
  grid-column: 1 / -1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: var(--spacing-2xl);
  color: var(--color-text-muted);
  text-align: center;
}

.empty-state h3 {
  margin-top: var(--spacing-md);
  color: var(--color-text-primary);
}

.empty-state p {
  font-size: 0.9rem;
}

.product-form {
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

.image-preview {
  width: 100%;
  height: 150px;
  border-radius: var(--radius-md);
  overflow: hidden;
  border: 1px solid var(--color-border);
}

.image-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.product-details {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-lg);
}

.product-detail-image {
  width: 100%;
  height: 200px;
  border-radius: var(--radius-md);
  overflow: hidden;
}

.product-detail-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.product-detail-info {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
}

.detail-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--spacing-sm) 0;
  border-bottom: 1px solid var(--color-border-light);
}

.detail-label {
  font-size: 0.85rem;
  color: var(--color-text-muted);
}

.detail-value {
  font-weight: 500;
  color: var(--color-text-primary);
}

.filter-dropdown {
  padding: var(--spacing-md);
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
  min-width: 200px;
}

.filter-item {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xs);
}

.filter-item label {
  font-size: 0.75rem;
  color: var(--color-text-secondary);
}
</style>
