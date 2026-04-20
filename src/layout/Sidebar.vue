<template>
  <div class="sidebar">
    <div class="logo">
      <img src="../assets/images/inroad.jpg" />
      <span>{{ brandName }}</span>
    </div>
    <el-menu :default-active="activeMenu" class="sidebar-menu" router :default-openeds="['/']" unique-opened>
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
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useSidebarStore } from '@/stores/sidebar'
import { useAppStore } from '@/stores/app'

const sidebarStore = useSidebarStore()
const appStore = useAppStore()

const activeMenu = computed(() => sidebarStore.getActiveMenu())
const brandName = computed(() => appStore.brandName)
</script>

<style scoped>
.sidebar {
  height: 100%;
  background-color: var(--sidebar-color, #001529);
  display: flex;
  flex-direction: column;
  transition: background-color 0.3s ease;
}

.sidebar-menu {
  flex: 1;
  border-right: none;
  overflow-y: auto;
  max-height: calc(100vh - 60px);
}

.sidebar-menu::-webkit-scrollbar {
  width: 6px;
}

.sidebar-menu::-webkit-scrollbar-track {
  background: transparent;
}

.sidebar-menu::-webkit-scrollbar-thumb {
  background: rgba(144, 147, 153, 0.3);
  border-radius: 3px;
}

.sidebar-menu::-webkit-scrollbar-thumb:hover {
  background: rgba(144, 147, 153, 0.5);
}

:deep(.el-menu) {
  background-color: transparent;
  text-align: left;
}

:deep(.el-menu-item),
:deep(.el-sub-menu__title) {
  text-align: left;
  color: var(--sidebar-text-color, #a6adb4);
  font-weight: 500;
  transition: color 0.3s ease, background-color 0.3s ease;
}

:deep(.el-menu-item:hover),
:deep(.el-sub-menu__title:hover) {
  color: var(--sidebar-active-text-color, #fff);
  background-color: transparent !important;
}

:deep(.el-menu-item.is-active) {
  background-color: var(--sidebar-active-bg, #409eff);
  color: var(--sidebar-active-text-color, #fff);
  border-radius: 4px;
  margin: 4px 8px;
  font-weight: 600;
  transition: all 0.3s ease;
}

.logo {
  box-sizing: border-box;
  height: 60px;
  border-bottom: 1px solid var(--border-color, rgba(255, 255, 255, 0.05));
  display: flex;
  align-items: center;
  padding: 0 20px;
  background-color: var(--sidebar-color, #001529);
  transition: all 0.3s ease;
}

.logo:hover {
  background-color: rgba(144, 147, 153, 0.05);
}

.logo span {
  font-size: 20px;
  font-weight: 600;
  color: var(--sidebar-active-text-color, #fff);
  white-space: nowrap;
  font-family: 'Arial', sans-serif;
  letter-spacing: 1px;
  transition: all 0.3s ease;
}

.logo img {
  width: 32px;
  height: 32px;
  object-fit: cover;
  margin-right: 12px;
  border-radius: 6px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
  transition: all 0.3s ease;
}

.logo img:hover {
  transform: scale(1.05);
}

@media (max-width: 960px) {
  .logo {
    padding: 0 14px;
  }

  .logo span {
    font-size: 17px;
  }

  :deep(.el-menu-item),
  :deep(.el-sub-menu__title) {
    padding-left: 14px !important;
    padding-right: 14px !important;
    font-size: 13px;
  }
}

@media (max-width: 768px) {
  .logo {
    padding: 0 10px;
  }

  .logo img {
    width: 28px;
    height: 28px;
    margin-right: 8px;
  }

  .logo span {
    font-size: 15px;
    letter-spacing: 0.5px;
  }

  :deep(.el-menu-item),
  :deep(.el-sub-menu__title) {
    height: 44px;
    line-height: 44px;
    font-size: 12px;
  }
}

@media (max-width: 640px) {
  .logo span {
    display: none;
  }

  .logo {
    justify-content: center;
    padding: 0;
  }

  .logo img {
    margin-right: 0;
  }

  :deep(.el-sub-menu__title span),
  :deep(.el-menu-item span) {
    font-size: 12px;
  }
}
</style>
