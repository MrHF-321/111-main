import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

export type UserRole = 'admin' | 'user'

export interface AuthUser {
  username: string
  role: UserRole
  displayName: string
}

const STORAGE_KEY = 'currentAuthUser'
const PASSWORD = '123456'

const roleLabelMap: Record<UserRole, string> = {
  admin: '管理员',
  user: '普通用户',
}

const loadUser = (): AuthUser | null => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as AuthUser) : null
  } catch {
    return null
  }
}

const buildUser = (username: string): AuthUser | null => {
  if (username !== 'admin' && username !== 'user') {
    return null
  }

  return {
    username,
    role: username,
    displayName: `${roleLabelMap[username]} (${username})`,
  }
}

export const useAuthStore = defineStore('auth', () => {
  const currentUser = ref<AuthUser | null>(loadUser())

  const isLoggedIn = computed(() => !!currentUser.value)
  const isAdmin = computed(() => currentUser.value?.role === 'admin')

  const login = (username: string, password: string) => {
    const normalizedUsername = username.trim()
    const nextUser = buildUser(normalizedUsername)

    if (!nextUser || password !== PASSWORD) {
      return false
    }

    currentUser.value = nextUser
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextUser))
    return true
  }

  const logout = () => {
    currentUser.value = null
    localStorage.removeItem(STORAGE_KEY)
  }

  return {
    currentUser,
    isLoggedIn,
    isAdmin,
    login,
    logout,
  }
})
