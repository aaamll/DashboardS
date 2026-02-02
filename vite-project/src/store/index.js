import { reactive, readonly } from 'vue'

const API_URL = 'http://localhost:5000/api'

// Central State
const state = reactive({
    orders: [],
    products: [],
    customers: [],
    notifications: [
        { id: 1, title: 'New order received', message: 'Order #1025 from Emma Wilson', time: '2 min ago', read: false, type: 'order' },
        { id: 2, title: 'Low stock alert', message: 'Running Shoes is running low', time: '15 min ago', read: false, type: 'warning' }
    ],
    unreadCount: 2,
    toast: {
        show: false,
        title: '',
        message: '',
        type: 'info'
    },
    loading: false
})

// Actions
export const useStore = () => {
    const showToast = (title, message = '', type = 'info') => {
        state.toast.title = title
        state.toast.message = message
        state.toast.type = type
        state.toast.show = true
    }

    const hideToast = () => {
        state.toast.show = false
    }

    // Generic fetch wrapper
    const apiFetch = async (endpoint, options = {}) => {
        state.loading = true
        try {
            const response = await fetch(`${API_URL}${endpoint}`, {
                ...options,
                headers: {
                    'Content-Type': 'application/json',
                    ...options.headers
                }
            })
            if (!response.ok) throw new Error('Network response was not ok')
            return await response.json()
        } catch (error) {
            showToast('Error', error.message, 'error')
            console.error('API Error:', error)
            return null
        } finally {
            state.loading = false
        }
    }

    // --- Orders Actions ---
    const fetchOrders = async () => {
        const data = await apiFetch('/orders')
        if (data) state.orders = data
    }

    const addOrder = async (order) => {
        const orderNumber = (parseInt(state.orders[0]?.orderNumber || '1020') + 1).toString()
        const data = await apiFetch('/orders', {
            method: 'POST',
            body: JSON.stringify({ ...order, orderNumber })
        })
        if (data) {
            state.orders.unshift(data)
            showToast('Order Created', `Order #${data.orderNumber} created`, 'success')
        }
    }

    const updateOrder = async (id, updates) => {
        const data = await apiFetch(`/orders/${id}`, {
            method: 'PUT',
            body: JSON.stringify(updates)
        })
        if (data) {
            const index = state.orders.findIndex(o => o._id === id)
            if (index !== -1) state.orders[index] = data
            showToast('Order Updated', 'Changes saved successfully', 'success')
        }
    }

    const deleteOrder = async (id) => {
        const data = await apiFetch(`/orders/${id}`, { method: 'DELETE' })
        if (data) {
            state.orders = state.orders.filter(o => o._id !== id)
            showToast('Order Deleted', 'Order removed from records', 'success')
        }
    }

    // --- Products Actions ---
    const fetchProducts = async () => {
        const data = await apiFetch('/products')
        if (data) state.products = data
    }

    const addProduct = async (product) => {
        const data = await apiFetch('/products', {
            method: 'POST',
            body: JSON.stringify(product)
        })
        if (data) {
            state.products.unshift(data)
            showToast('Product Added', `${data.name} added successfully`, 'success')
        }
    }

    const updateProduct = async (id, updates) => {
        const data = await apiFetch(`/products/${id}`, {
            method: 'PUT',
            body: JSON.stringify(updates)
        })
        if (data) {
            const index = state.products.findIndex(p => p._id === id)
            if (index !== -1) state.products[index] = data
            showToast('Product Updated', 'Changes saved', 'success')
        }
    }

    const deleteProduct = async (id) => {
        const data = await apiFetch(`/products/${id}`, { method: 'DELETE' })
        if (data) {
            state.products = state.products.filter(p => p._id !== id)
            showToast('Product Deleted', 'Product removed', 'success')
        }
    }

    // --- Customers Actions ---
    const fetchCustomers = async () => {
        const data = await apiFetch('/customers')
        if (data) state.customers = data
    }

    const addCustomer = async (customer) => {
        const data = await apiFetch('/customers', {
            method: 'POST',
            body: JSON.stringify(customer)
        })
        if (data) {
            state.customers.unshift(data)
            showToast('Customer Added', 'New profile created', 'success')
        }
    }

    const updateCustomer = async (id, updates) => {
        const data = await apiFetch(`/customers/${id}`, {
            method: 'PUT',
            body: JSON.stringify(updates)
        })
        if (data) {
            const index = state.customers.findIndex(c => c._id === id)
            if (index !== -1) state.customers[index] = data
            showToast('Customer Updated', 'Profile updated', 'success')
        }
    }

    const deleteCustomer = async (id) => {
        const data = await apiFetch(`/customers/${id}`, { method: 'DELETE' })
        if (data) {
            state.customers = state.customers.filter(c => c._id !== id)
            showToast('Customer Deleted', 'Profile removed', 'success')
        }
    }

    // Utilities
    const exportToCSV = (data, filename = 'export.csv') => {
        const headers = Object.keys(data[0])
        const csvContent = [
            headers.join(','),
            ...data.map(row => headers.map(h => row[h]).join(','))
        ].join('\n')
        const blob = new Blob([csvContent], { type: 'text/csv' })
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = filename
        link.click()
    }

    return {
        state: readonly(state),
        fetchOrders, addOrder, updateOrder, deleteOrder,
        fetchProducts, addProduct, updateProduct, deleteProduct,
        fetchCustomers, addCustomer, updateCustomer, deleteCustomer,
        showToast, hideToast, exportToCSV
    }
}
