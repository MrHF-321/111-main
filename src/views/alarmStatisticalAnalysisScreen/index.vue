<template>
  <div class="container">
    <div class="header">
      <div class="title"><span>报警统计</span><span style="color: #4da0ff">分析</span></div>
      <div class="tool-box">
        <div class="select-item">
          <span>统计时间</span>
          <el-date-picker
            class="light-theme-field"
            :editable="false"
            style="max-width: 200px; margin-left: 8px"
            type="daterange"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            :teleported="false"
            size="large"
            start-placeholder="开始时间"
            end-placeholder="结束时间"
            clearable
          />
        </div>
        <div class="select-item">
          <span>区域</span>
          <el-tree-select
            class="light-theme-field"
            style="width: 280px; margin-left: 8px"
            check-strictly
            placeholder="请选择区域"
            size="large"
            clearable
            :teleported="false"
            popper-class="alarm-screen-tree-popper"
            node-key="id"
            :data="areaTreeData"
            :props="{ label: 'label', children: 'children' }"
            v-model="selectedAreaId"
            @change="handleAreaChange"
            filterable
          />
        </div>
        <el-button type="primary" @click="handleQuery">查询</el-button>
        <div style="min-width: 104px"></div>
      </div>
    </div>
    <br />
    <div class="content-wrapper">
      <div class="body">
        <div class="title">报警汇总统计</div>
        <div class="grid-layout-wrapper">
          <grid-layout
            class="grid-layout"
            :cols="{ lg: 12, md: 10, sm: 6, xs: 4, xxs: 2 }"
            :margin="[16, 16]"
            :is-draggable="false"
            :is-resizable="false"
            :rowHeight="300"
          >
            <grid-item :x="0" :y="0" :w="12" :h="2">
              <div class="charts-container">
                <div class="chart-card">
                  <div class="chart-header">
                    <h3>报警次数</h3>
                  </div>
                  <div class="chart-content">
                    <BarChart :data="currentData.barChartData"></BarChart>
                  </div>
                </div>
                <div class="chart-card">
                  <div class="chart-header">
                    <h3>报警数量</h3>
                  </div>
                  <div class="chart-content">
                    <ChartBox :data="currentData.areaLineChartData"></ChartBox>
                  </div>
                </div>
              </div>
              <br />
              <div class="charts-container">
                <div class="chart-card">
                  <div class="chart-header">
                    <h3>报警类型分布</h3>
                  </div>
                  <div class="chart-content">
                    <PieChart :data="currentData.pieChartData"></PieChart>
                  </div>
                </div>
                <div class="chart-card">
                  <div class="chart-header">
                    <h3>报警趋势</h3>
                  </div>
                  <div class="chart-content">
                    <LineChart :data="currentData.lineChartData"></LineChart>
                  </div>
                </div>
              </div>
            </grid-item>
          </grid-layout>
        </div>
      </div>
      <div class="body">
        <div class="title">滋扰报警统计</div>
        <div class="grid-layout-wrapper">
          <grid-layout
            class="grid-layout"
            :cols="{ lg: 12, md: 10, sm: 6, xs: 4, xxs: 2 }"
            :margin="[16, 16]"
            :is-draggable="false"
            :is-resizable="false"
            :rowHeight="300"
          >
            <grid-item :x="0" :y="0" :w="12" :h="2">
              <br />
              <div class="charts-container">
                <div class="chart-card">
                  <div class="chart-header">
                    <h3>滋扰报警数量趋势</h3>
                  </div>
                  <div class="chart-content">
                    <ReverseBarChart :data="currentData.reverseBarChartData"></ReverseBarChart>
                  </div>
                </div>
                <div class="chart-card">
                  <div class="chart-header">
                    <h3>滋扰报警数量</h3>
                  </div>
                  <div class="chart-content">
                    <pie-chart2 :data="currentData.pieChart2Data"></pie-chart2>
                  </div>
                </div>
              </div>
              <br />
              <div class="charts-container">
                <div class="chart-card">
                  <div class="chart-header">
                    <h3>瞬时报警位号</h3>
                  </div>
                  <div class="chart-content">
                    <BarChart2 :data="currentData.barChart2Data"></BarChart2>
                  </div>
                </div>
                <div class="chart-card">
                  <div class="chart-header">
                    <h3>抖动报警位号</h3>
                  </div>
                  <div class="chart-content">
                    <BarChart3 :data="currentData.barChart3Data"></BarChart3>
                  </div>
                </div>
              </div>
            </grid-item>
          </grid-layout>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, onMounted } from 'vue'
import BarChart  from './components/BarChart.vue'
import ChartBox from './components/ChartBox.vue'
import PieChart from './components/PieChart.vue'
import PieChart2 from './components/PieChart2.vue'
import LineChart from './components/LineChart.vue'
import ReverseBarChart from './components/ReverseBarChart.vue'
import BarChart2 from './components/BarChart2.vue'
import BarChart3 from './components/BarChart3.vue'
import { areaTreeData, getAlarmStatisticalDataByArea, type AlarmStatisticalData } from '@/mock/screenData'

const selectedAreaId = ref<number | null>(null)
const currentData = ref<AlarmStatisticalData>(getAlarmStatisticalDataByArea(0))

const handleAreaChange = (value: number) => {
  currentData.value = getAlarmStatisticalDataByArea(value || 0)
}

const handleQuery = () => {
  currentData.value = getAlarmStatisticalDataByArea(selectedAreaId.value || 0)
}

onMounted(() => {
  currentData.value = getAlarmStatisticalDataByArea(0)
})
</script>

<style lang="scss" scoped>
div {
  box-sizing: border-box;
}
.container {
  --page-primary-color: #2f6bff;
  --page-background-color: #f4f8ff;
  --page-content-bg: rgba(255, 255, 255, 0.82);
  --page-content-bg-strong: #ffffff;
  --page-text-color: #1f2937;
  --page-border-color: rgba(148, 163, 184, 0.18);
  --page-panel-shadow: 0 24px 60px rgba(15, 23, 42, 0.08);
  --el-bg-color: #ffffff;
  --el-bg-color-overlay: #ffffff;
  --el-fill-color-blank: #ffffff;
  --el-fill-color-light: #f5f7fb;
  --el-fill-color: #f5f7fb;
  --el-fill-color-dark: #eef2f7;
  --el-text-color-primary: #1f2937;
  --el-text-color-regular: #1f2937;
  --el-text-color-secondary: #6b7280;
  --el-text-color-placeholder: #6b7280;
  --el-border-color: rgba(148, 163, 184, 0.22);
  --el-border-color-light: rgba(148, 163, 184, 0.18);
  --el-border-color-lighter: rgba(148, 163, 184, 0.14);
  --el-mask-color: rgba(15, 23, 42, 0.35);
  --el-box-shadow-light: 0 18px 40px rgba(15, 23, 42, 0.12);
  --el-color-primary: #2f6bff;
  width: 100%;
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--page-background-color);
  overflow: hidden;
  color: var(--page-text-color);
}

.header {
  flex-shrink: 0;
  height: 80px;
  background: var(--page-content-bg);
  box-shadow: 0px -1px 0px 0px var(--page-border-color) inset;
  display: flex;
  align-items: center;
  justify-content: space-between;
  .select-item {
    display: flex;
    align-items: center;
  }
  .title {
    width: 335px;
    height: 80px;
    font-size: 32px;
    text-align: left;
    font-weight: bold;
    color: var(--page-text-color);
    line-height: 80px;
    padding-left: 24px;
    background-image: url('../../assets/screen/titleBg.png');
    background-repeat: no-repeat;
    background-position: center center;
    background-size: contain;
  }
  .tool-box {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 16px;
    margin-right: 24px;
    color: var(--page-text-color);
    font-size: 14px;
  }
}

.content-wrapper {
  flex: 1;
  overflow-y: auto;
  padding: 8px;
  max-height: calc(100vh - 80px);
  scrollbar-width: none;
  -ms-overflow-style: none;
  &::-webkit-scrollbar {
    width: 0;
    height: 0;
  }
}

.body {
  background: rgba(38, 153, 251, 0.08);
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  margin-bottom: 8px;
  .title {
    margin: 16px 0 0 16px;
    width: 144px;
    height: 32px;
    font-size: 24px;
    font-weight: bold;
    text-align: left;
    color: var(--page-text-color);
    line-height: 32px;
  }
  .box-1 {
    border-radius: 8px;
    background: var(--page-content-bg-strong);
    align-self: center;
    &-title {
      box-shadow: 0px -1px 0px 0px var(--page-border-color) inset;
      height: 40px;
      font-size: 16px;
      font-weight: bold;
      color: var(--page-text-color);
      padding: 10px 16px;
    }
    &-main {
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 25px 33px;
      flex: 1;
      gap: 65px;
    }
  }
  .box {
    height: 100%;
    border-radius: 8px;
    background: var(--page-content-bg-strong);
  }
}

.grid-layout-wrapper {
  flex: 1;
}

.grid-layout {
  width: 100%;
  height: auto;
  margin-top: 16px;
  overflow: visible;
}

.charts-container {
  display: flex;
  width: 100%;
  height: 100%;
  gap: 16px;
}

.chart-card {
  flex: 1;
  height: 350px;
  background: var(--page-content-bg-strong);
  border-radius: 8px;
  box-shadow: var(--page-panel-shadow);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.chart-header {
  padding: 12px 16px;
  border-bottom: 1px solid var(--page-border-color);
  background-color: var(--page-content-bg);

  h3 {
    margin: 0;
    font-size: 16px;
    font-weight: 600;
    color: var(--page-text-color);
  }
}

.container :deep(.el-input__wrapper),
.container :deep(.el-select__wrapper),
.container :deep(.el-date-editor.el-input__wrapper),
.container :deep(.el-tree-select__wrapper),
.container :deep(.el-date-editor),
.container :deep(.el-tree-select) {
  background: #ffffff;
  color: #1f2937;
  box-shadow: 0 0 0 1px rgba(148, 163, 184, 0.22) inset;
}

.container :deep(.el-input),
.container :deep(.el-select),
.container :deep(.el-date-editor),
.container :deep(.el-tree-select),
.container :deep(.el-range-editor) {
  --el-input-bg-color: #ffffff;
  --el-fill-color-blank: #ffffff;
  --el-fill-color-light: #f5f7fb;
  --el-text-color-regular: #1f2937;
  --el-text-color-placeholder: #6b7280;
  --el-border-color: rgba(148, 163, 184, 0.22);
  --el-border-color-hover: rgba(47, 107, 255, 0.42);
  --el-border-color-focus: #2f6bff;
  --el-color-primary: #2f6bff;
}

.container :deep(.el-input__inner),
.container :deep(.el-select__selected-item),
.container :deep(.el-range-input),
.container :deep(.el-tree-select__placeholder),
.container :deep(.el-select__placeholder),
.container :deep(.el-range-separator),
.container :deep(.el-input__icon),
.container :deep(.el-select__caret),
.container :deep(.el-tree-select .el-input__inner),
.container :deep(.el-date-editor .el-range-input) {
  color: #1f2937;
}

.container :deep(.el-date-editor.el-input__wrapper.is-focus),
.container :deep(.el-tree-select__wrapper.is-focused),
.container :deep(.el-input__wrapper:hover),
.container :deep(.el-select__wrapper:hover) {
  background: #ffffff;
  box-shadow:
    0 0 0 1px rgba(47, 107, 255, 0.42) inset,
    0 0 0 3px rgba(47, 107, 255, 0.08);
}

.container :deep(.el-input__wrapper.is-disabled),
.container :deep(.el-select__wrapper.is-disabled),
.container :deep(.el-date-editor.el-input__wrapper.is-disabled) {
  background: #f5f7fb;
  color: #6b7280;
  box-shadow: 0 0 0 1px rgba(148, 163, 184, 0.18) inset;
}

.container :deep(.el-date-editor .el-range-input::placeholder),
.container :deep(.el-input__inner::placeholder),
.container :deep(.el-select__placeholder),
.container :deep(.el-tree-select__placeholder) {
  color: #6b7280;
}

.container :deep(.el-picker-panel),
.container :deep(.el-date-range-picker),
.container :deep(.alarm-screen-tree-popper),
.container :deep(.el-select-dropdown),
.container :deep(.el-popper.is-light) {
  background: #ffffff;
  color: #1f2937;
  border: 1px solid rgba(148, 163, 184, 0.22);
  box-shadow: 0 18px 40px rgba(15, 23, 42, 0.12);
}

.container :deep(.el-date-editor--daterange) {
  background: #ffffff;
}

.container :deep(.light-theme-field .el-input__wrapper),
.container :deep(.light-theme-field.el-input__wrapper),
.container :deep(.light-theme-field .el-select__wrapper),
.container :deep(.light-theme-field .el-range-editor),
.container :deep(.light-theme-field.el-date-editor),
.container :deep(.light-theme-field.el-select),
.container :deep(.light-theme-field.el-tree-select) {
  background: #ffffff !important;
  color: #1f2937 !important;
  box-shadow: 0 0 0 1px rgba(148, 163, 184, 0.22) inset !important;
  border-color: rgba(148, 163, 184, 0.22) !important;
}

.container :deep(.light-theme-field .el-input__inner),
.container :deep(.light-theme-field .el-range-input),
.container :deep(.light-theme-field .el-range-separator),
.container :deep(.light-theme-field .el-input__icon),
.container :deep(.light-theme-field .el-select__caret),
.container :deep(.light-theme-field .el-select__selected-item),
.container :deep(.light-theme-field .el-select__placeholder),
.container :deep(.light-theme-field .el-tree-select__placeholder) {
  color: #1f2937 !important;
}

.container :deep(.light-theme-field .el-input__wrapper:hover),
.container :deep(.light-theme-field .el-select__wrapper:hover),
.container :deep(.light-theme-field .el-input__wrapper.is-focus),
.container :deep(.light-theme-field .el-select__wrapper.is-focused),
.container :deep(.light-theme-field .el-range-editor.is-active) {
  background: #ffffff !important;
  box-shadow:
    0 0 0 1px rgba(47, 107, 255, 0.42) inset !important,
    0 0 0 3px rgba(47, 107, 255, 0.08) !important;
}

.container :deep(.el-picker-panel__body),
.container :deep(.el-date-range-picker__content),
.container :deep(.el-picker-panel__footer),
.container :deep(.el-scrollbar__view),
.container :deep(.el-tree),
.container :deep(.el-select-dropdown__wrap),
.container :deep(.el-select-dropdown__list) {
  background: #ffffff;
}

.container :deep(.el-date-picker__header-label),
.container :deep(.el-picker-panel__icon-btn),
.container :deep(.el-date-table th),
.container :deep(.el-date-table td .el-date-table-cell__text),
.container :deep(.el-month-table td .cell),
.container :deep(.el-year-table td .cell),
.container :deep(.el-select-dropdown__item),
.container :deep(.el-tree-node__label),
.container :deep(.el-checkbox__label),
.container :deep(.el-picker-panel__shortcut) {
  color: #1f2937;
}

.container :deep(.el-date-table td.in-range .el-date-table-cell),
.container :deep(.el-select-dropdown__item.hover),
.container :deep(.el-select-dropdown__item:hover),
.container :deep(.el-tree-node__content:hover),
.container :deep(.el-picker-panel__shortcut:hover) {
  background: rgba(47, 107, 255, 0.08);
  color: #1f2937;
}

.container :deep(.el-date-table td.today .el-date-table-cell__text),
.container :deep(.el-date-table td.available:hover .el-date-table-cell__text),
.container :deep(.el-tree-node.is-current > .el-tree-node__content .el-tree-node__label) {
  color: #2f6bff;
}

.chart-content {
  flex: 1;
  padding: 16px;
  height: calc(100% - 50px);
  overflow: hidden;
}

@media screen and (min-width: 1440px) {
  .header {
    .title {
      width: 410px;
    }
  }
}
</style>
