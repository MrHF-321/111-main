<template>
  <div class="real-time-data-manage">
    <div class="page-header">
      <div>
        <h2>实时数据管理</h2>
        <p>管理并查看所有实时数据点，支持筛选、分页和编辑。</p>
      </div>
    </div>

    <div class="filter-card">
      <el-input
        v-model="searchQuery"
        placeholder="搜索数据点名称或描述"
        clearable
        class="filter-input"
        @keyup.enter="queryData"
      />
      <el-select
        v-model="categoryFilter"
        placeholder="按分类筛选"
        class="filter-select"
      >
        <el-option label="全部" value="all" />
        <el-option label="温度" value="温度" />
        <el-option label="湿度" value="湿度" />
        <el-option label="压力" value="压力" />
        <el-option label="流量" value="流量" />
      </el-select>
      <el-button type="primary" :loading="loading" @click="queryData">
        查询数据
      </el-button>
    </div>

    <div class="table-card">
      <div class="table-head">
        <div>
          <h3>数据点列表</h3>
          <span>共 {{ total }} 条数据</span>
        </div>
      </div>

      <el-table
        :data="filteredDataPoints"
        v-loading="loading"
        class="data-table"
        stripe
        border
        fit
        table-layout="auto"
        style="width: 100%"
      >
        <el-table-column prop="id" label="ID" width="88" align="center" />
        <el-table-column prop="name" label="数据点名称" min-width="220" show-overflow-tooltip />
        <el-table-column prop="category" label="分类" min-width="120" align="center">
          <template #default="scope">
            <el-tag :type="getCategoryType(scope.row.category)">
              {{ scope.row.category }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="value" label="当前值" min-width="120" align="center" />
        <el-table-column prop="unit" label="单位" min-width="100" align="center" />
        <el-table-column prop="status" label="状态" min-width="120" align="center">
          <template #default="scope">
            <el-tag :type="scope.row.status === 'normal' ? 'success' : 'warning'">
              {{ scope.row.status === 'normal' ? '正常' : '异常' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="updateTime" label="更新时间" min-width="180" align="center" />
        <el-table-column label="操作" width="170" fixed="right" align="center">
          <template #default="scope">
            <el-button size="small" type="primary" text @click="viewDetails(scope.row)">
              查看
            </el-button>
            <el-button size="small" type="success" text @click="editDataPoint(scope.row)">
              编辑
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <div class="pagination-wrap">
      <el-pagination
        layout="total, sizes, prev, pager, next, jumper"
        :total="total"
        :page-size="pageSize"
        :current-page="currentPage"
        :page-sizes="[10, 20, 50, 100]"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>

    <el-dialog v-model="dialogVisible" title="数据点详情" width="640px">
      <div v-if="selectedDataPoint" class="data-point-details">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="数据点名称">
            {{ selectedDataPoint.name }}
          </el-descriptions-item>
          <el-descriptions-item label="分类">
            {{ selectedDataPoint.category }}
          </el-descriptions-item>
          <el-descriptions-item label="当前值">
            {{ selectedDataPoint.value }} {{ selectedDataPoint.unit }}
          </el-descriptions-item>
          <el-descriptions-item label="状态">
            {{ selectedDataPoint.status === 'normal' ? '正常' : '异常' }}
          </el-descriptions-item>
          <el-descriptions-item label="更新时间">
            {{ selectedDataPoint.updateTime }}
          </el-descriptions-item>
          <el-descriptions-item label="创建时间">
            {{ selectedDataPoint.createTime }}
          </el-descriptions-item>
          <el-descriptions-item label="描述" :span="2">
            {{ selectedDataPoint.description }}
          </el-descriptions-item>
        </el-descriptions>
      </div>
    </el-dialog>

    <el-dialog v-model="editDialogVisible" title="编辑数据点" width="640px">
      <div v-if="editData" class="data-point-edit">
        <el-form :model="editData" label-width="100px">
          <el-form-item label="数据点名称">
            <el-input v-model="editData.name" placeholder="请输入数据点名称" />
          </el-form-item>
          <el-form-item label="分类">
            <el-select v-model="editData.category" placeholder="请选择分类">
              <el-option label="温度" value="温度" />
              <el-option label="湿度" value="湿度" />
              <el-option label="压力" value="压力" />
              <el-option label="流量" value="流量" />
            </el-select>
          </el-form-item>
          <el-form-item label="当前值">
            <el-input v-model="editData.value" type="number" placeholder="请输入当前值" />
          </el-form-item>
          <el-form-item label="单位">
            <el-input v-model="editData.unit" placeholder="请输入单位" />
          </el-form-item>
          <el-form-item label="状态">
            <el-select v-model="editData.status" placeholder="请选择状态">
              <el-option label="正常" value="normal" />
              <el-option label="异常" value="warning" />
            </el-select>
          </el-form-item>
          <el-form-item label="描述">
            <el-input
              v-model="editData.description"
              type="textarea"
              :rows="4"
              placeholder="请输入描述"
            />
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="editDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveEdit">保存修改</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { mockDataPoints, type DataPoint } from '@/mock/dataPoints'

const searchQuery = ref('')
const categoryFilter = ref('all')

const total = ref(10)
const pageSize = ref(10)
const currentPage = ref(1)
const loading = ref(false)

const defaultData = mockDataPoints

const loadDataFromLocalStorage = (): DataPoint[] => {
  try {
    const savedData = localStorage.getItem('dataPoints')
    return savedData ? JSON.parse(savedData) : defaultData
  } catch (error) {
    console.error('Error loading data from localStorage:', error)
    return defaultData
  }
}

const dataPoints = ref<DataPoint[]>(loadDataFromLocalStorage())
const allFilteredData = ref<DataPoint[]>([...dataPoints.value])
const filteredDataPoints = ref<DataPoint[]>([...dataPoints.value])

const initData = () => {
  allFilteredData.value = [...dataPoints.value]
  total.value = dataPoints.value.length
  applyPagination()
}

const applyPagination = () => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  filteredDataPoints.value = allFilteredData.value.slice(start, end)
}

initData()

const dialogVisible = ref(false)
const selectedDataPoint = ref<DataPoint | null>(null)

const editDialogVisible = ref(false)
const editData = ref<DataPoint | null>(null)

const queryData = async () => {
  loading.value = true
  currentPage.value = 1

  try {
    let result = [...dataPoints.value]

    if (searchQuery.value) {
      const keyword = searchQuery.value.toLowerCase()
      result = result.filter(
        (item) =>
          item.name.toLowerCase().includes(keyword) ||
          item.description.toLowerCase().includes(keyword),
      )
    }

    if (categoryFilter.value !== 'all') {
      result = result.filter((item) => item.category === categoryFilter.value)
    }

    allFilteredData.value = result
    total.value = result.length
    applyPagination()

    ElMessage.success('查询成功')
  } catch (error) {
    ElMessage.error('查询失败')
  } finally {
    loading.value = false
  }
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  currentPage.value = 1
  applyPagination()
}

const handleCurrentChange = (current: number) => {
  currentPage.value = current
  applyPagination()
}

const getCategoryType = (category: string) => {
  const typeMap: Record<string, 'primary' | 'success' | 'warning' | 'info'> = {
    温度: 'primary',
    湿度: 'success',
    压力: 'warning',
    流量: 'info',
  }
  return typeMap[category] || 'info'
}

const viewDetails = (row: DataPoint) => {
  selectedDataPoint.value = row
  dialogVisible.value = true
}

const editDataPoint = (row: DataPoint) => {
  editData.value = { ...row }
  editDialogVisible.value = true
}

const saveDataToLocalStorage = () => {
  try {
    localStorage.setItem('dataPoints', JSON.stringify(dataPoints.value))
  } catch (error) {
    console.error('Error saving data to localStorage:', error)
  }
}

const saveEdit = async () => {
  if (!editData.value) return

  try {
    const index = dataPoints.value.findIndex((item) => item.id === editData.value!.id)
    if (index !== -1) {
      dataPoints.value[index] = { ...editData.value }
      saveDataToLocalStorage()
      await queryData()
      editDialogVisible.value = false
      ElMessage.success('修改成功')
    }
  } catch (error) {
    ElMessage.error('修改失败')
  }
}
</script>

<style scoped lang="scss">
.real-time-data-manage {
  min-height: calc(100vh - 120px);
  padding: 24px;
  background:
    radial-gradient(circle at top right, rgba(64, 158, 255, 0.08), transparent 30%),
    linear-gradient(
      180deg,
      color-mix(in srgb, var(--background-color) 92%, white 8%) 0%,
      color-mix(in srgb, var(--background-color) 96%, var(--content-bg) 4%) 100%
    );
}

.page-header {
  margin-bottom: 20px;

  h2 {
    margin: 0 0 8px;
    color: var(--text-color);
    font-size: 24px;
    font-weight: 700;
  }

  p {
    margin: 0;
    color: var(--muted-text-color);
    font-size: 14px;
  }
}

.filter-card,
.table-card {
  background: color-mix(in srgb, var(--content-bg-strong) 94%, transparent 6%);
  border: 1px solid color-mix(in srgb, var(--border-color) 88%, white 12%);
  border-radius: 18px;
  box-shadow: var(--panel-shadow);
}

.filter-card {
  margin-bottom: 20px;
  padding: 18px 20px;
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
}

.filter-input {
  width: 340px;
  max-width: 100%;
}

.filter-select {
  width: 180px;
}

.table-card {
  overflow: hidden;
}

.table-head {
  padding: 18px 20px 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;

  h3 {
    margin: 0;
    color: var(--text-color);
    font-size: 18px;
  }

  span {
    display: inline-block;
    margin-top: 4px;
    color: var(--muted-text-color);
    font-size: 13px;
  }
}

.data-table {
  width: 100%;

  :deep(.el-table__header th) {
    background: var(--table-header-bg);
    color: var(--muted-text-color);
    font-weight: 600;
  }

  :deep(.el-table),
  :deep(.el-table__inner-wrapper),
  :deep(.el-table tr),
  :deep(.el-table td.el-table__cell) {
    background: transparent;
    color: var(--text-color);
  }

  :deep(.el-table--border::before),
  :deep(.el-table__inner-wrapper::before),
  :deep(.el-table__border-left-patch) {
    background: var(--border-color);
  }

  :deep(.el-table--border),
  :deep(.el-table td.el-table__cell),
  :deep(.el-table th.el-table__cell.is-leaf) {
    border-color: var(--border-color);
  }

  :deep(.el-table__body tr:hover > td.el-table__cell) {
    background: color-mix(in srgb, var(--content-bg) 86%, transparent 14%);
  }

  :deep(.el-table__cell) {
    padding: 14px 0;
  }

  :deep(.cell) {
    white-space: nowrap;
  }
}

.pagination-wrap {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.data-point-details {
  padding-top: 4px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.real-time-data-manage {
  :deep(.el-input__wrapper),
  :deep(.el-select__wrapper),
  :deep(.el-textarea__inner),
  :deep(.el-input-number__decrease),
  :deep(.el-input-number__increase) {
    background: var(--input-bg);
    color: var(--text-color);
    box-shadow: 0 0 0 1px var(--border-color) inset;
  }

  :deep(.el-input__inner),
  :deep(.el-textarea__inner),
  :deep(.el-select__selected-item),
  :deep(.el-select__placeholder),
  :deep(.el-dialog__title),
  :deep(.el-descriptions__label),
  :deep(.el-descriptions__content) {
    color: var(--text-color);
  }

  :deep(.el-dialog),
  :deep(.el-dialog__body),
  :deep(.el-descriptions),
  :deep(.el-descriptions__body),
  :deep(.el-descriptions__table) {
    background: var(--content-bg-strong);
    color: var(--text-color);
  }

  :deep(.el-descriptions__cell),
  :deep(.el-descriptions__label.is-bordered-label),
  :deep(.el-descriptions__content.is-bordered-content) {
    background: var(--content-bg-strong);
    border-color: var(--border-color);
  }
}

@media (max-width: 900px) {
  .real-time-data-manage {
    padding: 16px;
  }

  .filter-card {
    align-items: stretch;
  }

  .filter-input,
  .filter-select {
    width: 100%;
  }
}
</style>
