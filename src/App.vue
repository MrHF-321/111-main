<script setup lang="ts">
import { computed } from 'vue'
import { ElConfigProvider } from 'element-plus'
import { useAppStore } from '@/stores/app'

const appStore = useAppStore()
const elementLocale = computed(() => appStore.elementLocale)
</script>

<template>
  <el-config-provider :locale="elementLocale">
    <router-view />
  </el-config-provider>
</template>

<style>
:root {
  --table-header-bg: #f6f9fd;
  --table-row-bg: #ffffff;
  --input-bg: #ffffff;
}

.el-button {
  border-radius: 8px !important;
}

.el-button.is-round {
  border-radius: 20px !important;
}

.el-button.is-circle {
  border-radius: 50% !important;
}

.el-input__wrapper,
.el-select-v2__wrapper,
.el-textarea__inner {
  border-radius: 6px !important;
}

html.dark .el-card,
html.dark .el-dialog,
html.dark .el-drawer,
html.dark .el-popover,
html.dark .el-dropdown-menu,
html.dark .el-select-dropdown,
html.dark .el-picker-panel,
html.dark .el-table,
html.dark .el-table__inner-wrapper,
html.dark .el-table tr,
html.dark .el-table td.el-table__cell,
html.dark .el-descriptions,
html.dark .el-descriptions__body,
html.dark .el-pagination button {
  background: var(--content-bg-strong) !important;
  color: var(--text-color) !important;
  border-color: var(--border-color) !important;
}

html.dark .el-dialog__header,
html.dark .el-dialog__body,
html.dark .el-drawer__header,
html.dark .el-drawer__body,
html.dark .el-dropdown-menu__item,
html.dark .el-select-dropdown__item,
html.dark .el-picker-panel__body,
html.dark .el-pagination__total,
html.dark .el-pagination__jump,
html.dark .el-form-item__label,
html.dark .el-descriptions__label,
html.dark .el-descriptions__content {
  color: var(--text-color) !important;
}

html.dark .el-table th.el-table__cell,
html.dark .el-table__header-wrapper th {
  background: var(--table-header-bg) !important;
  color: var(--text-color) !important;
  border-color: var(--border-color) !important;
}

html.dark .el-table__body tr:hover > td.el-table__cell,
html.dark .el-table__body td.el-table__cell {
  background: var(--table-row-bg) !important;
}

html.dark .el-input__wrapper,
html.dark .el-select__wrapper,
html.dark .el-select-v2__wrapper,
html.dark .el-textarea__inner,
html.dark .el-date-editor .el-input__wrapper {
  background: var(--input-bg) !important;
  box-shadow: 0 0 0 1px var(--border-color) inset !important;
  color: var(--text-color) !important;
}

html.dark .el-input__inner,
html.dark .el-textarea__inner,
html.dark .el-select__placeholder,
html.dark .el-range-input,
html.dark .el-picker-panel__icon-btn {
  color: var(--text-color) !important;
}

html.dark .el-overlay {
  background-color: rgba(3, 10, 20, 0.7) !important;
}
</style>
