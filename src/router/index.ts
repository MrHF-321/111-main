import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      redirect: '/login', // 根路径仍重定向到登录页
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/login/login.vue'),
    },
    {
      path: '/',
      component: () => import('@/layout/MainLayout.vue'),
      children: [
        {
          path: '/home',
          name: 'home',
          component: () => import('@/views/home/home.vue'),
        },
        {
          path: '/alarmAduit',
          redirect: '/alarmAduit/alarmAduit',
        },
        {
          path: '/alarmAduit/alarmAduit',
          name: 'alarmAduitAduit',
          component: () => import('@/views/alarmAduit/alarmAduit/index.vue'),
        },
        {
          path: '/alarmAduit/detail',
          name: 'alarmAduitDetail',
          component: () => import('@/views/alarmAduit/alarmAduitDetail/index.vue'),
        },
        {
          path: '/alarmAduit/settings',
          name: 'alarmSettings',
          component: () => import('@/views/alarmAduit/alarmSettings/index.vue'),
        },
        {
          path: '/alarmAduit/controlSystem',
          name: 'controlSystemSettings',
          component: () => import('@/views/alarmAduit/controlSystemSettings/index.vue'),
        },
        {
          path: '/realTimeData/manage',
          name: 'realTimeDataManage',
          component: () => import('@/views/realTimeData/manage/index.vue'),
        },

        {
          path: '/realTimeData/configManage',
          name: 'realTimeDataConfigManage',
          component: () => import('@/views/realTimeData/configManage/index.vue'),
        },
        {
          path: '/realTimeData/classificationManage',
          name: 'realTimeDataClassificationManage',
          component: () => import('@/views/realTimeData/classificationManage/index.vue'),
        },
        {
          path: '/realTimeData/remindConfig',
          name: 'realTimeDataRemindConfig',
          component: () => import('@/views/realTimeData/remindConfig/index.vue'),
        },
        {
          path: '/realTimeData/detailsView',
          name: 'realTimeDataDetailsView',
          component: () => import('@/views/realTimeData/detailsView/index.vue'),
        },
        {
          path: '/alarmData/alarmLayAside',
          name: 'alarmDataAlarmLayAside',
          component: () => import('@/views/alarmData/alarmLayAside/index.vue'),
        },
        {
          path: '/alarmData/alarmLayAsideDetails',
          name: 'alarmDataAlarmLayAsideDetails',
          component: () => import('@/views/alarmData/alarmLayAsideDetails/index.vue'),
        },
        {
          path: '/alarmData/alarmLedger',
          name: 'alarmDataAlarmLedger',
          component: () => import('@/views/alarmData/alarmLedger/index.vue'),
        },
        {
          path: '/alarmData/goAlarm',
          name: 'alarmDataGoAlarm',
          component: () => import('@/views/alarmData/goAlarm/index.vue'),
        },
        {
          path: '/alarmData/historyAlarm',
          name: 'alarmDatahistoryAlarm',
          component: () => import('@/views/alarmData/historyAlarm/index.vue'),
        },
        {
          path: '/alarmData/realTimeAlarm',
          name: 'alarmDatarealTimeAlarm',
          component: () => import('@/views/alarmData/realTimeAlarm/index.vue'),
        },
        {
          path: '/alarmData/realTimeAlarmLedger',
          name: 'alarmDatarealTimeAlarmLedger',
          component: () => import('@/views/alarmData/realTimeAlarmLedger/index.vue'),
        },
      ],
    },
    {
      path: '/alarmStatisticalAnalysisScreen',
      name: 'alarmStatisticalAnalysisScreen',
      component: () => import('@/views/alarmStatisticalAnalysisScreen/index.vue'),
    },
    {
      path: '/performanceIndexSummaryScreen',
      name: 'PerformanceIndexSummaryScreen',
      component: () => import('@/views/performanceIndexSummaryScreen/index.vue'),
    },
    {
      path: '/404',
      name: 'NotFound',
      component: () => import('@/views/404/index.vue'),
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/404',
    },
  ],
})

router.beforeEach((to) => {
  const authStore = useAuthStore()
  const isLoginPage = to.path === '/login'

  if (!authStore.isLoggedIn && !isLoginPage) {
    return '/login'
  }

  if (authStore.isLoggedIn && isLoginPage) {
    return '/home'
  }

  return true
})

export default router
