<template>
  <div class="page-container">
    <!-- Toast Notification -->
    <Toast 
      :show="toastShow" 
      :title="toastTitle" 
      :message="toastMessage" 
      :type="toastType"
      @close="toastShow = false"
    />

    <!-- Page Header -->
    <header class="page-header">
      <h1 class="page-title">Settings</h1>
      <div class="header-actions">
        <button class="btn btn-secondary" @click="resetAllSettings">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="1 4 1 10 7 10"/>
            <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>
          </svg>
          Reset All
        </button>
      </div>
    </header>

    <!-- Settings Grid -->
    <div class="settings-grid">
      <!-- Profile Section -->
      <div class="panel settings-panel animate-fade-in">
        <div class="panel-header">
          <h3 class="panel-title">Profile Settings</h3>
          <span v-if="profileChanged" class="unsaved-badge">Unsaved</span>
        </div>
        <div class="settings-content">
          <div class="profile-section">
            <div class="profile-avatar-wrapper">
              <div class="profile-avatar" @click="triggerAvatarUpload">
                <img :src="profile.avatar" alt="Profile" />
                <div class="avatar-overlay">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
                    <circle cx="12" cy="13" r="4"/>
                  </svg>
                </div>
              </div>
              <input 
                type="file" 
                ref="avatarInput" 
                accept="image/*" 
                @change="handleAvatarChange" 
                style="display: none"
              />
              <button class="btn btn-secondary btn-sm" @click="triggerAvatarUpload">Change Photo</button>
            </div>
            <div class="profile-form">
              <div class="form-group">
                <label>Full Name</label>
                <input type="text" v-model="profile.name" class="form-input" @input="profileChanged = true" />
              </div>
              <div class="form-group">
                <label>Email</label>
                <input type="email" v-model="profile.email" class="form-input" @input="profileChanged = true" />
              </div>
              <div class="form-group">
                <label>Role</label>
                <input type="text" v-model="profile.role" class="form-input" disabled />
              </div>
            </div>
          </div>
          <button class="btn btn-primary" @click="saveProfile" :disabled="!profileChanged">
            <svg v-if="savingProfile" width="16" height="16" class="spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="12" y1="2" x2="12" y2="6"/>
              <line x1="12" y1="18" x2="12" y2="22"/>
              <line x1="4.93" y1="4.93" x2="7.76" y2="7.76"/>
              <line x1="16.24" y1="16.24" x2="19.07" y2="19.07"/>
              <line x1="2" y1="12" x2="6" y2="12"/>
              <line x1="18" y1="12" x2="22" y2="12"/>
              <line x1="4.93" y1="19.07" x2="7.76" y2="16.24"/>
              <line x1="16.24" y1="7.76" x2="19.07" y2="4.93"/>
            </svg>
            {{ savingProfile ? 'Saving...' : 'Save Changes' }}
          </button>
        </div>
      </div>

      <!-- Notifications Section -->
      <div class="panel settings-panel animate-fade-in stagger-2">
        <div class="panel-header">
          <h3 class="panel-title">Notifications</h3>
        </div>
        <div class="settings-content">
          <div class="toggle-list">
            <div v-for="notification in notifications" :key="notification.id" class="toggle-item">
              <div class="toggle-info">
                <span class="toggle-label">{{ notification.label }}</span>
                <span class="toggle-description">{{ notification.description }}</span>
              </div>
              <div 
                class="toggle-switch" 
                :class="{ active: notification.enabled }"
                @click="toggleNotification(notification)"
              >
                <div class="toggle-knob"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Security Section -->
      <div class="panel settings-panel animate-fade-in stagger-3">
        <div class="panel-header">
          <h3 class="panel-title">Security</h3>
        </div>
        <div class="settings-content">
          <div class="form-group">
            <label>Current Password</label>
            <div class="password-input">
              <input 
                :type="showCurrentPassword ? 'text' : 'password'" 
                v-model="security.currentPassword"
                class="form-input" 
                placeholder="••••••••" 
              />
              <button class="password-toggle" @click="showCurrentPassword = !showCurrentPassword">
                <svg v-if="showCurrentPassword" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                  <line x1="1" y1="1" x2="23" y2="23"/>
                </svg>
                <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                  <circle cx="12" cy="12" r="3"/>
                </svg>
              </button>
            </div>
          </div>
          <div class="form-group">
            <label>New Password</label>
            <div class="password-input">
              <input 
                :type="showNewPassword ? 'text' : 'password'" 
                v-model="security.newPassword"
                class="form-input" 
                placeholder="••••••••" 
              />
              <button class="password-toggle" @click="showNewPassword = !showNewPassword">
                <svg v-if="showNewPassword" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                  <line x1="1" y1="1" x2="23" y2="23"/>
                </svg>
                <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                  <circle cx="12" cy="12" r="3"/>
                </svg>
              </button>
            </div>
            <!-- Password Strength -->
            <div v-if="security.newPassword" class="password-strength">
              <div class="strength-bar">
                <div class="strength-fill" :style="{ width: passwordStrength.percent + '%' }" :class="passwordStrength.class"></div>
              </div>
              <span class="strength-text" :class="passwordStrength.class">{{ passwordStrength.label }}</span>
            </div>
          </div>
          <div class="form-group">
            <label>Confirm Password</label>
            <input 
              type="password" 
              v-model="security.confirmPassword"
              class="form-input" 
              placeholder="••••••••" 
            />
            <span v-if="security.confirmPassword && security.newPassword !== security.confirmPassword" class="error-text">
              Passwords do not match
            </span>
          </div>
          <button 
            class="btn btn-primary" 
            @click="updatePassword"
            :disabled="!canUpdatePassword"
          >
            Update Password
          </button>
        </div>
      </div>

      <!-- Preferences Section -->
      <div class="panel settings-panel animate-fade-in stagger-4">
        <div class="panel-header">
          <h3 class="panel-title">Preferences</h3>
        </div>
        <div class="settings-content">
          <div class="form-group">
            <label>Language</label>
            <select v-model="preferences.language" class="form-select" @change="savePreferences">
              <option value="en">English</option>
              <option value="es">Español</option>
              <option value="fr">Français</option>
              <option value="de">Deutsch</option>
              <option value="zh">中文</option>
            </select>
          </div>
          <div class="form-group">
            <label>Timezone</label>
            <select v-model="preferences.timezone" class="form-select" @change="savePreferences">
              <option value="UTC">UTC (Coordinated Universal Time)</option>
              <option value="EST">EST (Eastern Standard Time)</option>
              <option value="PST">PST (Pacific Standard Time)</option>
              <option value="GMT">GMT (Greenwich Mean Time)</option>
              <option value="IST">IST (Indian Standard Time)</option>
            </select>
          </div>
          <div class="form-group">
            <label>Date Format</label>
            <select v-model="preferences.dateFormat" class="form-select" @change="savePreferences">
              <option value="MM/DD/YYYY">MM/DD/YYYY</option>
              <option value="DD/MM/YYYY">DD/MM/YYYY</option>
              <option value="YYYY-MM-DD">YYYY-MM-DD</option>
            </select>
          </div>
          <div class="form-group">
            <label>Currency</label>
            <select v-model="preferences.currency" class="form-select" @change="savePreferences">
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
              <option value="GBP">GBP (£)</option>
              <option value="JPY">JPY (¥)</option>
            </select>
          </div>
        </div>
      </div>

      <!-- Danger Zone -->
      <div class="panel settings-panel danger-zone animate-fade-in stagger-5">
        <div class="panel-header">
          <h3 class="panel-title">Danger Zone</h3>
        </div>
        <div class="settings-content">
          <div class="danger-item">
            <div class="danger-info">
              <span class="danger-title">Export All Data</span>
              <span class="danger-description">Download all your data as a JSON file</span>
            </div>
            <button class="btn btn-secondary" @click="exportData">Export</button>
          </div>
          <div class="danger-item">
            <div class="danger-info">
              <span class="danger-title">Delete Account</span>
              <span class="danger-description">Permanently delete your account and all data</span>
            </div>
            <button class="btn btn-danger-outline" @click="showDeleteAccountModal = true">Delete</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Delete Account Modal -->
    <Modal :isOpen="showDeleteAccountModal" title="Delete Account" size="sm" @close="showDeleteAccountModal = false">
      <ConfirmDialog 
        title="Delete your account?"
        message="This will permanently delete your account and all associated data. This action cannot be undone."
        type="danger"
        confirmText="Delete Account"
        @confirm="deleteAccount"
        @cancel="showDeleteAccountModal = false"
      />
    </Modal>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import Modal from '../components/Modal.vue'
import Toast from '../components/Toast.vue'
import ConfirmDialog from '../components/ConfirmDialog.vue'

// Toast state
const toastShow = ref(false)
const toastTitle = ref('')
const toastMessage = ref('')
const toastType = ref('info')

const showToast = (title, message = '', type = 'info') => {
  toastTitle.value = title
  toastMessage.value = message
  toastType.value = type
  toastShow.value = true
}

// Profile
const avatarInput = ref(null)
const profileChanged = ref(false)
const savingProfile = ref(false)

const profile = reactive({
  name: 'Sarah Jenning',
  email: 'sarah.jenning@nexusadmin.com',
  role: 'Admin User',
  avatar: 'https://i.pravatar.cc/150?img=47'
})

const triggerAvatarUpload = () => {
  avatarInput.value?.click()
}

const handleAvatarChange = (event) => {
  const file = event.target.files[0]
  if (file) {
    const reader = new FileReader()
    reader.onload = (e) => {
      profile.avatar = e.target.result
      profileChanged.value = true
      showToast('Avatar Updated', 'Your profile picture has been changed', 'success')
    }
    reader.readAsDataURL(file)
  }
}

const saveProfile = async () => {
  savingProfile.value = true
  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 1000))
  savingProfile.value = false
  profileChanged.value = false
  showToast('Profile Saved', 'Your profile has been updated successfully', 'success')
}

// Notifications
const notifications = ref([
  { id: 1, label: 'Email Notifications', description: 'Receive email updates about your account', enabled: true },
  { id: 2, label: 'Push Notifications', description: 'Receive push notifications on your device', enabled: true },
  { id: 3, label: 'Order Updates', description: 'Get notified when order status changes', enabled: true },
  { id: 4, label: 'Marketing Emails', description: 'Receive promotional offers and updates', enabled: false },
  { id: 5, label: 'Weekly Reports', description: 'Receive weekly analytics summary', enabled: true }
])

const toggleNotification = (notification) => {
  notification.enabled = !notification.enabled
  showToast(
    notification.enabled ? 'Enabled' : 'Disabled',
    `${notification.label} has been ${notification.enabled ? 'enabled' : 'disabled'}`,
    'success'
  )
}

// Security
const showCurrentPassword = ref(false)
const showNewPassword = ref(false)

const security = reactive({
  currentPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const passwordStrength = computed(() => {
  const password = security.newPassword
  if (!password) return { percent: 0, label: '', class: '' }
  
  let strength = 0
  if (password.length >= 8) strength += 25
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength += 25
  if (/\d/.test(password)) strength += 25
  if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) strength += 25
  
  if (strength <= 25) return { percent: strength, label: 'Weak', class: 'weak' }
  if (strength <= 50) return { percent: strength, label: 'Fair', class: 'fair' }
  if (strength <= 75) return { percent: strength, label: 'Good', class: 'good' }
  return { percent: strength, label: 'Strong', class: 'strong' }
})

const canUpdatePassword = computed(() => {
  return security.currentPassword &&
         security.newPassword &&
         security.confirmPassword &&
         security.newPassword === security.confirmPassword &&
         passwordStrength.value.percent >= 50
})

const updatePassword = () => {
  if (!canUpdatePassword.value) return
  
  // Simulate password update
  showToast('Password Updated', 'Your password has been changed successfully', 'success')
  security.currentPassword = ''
  security.newPassword = ''
  security.confirmPassword = ''
}

// Preferences
const preferences = reactive({
  language: 'en',
  timezone: 'UTC',
  dateFormat: 'MM/DD/YYYY',
  currency: 'USD'
})

const savePreferences = () => {
  showToast('Preferences Saved', 'Your preferences have been updated', 'success')
}

// Danger Zone
const showDeleteAccountModal = ref(false)

const exportData = () => {
  const data = {
    profile: { ...profile },
    preferences: { ...preferences },
    exportedAt: new Date().toISOString()
  }
  
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'nexusadmin-export.json'
  link.click()
  
  showToast('Data Exported', 'Your data has been downloaded', 'success')
}

const deleteAccount = () => {
  showDeleteAccountModal.value = false
  showToast('Account Scheduled for Deletion', 'Your account will be deleted in 30 days', 'warning')
}

const resetAllSettings = () => {
  // Reset to defaults
  profile.name = 'Sarah Jenning'
  profile.email = 'sarah.jenning@nexusadmin.com'
  profile.avatar = 'https://i.pravatar.cc/150?img=47'
  profileChanged.value = false
  
  notifications.value.forEach((n, i) => {
    n.enabled = [true, true, true, false, true][i]
  })
  
  preferences.language = 'en'
  preferences.timezone = 'UTC'
  preferences.dateFormat = 'MM/DD/YYYY'
  preferences.currency = 'USD'
  
  showToast('Settings Reset', 'All settings have been reset to defaults', 'info')
}
</script>

<style scoped>
.settings-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--spacing-lg);
}

@media (max-width: 900px) {
  .settings-grid {
    grid-template-columns: 1fr;
  }
}

.settings-panel {
  padding: var(--spacing-lg);
}

.settings-content {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-lg);
}

.unsaved-badge {
  font-size: 0.7rem;
  padding: 2px 8px;
  background-color: var(--color-warning-bg);
  color: var(--color-warning);
  border-radius: var(--radius-full);
}

.profile-section {
  display: flex;
  gap: var(--spacing-xl);
}

.profile-avatar-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--spacing-md);
}

.profile-avatar {
  width: 100px;
  height: 100px;
  border-radius: var(--radius-full);
  overflow: hidden;
  border: 3px solid var(--color-accent-primary);
  position: relative;
  cursor: pointer;
}

.profile-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity var(--transition-fast);
  color: white;
}

.profile-avatar:hover .avatar-overlay {
  opacity: 1;
}

.profile-form {
  flex: 1;
  display: flex;
  flex-direction: column;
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

.form-input:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.form-select {
  cursor: pointer;
}

.btn-sm {
  padding: var(--spacing-xs) var(--spacing-sm);
  font-size: 0.75rem;
}

/* Password Input */
.password-input {
  position: relative;
}

.password-input .form-input {
  width: 100%;
  padding-right: 40px;
}

.password-toggle {
  position: absolute;
  right: 10px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--color-text-muted);
  transition: color var(--transition-fast);
}

.password-toggle:hover {
  color: var(--color-text-primary);
}

/* Password Strength */
.password-strength {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  margin-top: var(--spacing-xs);
}

.strength-bar {
  flex: 1;
  height: 4px;
  background-color: var(--color-bg-tertiary);
  border-radius: var(--radius-full);
  overflow: hidden;
}

.strength-fill {
  height: 100%;
  border-radius: var(--radius-full);
  transition: width var(--transition-normal);
}

.strength-fill.weak { background-color: var(--color-danger); }
.strength-fill.fair { background-color: var(--color-warning); }
.strength-fill.good { background-color: var(--color-info); }
.strength-fill.strong { background-color: var(--color-success); }

.strength-text {
  font-size: 0.7rem;
  font-weight: 500;
}

.strength-text.weak { color: var(--color-danger); }
.strength-text.fair { color: var(--color-warning); }
.strength-text.good { color: var(--color-info); }
.strength-text.strong { color: var(--color-success); }

.error-text {
  font-size: 0.75rem;
  color: var(--color-danger);
}

/* Toggle List */
.toggle-list {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
}

.toggle-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--spacing-sm) 0;
  border-bottom: 1px solid var(--color-border-light);
}

.toggle-item:last-child {
  border-bottom: none;
}

.toggle-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.toggle-label {
  font-size: 0.9rem;
  font-weight: 500;
  color: var(--color-text-primary);
}

.toggle-description {
  font-size: 0.75rem;
  color: var(--color-text-muted);
}

.toggle-switch {
  position: relative;
  width: 48px;
  height: 26px;
  background-color: var(--color-bg-tertiary);
  border-radius: var(--radius-full);
  cursor: pointer;
  transition: background-color var(--transition-fast);
}

.toggle-switch.active {
  background-color: var(--color-accent-primary);
}

.toggle-knob {
  position: absolute;
  top: 3px;
  left: 3px;
  width: 20px;
  height: 20px;
  background-color: white;
  border-radius: var(--radius-full);
  transition: transform var(--transition-fast);
  box-shadow: var(--shadow-sm);
}

.toggle-switch.active .toggle-knob {
  transform: translateX(22px);
}

/* Danger Zone */
.danger-zone {
  border-color: var(--color-danger);
}

.danger-zone .panel-title {
  color: var(--color-danger);
}

.danger-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--spacing-md);
  background-color: var(--color-bg-tertiary);
  border-radius: var(--radius-md);
}

.danger-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.danger-title {
  font-size: 0.9rem;
  font-weight: 500;
  color: var(--color-text-primary);
}

.danger-description {
  font-size: 0.75rem;
  color: var(--color-text-muted);
}

.btn-danger-outline {
  background-color: transparent;
  border: 1px solid var(--color-danger);
  color: var(--color-danger);
  padding: var(--spacing-sm) var(--spacing-md);
  border-radius: var(--radius-md);
  font-size: 0.875rem;
  font-weight: 500;
  transition: all var(--transition-fast);
}

.btn-danger-outline:hover {
  background-color: var(--color-danger);
  color: white;
}

/* Spinner */
.spin {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
</style>
