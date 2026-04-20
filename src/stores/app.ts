import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import en from 'element-plus/es/locale/lang/en'

export type Language = 'zh' | 'en'
export type ThemeName = 'light' | 'dark'
export type LayoutName = 'sidebar' | 'top'

const STORAGE_KEYS = {
  language: 'language',
  theme: 'theme',
  layout: 'layout',
} as const

const messages = {
  zh: {
    navbar: {
      sidebarLayout: '侧边布局',
      topLayout: '顶部布局',
      lightTheme: '浅色主题',
      darkTheme: '深色主题',
      language: '语言',
      chinese: '中文',
      english: 'English',
    },
    menu: {
      home: '首页',
      realTimeData: '实时数据',
      realTimeDataManage: '实时数据管理',
      realTimeDataDetailsView: '实时数据查看',
      realTimeDataClassificationManage: '分类管理',
      realTimeDataRemindConfig: '提醒配置',
      realTimeDataConfigManage: '配置管理',
      alarmData: '报警数据',
      alarmDataGoAlarm: '报警规则设置',
      alarmDataAlarmLedger: '报警台账',
      alarmDataRealTimeAlarmLedger: '实时报警台账',
      alarmDataRealTimeAlarm: '实时报警列表',
      alarmDataHistoryAlarm: '历史报警列表',
      alarmDataAlarmLayAside: '报警搁置台账',
      alarmDataAlarmLayAsideDetails: '报警搁置详情',
      alarmAudit: '报警审核',
      alarmAuditList: '报警审核',
      alarmAuditDetail: '报警审核详情',
      alarmSettings: '报警设置',
      controlSystem: '控制系统设置',
      alarmStatisticalAnalysisScreen: '报警统计分析看板',
      performanceIndexSummaryScreen: '性能指标汇总看板',
    },
    brand: {
      name: '络盒',
    },
  },
  en: {
    navbar: {
      sidebarLayout: 'Sidebar Layout',
      topLayout: 'Top Layout',
      lightTheme: 'Light Theme',
      darkTheme: 'Dark Theme',
      language: 'Language',
      chinese: '中文',
      english: 'English',
    },
    menu: {
      home: 'Home',
      realTimeData: 'Real-time Data',
      realTimeDataManage: 'Data Management',
      realTimeDataDetailsView: 'Data Viewer',
      realTimeDataClassificationManage: 'Classification',
      realTimeDataRemindConfig: 'Reminder Config',
      realTimeDataConfigManage: 'Configuration',
      alarmData: 'Alarm Data',
      alarmDataGoAlarm: 'Alarm Summary',
      alarmDataAlarmLedger: 'Alarm Ledger',
      alarmDataRealTimeAlarmLedger: 'Realtime Alarm Ledger',
      alarmDataRealTimeAlarm: 'Realtime Alarm List',
      alarmDataHistoryAlarm: 'History Alarm List',
      alarmDataAlarmLayAside: 'Alarm Hold Ledger',
      alarmDataAlarmLayAsideDetails: 'Alarm Hold Details',
      alarmAudit: 'Alarm Audit',
      alarmAuditList: 'Audit List',
      alarmAuditDetail: 'Audit Detail',
      alarmSettings: 'Alarm Settings',
      controlSystem: 'Control System',
      alarmStatisticalAnalysisScreen: 'Alarm Analytics Board',
      performanceIndexSummaryScreen: 'Performance Board',
    },
    brand: {
      name: 'INROAD',
    },
  },
} as const

const themes = {
  light: {
    primary: '#2f6bff',
    sidebar: '#0f1b33',
    header: 'rgba(255, 255, 255, 0.88)',
    background: '#f4f8ff',
    shellGradient:
      'radial-gradient(circle at top left, rgba(47, 107, 255, 0.14), transparent 32%), radial-gradient(circle at top right, rgba(24, 144, 255, 0.12), transparent 24%), linear-gradient(180deg, #f8fbff 0%, #eef4ff 100%)',
    text: '#1f2937',
    mutedText: '#6b7280',
    sidebarText: '#94a3b8',
    sidebarActiveText: '#ffffff',
    sidebarActiveBg: 'linear-gradient(135deg, #2f6bff 0%, #4f8bff 100%)',
    contentBg: 'rgba(255, 255, 255, 0.82)',
    contentBgStrong: '#ffffff',
    tableHeaderBg: '#f6f9fd',
    tableRowBg: '#ffffff',
    inputBg: '#ffffff',
    borderColor: 'rgba(148, 163, 184, 0.18)',
    shadowColor: '0 24px 60px rgba(15, 23, 42, 0.08)',
    headerShadow: '0 10px 30px rgba(15, 23, 42, 0.06)',
  },
  dark: {
    primary: '#60a5fa',
    sidebar: '#08111f',
    header: 'rgba(10, 17, 32, 0.82)',
    background: '#07101d',
    shellGradient:
      'radial-gradient(circle at top left, rgba(96, 165, 250, 0.18), transparent 28%), radial-gradient(circle at top right, rgba(14, 165, 233, 0.12), transparent 22%), linear-gradient(180deg, #08111f 0%, #0c1729 100%)',
    text: '#e5eefb',
    mutedText: '#94a3b8',
    sidebarText: '#8aa0bf',
    sidebarActiveText: '#ffffff',
    sidebarActiveBg: 'linear-gradient(135deg, #2563eb 0%, #3b82f6 100%)',
    contentBg: 'rgba(10, 18, 33, 0.78)',
    contentBgStrong: '#0f1b2d',
    tableHeaderBg: '#152235',
    tableRowBg: '#0f1b2d',
    inputBg: '#111c2e',
    borderColor: 'rgba(96, 165, 250, 0.14)',
    shadowColor: '0 26px 64px rgba(2, 6, 23, 0.34)',
    headerShadow: '0 10px 32px rgba(2, 6, 23, 0.24)',
  },
} as const

const layouts = {
  sidebar: {
    sidebarWidth: '200px',
    showSidebar: true,
    showTopMenu: false,
    showTopSidebar: false,
  },
  top: {
    sidebarWidth: '0px',
    showSidebar: false,
    showTopMenu: true,
    showTopSidebar: true,
  },
} as const

function normalizeLanguage(value: string | null): Language {
  return value === 'en' ? 'en' : 'zh'
}

function normalizeTheme(value: string | null): ThemeName {
  return value === 'dark' ? 'dark' : 'light'
}

function normalizeLayout(value: string | null): LayoutName {
  return value === 'top' ? 'top' : 'sidebar'
}

function setDocumentLanguage(language: Language) {
  document.documentElement.lang = language === 'zh' ? 'zh-CN' : 'en'
}

function applyThemeVariables(themeName: ThemeName) {
  const theme = themes[themeName]

  document.documentElement.style.setProperty('--primary-color', theme.primary)
  document.documentElement.style.setProperty('--sidebar-color', theme.sidebar)
  document.documentElement.style.setProperty('--header-color', theme.header)
  document.documentElement.style.setProperty('--background-color', theme.background)
  document.documentElement.style.setProperty('--shell-gradient', theme.shellGradient)
  document.documentElement.style.setProperty('--text-color', theme.text)
  document.documentElement.style.setProperty('--muted-text-color', theme.mutedText)
  document.documentElement.style.setProperty('--sidebar-text-color', theme.sidebarText)
  document.documentElement.style.setProperty('--sidebar-active-text-color', theme.sidebarActiveText)
  document.documentElement.style.setProperty('--sidebar-active-bg', theme.sidebarActiveBg)
  document.documentElement.style.setProperty('--content-bg', theme.contentBg)
  document.documentElement.style.setProperty('--content-bg-strong', theme.contentBgStrong)
  document.documentElement.style.setProperty('--table-header-bg', theme.tableHeaderBg)
  document.documentElement.style.setProperty('--table-row-bg', theme.tableRowBg)
  document.documentElement.style.setProperty('--input-bg', theme.inputBg)
  document.documentElement.style.setProperty('--border-color', theme.borderColor)
  document.documentElement.style.setProperty('--panel-shadow', theme.shadowColor)
  document.documentElement.style.setProperty('--header-shadow', theme.headerShadow)

  document.body.classList.toggle('dark-theme', themeName === 'dark')
  document.documentElement.classList.toggle('dark', themeName === 'dark')
}

function applyLayoutVariables(layoutName: LayoutName) {
  const layout = layouts[layoutName]

  document.documentElement.style.setProperty('--sidebar-width', layout.sidebarWidth)
  document.documentElement.style.setProperty('--show-sidebar', layout.showSidebar ? 'block' : 'none')
  document.documentElement.style.setProperty('--show-top-menu', layout.showTopMenu ? 'flex' : 'none')
  document.documentElement.style.setProperty('--show-top-sidebar', layout.showTopSidebar ? 'flex' : 'none')
}

export const useAppStore = defineStore('app', () => {
  const language = ref<Language>(normalizeLanguage(localStorage.getItem(STORAGE_KEYS.language)))
  const theme = ref<ThemeName>(normalizeTheme(localStorage.getItem(STORAGE_KEYS.theme)))
  const layout = ref<LayoutName>(normalizeLayout(localStorage.getItem(STORAGE_KEYS.layout)))

  const t = (key: string) => {
    const segments = key.split('.')
    let value: unknown = messages[language.value]

    for (const segment of segments) {
      if (typeof value !== 'object' || value === null || !(segment in value)) {
        return key
      }
      value = (value as Record<string, unknown>)[segment]
    }

    return typeof value === 'string' ? value : key
  }

  const setLanguage = (nextLanguage: Language) => {
    language.value = nextLanguage
    localStorage.setItem(STORAGE_KEYS.language, nextLanguage)
    setDocumentLanguage(nextLanguage)
  }

  const setTheme = (nextTheme: ThemeName) => {
    theme.value = nextTheme
    localStorage.setItem(STORAGE_KEYS.theme, nextTheme)
    applyThemeVariables(nextTheme)
  }

  const setLayout = (nextLayout: LayoutName) => {
    layout.value = nextLayout
    localStorage.setItem(STORAGE_KEYS.layout, nextLayout)
    applyLayoutVariables(nextLayout)
  }

  const initializeAppearance = () => {
    setDocumentLanguage(language.value)
    applyThemeVariables(theme.value)
    applyLayoutVariables(layout.value)
  }

  const elementLocale = computed(() => (language.value === 'zh' ? zhCn : en))
  const brandName = computed(() => t('brand.name'))

  initializeAppearance()

  return {
    language,
    theme,
    layout,
    elementLocale,
    brandName,
    t,
    setLanguage,
    setTheme,
    setLayout,
    initializeAppearance,
  }
})
