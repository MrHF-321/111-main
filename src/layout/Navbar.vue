<template>
  <div class="navbar-container">
    <div class="top-sidebar">
      <el-menu mode="horizontal" class="top-sidebar-menu" router>
        <template v-for="item in sidebarStore.menuItems" :key="item.path">
          <el-sub-menu v-if="item.children" :index="item.path || item.label">
            <template #title>
              <el-icon v-if="item.icon"><component :is="item.icon" /></el-icon>
              <span>{{ item.label }}</span>
            </template>
            <el-menu-item
              v-for="child in item.children"
              :key="child.path"
              :index="item.path.replace(/\/$/, '') + (child.path ? '/' + child.path : '')"
            >
              <span>{{ child.label }}</span>
            </el-menu-item>
          </el-sub-menu>
          <el-menu-item v-else :index="item.path">
            <el-icon v-if="item.icon"><component :is="item.icon" /></el-icon>
            <span>{{ item.label }}</span>
          </el-menu-item>
        </template>
      </el-menu>
    </div>
    <div class="navbar">
      <div class="navbar-left">
        <el-breadcrumb separator="/">
          <el-breadcrumb-item v-for="(item, index) in breadcrumb" :key="index" :to="item.path">
            {{ item.label }}
          </el-breadcrumb-item>
        </el-breadcrumb>
      </div>
      <div class="navbar-right">
        <div class="i18n-switcher">
          <el-dropdown trigger="click">
            <div class="action-item" :title="t('navbar.language')">
              <el-icon><ChatRound /></el-icon>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item :disabled="currentLanguage === 'zh'" @click="switchLanguage('zh')">
                  <span>{{ t('navbar.chinese') }}</span>
                </el-dropdown-item>
                <el-dropdown-item :disabled="currentLanguage === 'en'" @click="switchLanguage('en')">
                  <span>{{ t('navbar.english') }}</span>
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
        <div class="theme-switcher">
          <el-dropdown trigger="click">
            <div class="action-item">
              <el-icon><Brush /></el-icon>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item :disabled="currentTheme === 'light'" @click="switchTheme('light')">
                  <el-icon><Sunny /></el-icon>{{ t('navbar.lightTheme') }}
                </el-dropdown-item>
                <el-dropdown-item :disabled="currentTheme === 'dark'" @click="switchTheme('dark')">
                  <el-icon><Moon /></el-icon>{{ t('navbar.darkTheme') }}
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
        <div class="layout-switcher">
          <el-dropdown trigger="click">
            <div class="action-item">
              <el-icon><Monitor /></el-icon>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item :disabled="currentLayout === 'sidebar'" @click="switchLayout('sidebar')">{{ t('navbar.sidebarLayout') }}</el-dropdown-item>
                <el-dropdown-item :disabled="currentLayout === 'top'" @click="switchLayout('top')">{{ t('navbar.topLayout') }}</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
        <div class="fullscreen-switcher">
          <div class="action-item" @click="toggleFullscreen">
            <el-icon v-if="!isFullscreen"><Expand /></el-icon>
            <el-icon v-else><Fold /></el-icon>
          </div>
        </div>
        <el-dropdown trigger="click">
          <div class="user-entry">
            <el-avatar :size="34">{{ userInitial }}</el-avatar>
            <div class="user-meta">
              <strong>{{ currentUser?.username ?? 'guest' }}</strong>
              <span>{{ currentUser?.displayName ?? '未登录' }}</span>
            </div>
          </div>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item disabled>{{ currentUser?.displayName ?? '未登录' }}</el-dropdown-item>
              <el-dropdown-item @click="handleLogout">退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useSidebarStore } from '@/stores/sidebar'
import { useAppStore, type Language, type LayoutName, type ThemeName } from '@/stores/app'
import { useAuthStore } from '@/stores/auth'
import { useRouter } from 'vue-router'
import { ElMessageBox } from 'element-plus'

type ViewTransitionDocument = Document & {
  startViewTransition?: (callback: () => void | Promise<void>) => {
    finished: Promise<void>
  }
}

const sidebarStore = useSidebarStore()
const appStore = useAppStore()
const authStore = useAuthStore()
const router = useRouter()

const isFullscreen = ref(false)
const currentLanguage = computed(() => appStore.language)
const currentTheme = computed(() => appStore.theme)
const currentLayout = computed(() => appStore.layout)
const breadcrumb = computed(() => sidebarStore.getBreadcrumb())
const currentUser = computed(() => authStore.currentUser)
const userInitial = computed(() => currentUser.value?.username.slice(0, 1).toUpperCase() ?? 'U')
const t = appStore.t
let themeSwitchTimer: ReturnType<typeof window.setTimeout> | null = null

const toggleFullscreen = () => {
  if (!isFullscreen.value) {
    const element = document.documentElement as HTMLElement & {
      msRequestFullscreen?: () => Promise<void>
      mozRequestFullScreen?: () => Promise<void>
      webkitRequestFullscreen?: () => Promise<void>
    }

    if (element.requestFullscreen) {
      element.requestFullscreen()
    } else if (element.msRequestFullscreen) {
      element.msRequestFullscreen()
    } else if (element.mozRequestFullScreen) {
      element.mozRequestFullScreen()
    } else if (element.webkitRequestFullscreen) {
      element.webkitRequestFullscreen()
    }
    return
  }

  const doc = document as Document & {
    msExitFullscreen?: () => Promise<void>
    mozCancelFullScreen?: () => Promise<void>
    webkitExitFullscreen?: () => Promise<void>
    webkitFullscreenElement?: Element
    mozFullScreenElement?: Element
    msFullscreenElement?: Element
  }

  if (doc.exitFullscreen) {
    doc.exitFullscreen()
  } else if (doc.msExitFullscreen) {
    doc.msExitFullscreen()
  } else if (doc.mozCancelFullScreen) {
    doc.mozCancelFullScreen()
  } else if (doc.webkitExitFullscreen) {
    doc.webkitExitFullscreen()
  }
}

const handleFullscreenChange = () => {
  const doc = document as Document & {
    webkitFullscreenElement?: Element
    mozFullScreenElement?: Element
    msFullscreenElement?: Element
  }

  isFullscreen.value = !!(
    doc.fullscreenElement ||
    doc.webkitFullscreenElement ||
    doc.mozFullScreenElement ||
    doc.msFullscreenElement
  )
}

const switchLanguage = (language: Language) => {
  appStore.setLanguage(language)
}

const switchTheme = (themeName: ThemeName) => {
  if (currentTheme.value === themeName) {
    return
  }

  const runThemeSwitch = () => {
    document.body.classList.add('theme-switching')
    if (themeSwitchTimer) {
      window.clearTimeout(themeSwitchTimer)
    }
    appStore.setTheme(themeName)
    themeSwitchTimer = window.setTimeout(() => {
      document.body.classList.remove('theme-switching')
      themeSwitchTimer = null
    }, 420)
  }

  const transitionDocument = document as ViewTransitionDocument
  if (transitionDocument.startViewTransition) {
    document.documentElement.classList.add('theme-view-transition')
    const transition = transitionDocument.startViewTransition(() => {
      runThemeSwitch()
    })
    transition.finished.finally(() => {
      document.documentElement.classList.remove('theme-view-transition')
    })
    return
  }

  document.documentElement.classList.remove('theme-view-transition')
  runThemeSwitch()
}

const switchLayout = (layoutName: LayoutName) => {
  if (currentLayout.value === layoutName) {
    return
  }

  appStore.setLayout(layoutName)
}

const handleLogout = async () => {
  try {
    await ElMessageBox.confirm('确认退出当前账号吗？', '退出登录', {
      type: 'warning',
    })
  } catch {
    return
  }

  authStore.logout()
  router.push('/login')
}

onMounted(() => {
  handleFullscreenChange()
  document.addEventListener('fullscreenchange', handleFullscreenChange)
  document.addEventListener('webkitfullscreenchange', handleFullscreenChange)
  document.addEventListener('mozfullscreenchange', handleFullscreenChange)
  document.addEventListener('MSFullscreenChange', handleFullscreenChange)
})

onUnmounted(() => {
  if (themeSwitchTimer) {
    window.clearTimeout(themeSwitchTimer)
  }
  document.removeEventListener('fullscreenchange', handleFullscreenChange)
  document.removeEventListener('webkitfullscreenchange', handleFullscreenChange)
  document.removeEventListener('mozfullscreenchange', handleFullscreenChange)
  document.removeEventListener('MSFullscreenChange', handleFullscreenChange)
})
</script>

<style scoped>
.navbar-container {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.top-sidebar {
  display: var(--show-top-sidebar, none);
  background-color: var(--sidebar-color, #001529);
  height: 60px;
  width: 100%;
}

.top-sidebar-menu {
  border-bottom: none;
  background-color: transparent;
  width: 100%;
  display: flex;
  align-items: center;
}

:deep(.top-sidebar-menu .el-menu-item),
:deep(.top-sidebar-menu .el-sub-menu__title) {
  color: #a6adb4;
}

:deep(.top-sidebar-menu .el-menu-item:hover),
:deep(.top-sidebar-menu .el-sub-menu__title:hover) {
  color: #fff;
  background-color: transparent !important;
}

:deep(.top-sidebar-menu .el-menu-item.is-active) {
  color: #fff;
  border-bottom: 2px solid var(--primary-color, #409eff) !important;
}

.navbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 60px;
  padding: 0 24px;
  background-color: var(--header-color);
  box-shadow: var(--header-shadow, 0 10px 30px rgba(15, 23, 42, 0.06));
  backdrop-filter: blur(18px);
  border-bottom: 1px solid var(--border-color, rgba(148, 163, 184, 0.18));
  transition:
    background-color 0.28s ease,
    box-shadow 0.28s ease,
    border-color 0.28s ease;
}

.navbar-left {
  display: flex;
  align-items: center;
  min-width: 0;
}

:deep(.el-breadcrumb) {
  font-size: 14px;
  line-height: 1.5;
}

:deep(.el-breadcrumb__inner) {
  color: var(--muted-text-color, #6b7280);
  font-weight: normal;
  transition: color 0.28s ease;
}

:deep(.el-breadcrumb__item:last-child .el-breadcrumb__inner) {
  color: var(--text-color, #1f2937);
  font-weight: 600;
}

.navbar-right {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-shrink: 0;
}

.user-entry {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 4px 8px 4px 4px;
  border-radius: 999px;
  cursor: pointer;
  transition: background-color 0.22s ease;
}

.user-entry:hover {
  background: rgba(148, 163, 184, 0.12);
}

.user-meta {
  display: flex;
  flex-direction: column;
  line-height: 1.2;
}

.user-meta strong {
  font-size: 13px;
  color: var(--text-color, #1f2937);
}

.user-meta span {
  font-size: 12px;
  color: var(--muted-text-color, #6b7280);
}

.i18n-switcher,
.theme-switcher,
.layout-switcher,
.fullscreen-switcher {
  display: flex;
  align-items: center;
}

.action-item {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  cursor: pointer;
  transition:
    background-color 0.22s ease,
    color 0.22s ease,
    transform 0.22s ease;
  color: var(--text-color, #606266);
}

.action-item:hover {
  background-color: rgba(255, 255, 255, 0.12);
  transform: translateY(-1px);
}

:deep(.dark-theme) .action-item:hover {
  background-color: rgba(255, 255, 255, 0.1);
}

.action-item .el-icon {
  font-size: 20px;
}

:deep(.el-button) {
  border-radius: 4px;
  font-weight: 500;
}

@media (max-width: 960px) {
  .navbar {
    padding: 0 16px;
  }

  .navbar-right {
    gap: 10px;
  }

  .action-item {
    width: 36px;
    height: 36px;
  }
}

@media (max-width: 768px) {
  .navbar {
    height: auto;
    min-height: 60px;
    padding: 10px 12px;
    align-items: flex-start;
    gap: 10px;
  }

  .navbar-left {
    flex: 1;
    min-width: 0;
    overflow: hidden;
  }

  .navbar-right {
    gap: 8px;
  }

  :deep(.el-breadcrumb) {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
}

@media (max-width: 640px) {
  .navbar {
    flex-wrap: wrap;
  }

  .navbar-left,
  .navbar-right {
    width: 100%;
  }

  .navbar-right {
    justify-content: flex-end;
  }

  .top-sidebar {
    height: 52px;
  }

  .top-sidebar-menu {
    overflow-x: auto;
    overflow-y: hidden;
    scrollbar-width: none;
  }

  .top-sidebar-menu::-webkit-scrollbar {
    display: none;
  }

  .user-meta {
    display: none;
  }
}
</style>
