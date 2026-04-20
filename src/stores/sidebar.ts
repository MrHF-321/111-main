import { computed } from 'vue'
import { defineStore } from 'pinia'
import { useRoute } from 'vue-router'
import { useAppStore } from './app'

type MenuChildDefinition = {
  path: string
  labelKey: string
}

type MenuDefinition = {
  path: string
  labelKey: string
  icon?: string
  children?: MenuChildDefinition[]
}

const menuDefinitions: MenuDefinition[] = [
  {
    path: '/home',
    labelKey: 'menu.home',
    icon: 'HomeFilled',
  },
  {
    path: '/realTimeData',
    labelKey: 'menu.realTimeData',
    icon: 'DataLine',
    children: [
      { path: 'manage', labelKey: 'menu.realTimeDataManage' },
      { path: 'detailsView', labelKey: 'menu.realTimeDataDetailsView' },
      { path: 'classificationManage', labelKey: 'menu.realTimeDataClassificationManage' },
      { path: 'remindConfig', labelKey: 'menu.realTimeDataRemindConfig' },
      { path: 'configManage', labelKey: 'menu.realTimeDataConfigManage' },
    ],
  },
  {
    path: '/alarmData',
    labelKey: 'menu.alarmData',
    icon: 'Warning',
    children: [
      { path: 'goAlarm', labelKey: 'menu.alarmDataGoAlarm' },
      { path: 'alarmLedger', labelKey: 'menu.alarmDataAlarmLedger' },
      { path: 'realTimeAlarmLedger', labelKey: 'menu.alarmDataRealTimeAlarmLedger' },
      { path: 'realTimeAlarm', labelKey: 'menu.alarmDataRealTimeAlarm' },
      { path: 'historyAlarm', labelKey: 'menu.alarmDataHistoryAlarm' },
      { path: 'alarmLayAside', labelKey: 'menu.alarmDataAlarmLayAside' },
      { path: 'alarmLayAsideDetails', labelKey: 'menu.alarmDataAlarmLayAsideDetails' },
    ],
  },
  {
    path: '/alarmAduit',
    labelKey: 'menu.alarmAudit',
    icon: 'DocumentChecked',
    children: [
      { path: 'alarmAduit', labelKey: 'menu.alarmAuditList' },
      { path: 'detail', labelKey: 'menu.alarmAuditDetail' },
      { path: 'settings', labelKey: 'menu.alarmSettings' },
      { path: 'controlSystem', labelKey: 'menu.controlSystem' },
    ],
  },
  {
    path: '/alarmStatisticalAnalysisScreen',
    labelKey: 'menu.alarmStatisticalAnalysisScreen',
    icon: 'DataBoard',
  },
  {
    path: '/performanceIndexSummaryScreen',
    labelKey: 'menu.performanceIndexSummaryScreen',
    icon: 'PieChart',
  },
]

export const useSidebarStore = defineStore('sidebar', () => {
  const route = useRoute()
  const appStore = useAppStore()

  const menuItems = computed(() =>
    menuDefinitions.map((item) => ({
      ...item,
      label: appStore.t(item.labelKey),
      children: item.children?.map((child) => ({
        ...child,
        label: appStore.t(child.labelKey),
      })),
    })),
  )

  const getActiveMenu = () => {
    const currentPath = route.path

    for (const item of menuDefinitions) {
      if (item.path === currentPath) {
        return item.path
      }

      if (item.children) {
        for (const child of item.children) {
          const fullPath = `${item.path.replace(/\/$/, '')}/${child.path}`
          if (fullPath === currentPath) {
            return fullPath
          }
        }
      }
    }

    return '/home'
  }

  const getBreadcrumb = () => {
    const currentPath = route.path
    const breadcrumb = [{ label: appStore.t('menu.home'), path: '/home' }]

    for (const item of menuDefinitions) {
      if (item.path === currentPath) {
        if (item.path !== '/home') {
          breadcrumb.push({ label: appStore.t(item.labelKey), path: item.path })
        }
        return breadcrumb
      }

      if (item.children) {
        for (const child of item.children) {
          const fullPath = `${item.path.replace(/\/$/, '')}/${child.path}`
          if (fullPath === currentPath) {
            breadcrumb.push({ label: appStore.t(item.labelKey), path: item.path })
            breadcrumb.push({ label: appStore.t(child.labelKey), path: fullPath })
            return breadcrumb
          }
        }
      }
    }

    return breadcrumb
  }

  return {
    menuItems,
    getActiveMenu,
    getBreadcrumb,
  }
})
