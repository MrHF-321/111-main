<template>
  <div class="common-layout">
    <el-container>
      <el-aside class="siderbar-container">
        <Sidebar ref="sidebarRef"></Sidebar>
      </el-aside>

      <el-container class="main-container">
        <el-header class="header">
          <Navbar></Navbar>
        </el-header>

        <el-main class="container">
          <div class="main-content-wrapper">
            <router-view v-slot="{ Component }">
              <transition name="fade-transform" mode="out-in">
                <component :is="Component" />
              </transition>
            </router-view>
          </div>
        </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script setup lang="ts">
import Navbar from './Navbar.vue'
import Sidebar from './Sidebar.vue'
</script>

<style scoped>
.common-layout {
  position: relative;
  height: 100vh;
  width: 100vw;
  overflow: hidden;
  background: var(--shell-gradient, linear-gradient(180deg, #f8fbff 0%, #eef4ff 100%));
  transition: background 0.32s ease;
}

.common-layout::before {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.3) 0%, transparent 22%),
    radial-gradient(circle at 50% 0%, rgba(255, 255, 255, 0.18), transparent 48%);
  opacity: 0.8;
}

.siderbar-container {
  position: relative;
  z-index: 10;
  height: 100vh;
  flex: 0 0 var(--sidebar-width, 220px);
  width: var(--sidebar-width, 220px) !important;
  min-width: var(--sidebar-width, 220px);
  max-width: var(--sidebar-width, 220px);
  display: var(--show-sidebar, block);
  overflow: hidden;
  background-color: var(--sidebar-color, #001529);
  border-right: 1px solid var(--border-color, rgba(148, 163, 184, 0.18));
  box-shadow: 2px 0 24px rgba(15, 23, 42, 0.06);
  transition:
    width 0.3s cubic-bezier(0.4, 0, 0.2, 1),
    background-color 0.28s ease,
    border-color 0.28s ease;
}

.main-container {
  position: relative;
  z-index: 1;
  display: flex;
  flex: 1;
  min-width: 0;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
}

.header {
  z-index: 9;
  background-color: var(--header-color);
  box-shadow: var(--header-shadow, 0 10px 30px rgba(15, 23, 42, 0.06));
  transition:
    background-color 0.28s ease,
    box-shadow 0.28s ease;
}

:deep(.el-header) {
  height: 60px !important;
  padding: 0;
}

.container {
  flex: 1;
  width: 100%;
  padding: clamp(12px, 2vw, 24px);
  overflow: auto;
  box-sizing: border-box;
  background: transparent;
  color: var(--text-color, #333333);
  transition: color 0.28s ease;
}

.main-content-wrapper {
  width: 100%;
  min-height: 100%;
  margin: 0;
  padding: clamp(16px, 2.2vw, 28px);
  border-radius: 24px;
  border: 1px solid var(--border-color, rgba(148, 163, 184, 0.18));
  background: var(--content-bg, rgba(255, 255, 255, 0.82));
  backdrop-filter: blur(18px);
  box-shadow: var(--panel-shadow, 0 24px 60px rgba(15, 23, 42, 0.08));
  transition:
    background-color 0.28s ease,
    border-color 0.28s ease,
    box-shadow 0.28s ease;
}

.fade-transform-leave-active,
.fade-transform-enter-active {
  transition: all 0.26s cubic-bezier(0.22, 1, 0.36, 1);
}

.fade-transform-enter-from {
  opacity: 0;
  transform: translateY(10px) scale(0.992);
}

.fade-transform-leave-to {
  opacity: 0;
  transform: translateY(-8px) scale(0.996);
}

@media (max-width: 1200px) {
  .main-content-wrapper {
    border-radius: 20px;
  }
}

@media (max-width: 960px) {
  .siderbar-container {
    flex-basis: 184px;
    width: 184px !important;
    min-width: 184px;
    max-width: 184px;
  }

  .container {
    padding: 16px;
  }

  .main-content-wrapper {
    padding: 18px;
    border-radius: 18px;
  }
}

@media (max-width: 768px) {
  .common-layout {
    overflow: auto;
  }

  .common-layout > .el-container {
    min-width: 0;
  }

  .siderbar-container {
    flex-basis: 156px;
    width: 156px !important;
    min-width: 156px;
    max-width: 156px;
  }

  .main-container,
  .siderbar-container {
    height: 100dvh;
  }

  .container {
    padding: 12px;
  }

  .main-content-wrapper {
    padding: 14px;
    border-radius: 14px;
    backdrop-filter: blur(14px);
  }
}

@media (max-width: 640px) {
  .siderbar-container {
    flex-basis: 136px;
    width: 136px !important;
    min-width: 136px;
    max-width: 136px;
  }

  .container {
    padding: 10px;
  }

  .main-content-wrapper {
    padding: 12px;
    border-radius: 12px;
  }
}
</style>

<style>
:root {
  --primary-color: #2f6bff;
  --sidebar-color: #0f1b33;
  --header-color: rgba(255, 255, 255, 0.88);
  --background-color: #f4f8ff;
  --shell-gradient: radial-gradient(circle at top left, rgba(47, 107, 255, 0.14), transparent 32%), radial-gradient(circle at top right, rgba(24, 144, 255, 0.12), transparent 24%), linear-gradient(180deg, #f8fbff 0%, #eef4ff 100%);
  --text-color: #1f2937;
  --muted-text-color: #6b7280;
  --sidebar-text-color: #94a3b8;
  --sidebar-active-text-color: #ffffff;
  --sidebar-active-bg: linear-gradient(135deg, #2f6bff 0%, #4f8bff 100%);
  --content-bg: rgba(255, 255, 255, 0.82);
  --content-bg-strong: #ffffff;
  --border-color: rgba(148, 163, 184, 0.18);
  --panel-shadow: 0 24px 60px rgba(15, 23, 42, 0.08);
  --header-shadow: 0 10px 30px rgba(15, 23, 42, 0.06);
}

html,
body {
  margin: 0;
  overflow: hidden;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  background: var(--background-color, #f4f8ff);
  color: var(--text-color, #1f2937);
}

body,
#app,
.el-menu,
.el-sub-menu__title,
.el-menu-item,
.el-breadcrumb__inner,
.el-card,
.el-table,
.el-table tr,
.el-table th,
.el-table td,
.el-input__wrapper,
.el-select__wrapper,
.el-textarea__inner,
.el-dialog,
.el-drawer,
.el-pagination button {
  transition:
    background-color 0.28s ease,
    border-color 0.28s ease,
    color 0.28s ease,
    box-shadow 0.28s ease;
}

body.theme-switching *,
body.theme-switching *::before,
body.theme-switching *::after {
  transition-duration: 0.2s !important;
}

::view-transition-old(root),
::view-transition-new(root) {
  animation-duration: 0.45s;
  animation-timing-function: cubic-bezier(0.22, 1, 0.36, 1);
}

html.theme-view-transition::view-transition-old(root) {
  animation-name: theme-fade-out;
}

html.theme-view-transition::view-transition-new(root) {
  animation-name: theme-fade-in;
}

@keyframes theme-fade-out {
  from {
    opacity: 1;
    filter: saturate(1) blur(0);
    transform: scale(1);
  }

  to {
    opacity: 0;
    filter: saturate(0.96) blur(6px);
    transform: scale(0.985);
  }
}

@keyframes theme-fade-in {
  from {
    opacity: 0;
    filter: saturate(1.04) blur(8px);
    transform: scale(1.01);
  }

  to {
    opacity: 1;
    filter: saturate(1) blur(0);
    transform: scale(1);
  }
}

::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

::-webkit-scrollbar-thumb {
  background: #c0c4cc;
  border-radius: 4px;
}

::-webkit-scrollbar-track {
  background: transparent;
}
</style>

