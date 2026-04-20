<template>
  <div class="classification-manage">
    <div class="page-title">
      <h2>数据分类管理</h2>
      <p>维护数据点分类结构，支持表格和树状两种查看方式。</p>
    </div>

    <div class="action-buttons">
      <el-button type="primary" @click="openAddDialog">新增分类</el-button>
      <el-button type="info" @click="exportClassification">导出分类</el-button>
      <el-button type="warning" @click="toggleSort">
        {{ isSorting ? '取消排序' : '分类排序' }}
      </el-button>
    </div>

    <div class="search-filter">
      <el-input
        v-model="searchQuery"
        placeholder="搜索分类名称或描述"
        style="width: 320px"
      />
      <el-select v-model="statusFilter" placeholder="按状态筛选" style="width: 160px">
        <el-option label="全部" value="all" />
        <el-option label="启用" value="true" />
        <el-option label="禁用" value="false" />
      </el-select>
      <el-button type="primary" @click="handleSearch">搜索</el-button>
    </div>

    <div class="view-toggle">
      <el-radio-group v-model="viewMode" size="small">
        <el-radio-button label="table">表格视图</el-radio-button>
        <el-radio-button label="tree">树状视图</el-radio-button>
      </el-radio-group>
    </div>

    <div v-if="viewMode === 'tree'" class="classification-tree">
      <el-tree
        :data="classificationTree"
        :props="treeProps"
        node-key="id"
        default-expand-all
        @node-click="handleTreeNodeClick"
      >
        <template #default="{ node, data }">
          <div class="tree-node-content">
            <span class="tree-node-label">{{ node.label }}</span>
            <span class="tree-node-actions">
              <el-tag :type="data.status ? 'success' : 'danger'" size="small" effect="plain">
                {{ data.status ? '启用' : '禁用' }}
              </el-tag>
              <el-button size="small" type="primary" @click.stop="viewClassification(data)">查看</el-button>
              <el-button size="small" type="success" @click.stop="editClassification(data)">编辑</el-button>
              <el-button size="small" type="danger" @click.stop="deleteClassification(data)">删除</el-button>
            </span>
          </div>
        </template>
      </el-tree>
    </div>

    <div v-else class="classification-list">
      <el-table :data="pagedClassificationList" style="width: 100%">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="分类名称" width="180" />
        <el-table-column prop="description" label="描述" />
        <el-table-column prop="parentId" label="父分类" width="160">
          <template #default="scope">
            {{ scope.row.parentId ? getParentName(scope.row.parentId) : '无' }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="140">
          <template #default="scope">
            <el-switch
              v-model="scope.row.status"
              active-text="启用"
              inactive-text="禁用"
              @change="updateStatus(scope.row)"
            />
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="180" />
        <el-table-column label="操作" width="240">
          <template #default="scope">
            <el-button size="small" type="primary" text @click="viewClassification(scope.row)">查看</el-button>
            <el-button size="small" type="success" text @click="editClassification(scope.row)">编辑</el-button>
            <el-button size="small" type="danger" text @click="deleteClassification(scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <div class="pagination">
      <el-pagination
        layout="total, sizes, prev, pager, next, jumper"
        :total="filteredClassificationList.length"
        :page-size="pageSize"
        :current-page="currentPage"
        :page-sizes="[10, 20, 50, 100]"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>

    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑分类' : '新增分类'" width="520px">
      <el-form :model="formData" label-width="100px">
        <el-form-item label="分类名称">
          <el-input v-model="formData.name" placeholder="请输入分类名称" />
        </el-form-item>
        <el-form-item label="父分类">
          <el-select v-model="formData.parentId" placeholder="选择父分类">
            <el-option label="无" value="" />
            <el-option v-for="item in classificationList" :key="item.id" :label="item.name" :value="item.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="formData.description" type="textarea" :rows="3" placeholder="请输入分类描述" />
        </el-form-item>
        <el-form-item label="状态">
          <el-switch v-model="formData.status" active-text="启用" inactive-text="禁用" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveClassification">保存</el-button>
        </span>
      </template>
    </el-dialog>

    <el-dialog v-model="viewDialogVisible" title="查看分类" width="520px">
      <el-form :model="viewFormData" label-width="100px">
        <el-form-item label="分类名称">
          <el-input v-model="viewFormData.name" disabled />
        </el-form-item>
        <el-form-item label="父分类">
          <el-input :value="viewFormData.parentId ? getParentName(viewFormData.parentId) : '无'" disabled />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="viewFormData.description" type="textarea" :rows="3" disabled />
        </el-form-item>
        <el-form-item label="状态">
          <el-input :value="viewFormData.status ? '启用' : '禁用'" disabled />
        </el-form-item>
        <el-form-item label="创建时间">
          <el-input v-model="viewFormData.createTime" disabled />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="viewDialogVisible = false">关闭</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script lang="ts" setup>
import { computed, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

type ClassificationItem = {
  id: number
  name: string
  description: string
  parentId: number | ''
  status: boolean
  createTime: string
}

const searchQuery = ref('')
const statusFilter = ref('all')
const currentPage = ref(1)
const pageSize = ref(10)

const dialogVisible = ref(false)
const isEdit = ref(false)
const formData = ref<ClassificationItem>({
  id: 0,
  name: '',
  parentId: '',
  description: '',
  status: true,
  createTime: '',
})

const viewDialogVisible = ref(false)
const viewFormData = ref<ClassificationItem>({
  id: 0,
  name: '',
  parentId: '',
  description: '',
  status: true,
  createTime: '',
})

const viewMode = ref<'table' | 'tree'>('table')
const isSorting = ref(false)
const sortDirection = ref<'ascending' | 'descending'>('ascending')

const treeProps = {
  children: 'children',
  label: 'name',
}

const defaultClassificationList: ClassificationItem[] = [
  { id: 1, name: '温度', description: '温度相关数据', parentId: '', status: true, createTime: '2026-01-01 00:00:00' },
  { id: 2, name: '湿度', description: '湿度相关数据', parentId: '', status: true, createTime: '2026-01-01 00:00:00' },
  { id: 3, name: '压力', description: '压力相关数据', parentId: '', status: true, createTime: '2026-01-01 00:00:00' },
  { id: 4, name: '流量', description: '流量相关数据', parentId: '', status: true, createTime: '2026-01-01 00:00:00' },
  { id: 5, name: '水温', description: '水温类数据', parentId: 1, status: true, createTime: '2026-01-02 00:00:00' },
  { id: 6, name: '室温', description: '室温类数据', parentId: 1, status: true, createTime: '2026-01-02 00:00:00' },
  { id: 7, name: '大气压力', description: '大气压力相关数据', parentId: 3, status: true, createTime: '2026-01-03 00:00:00' },
  { id: 8, name: '液体压力', description: '液体压力相关数据', parentId: 3, status: true, createTime: '2026-01-03 00:00:00' },
]

const loadClassificationFromLocalStorage = (): ClassificationItem[] => {
  try {
    const savedData = localStorage.getItem('classifications')
    return savedData ? JSON.parse(savedData) : defaultClassificationList
  } catch (error) {
    console.error('Error loading classifications from localStorage:', error)
    return defaultClassificationList
  }
}

const classificationList = ref<ClassificationItem[]>(loadClassificationFromLocalStorage())

const saveClassificationToLocalStorage = () => {
  localStorage.setItem('classifications', JSON.stringify(classificationList.value))
}

const filteredClassificationList = computed(() => {
  let result = [...classificationList.value]

  if (statusFilter.value !== 'all') {
    result = result.filter((item) => item.status.toString() === statusFilter.value)
  }

  if (searchQuery.value) {
    const keyword = searchQuery.value.toLowerCase()
    result = result.filter(
      (item) =>
        item.name.toLowerCase().includes(keyword) ||
        item.description.toLowerCase().includes(keyword),
    )
  }

  return result
})

const pagedClassificationList = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredClassificationList.value.slice(start, end)
})

const classificationTree = computed(() => {
  const map = new Map<number, ClassificationItem & { children: ClassificationItem[] }>()
  const tree: Array<ClassificationItem & { children: ClassificationItem[] }> = []

  classificationList.value.forEach((item) => {
    map.set(item.id, { ...item, children: [] })
  })

  map.forEach((item) => {
    if (!item.parentId) {
      tree.push(item)
      return
    }

    const parent = map.get(Number(item.parentId))
    parent?.children.push(item)
  })

  return tree
})

const getParentName = (parentId: number | '') => {
  const parent = classificationList.value.find((item) => item.id === parentId)
  return parent ? parent.name : '无'
}

const openAddDialog = () => {
  isEdit.value = false
  formData.value = {
    id: 0,
    name: '',
    parentId: '',
    description: '',
    status: true,
    createTime: '',
  }
  dialogVisible.value = true
}

const viewClassification = (row: ClassificationItem) => {
  viewFormData.value = { ...row }
  viewDialogVisible.value = true
}

const editClassification = (row: ClassificationItem) => {
  isEdit.value = true
  formData.value = { ...row }
  dialogVisible.value = true
}

const deleteClassification = (row: ClassificationItem) => {
  ElMessageBox.confirm(`确定要删除分类“${row.name}”吗？`, '删除确认', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      const hasChildren = classificationList.value.some((item) => item.parentId === row.id)
      if (hasChildren) {
        ElMessage.error('该分类下存在子分类，无法删除')
        return
      }

      classificationList.value = classificationList.value.filter((item) => item.id !== row.id)
      saveClassificationToLocalStorage()
      ElMessage.success('删除成功')
    })
    .catch(() => {})
}

const updateStatus = (row: ClassificationItem) => {
  saveClassificationToLocalStorage()
  ElMessage.success(`分类“${row.name}”状态已更新`)
}

const saveClassification = () => {
  if (!formData.value.name) {
    ElMessage.error('分类名称不能为空')
    return
  }

  if (isEdit.value) {
    const index = classificationList.value.findIndex((item) => item.id === formData.value.id)
    if (index !== -1) classificationList.value[index] = { ...formData.value }
  } else {
    classificationList.value.push({
      ...formData.value,
      id: Math.max(0, ...classificationList.value.map((item) => item.id)) + 1,
      createTime: new Date().toISOString().slice(0, 19).replace('T', ' '),
    })
  }

  saveClassificationToLocalStorage()
  dialogVisible.value = false
  ElMessage.success('保存成功')
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  currentPage.value = 1
}

const handleCurrentChange = (current: number) => {
  currentPage.value = current
}

const exportClassification = () => {
  const csvContent = [
    ['ID', '分类名称', '父分类', '描述', '状态', '创建时间'],
    ...classificationList.value.map((item) => [
      item.id,
      item.name,
      item.parentId ? getParentName(item.parentId) : '无',
      item.description,
      item.status ? '启用' : '禁用',
      item.createTime,
    ]),
  ]
    .map((row) => row.join(','))
    .join('\n')

  const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `分类数据_${new Date().toISOString().slice(0, 10)}.csv`
  link.click()
  ElMessage.success('导出成功')
}

const toggleSort = () => {
  isSorting.value = !isSorting.value
  if (!isSorting.value) return

  classificationList.value.sort((a, b) => {
    const result = a.name.localeCompare(b.name)
    return sortDirection.value === 'ascending' ? result : -result
  })
  sortDirection.value = sortDirection.value === 'ascending' ? 'descending' : 'ascending'
  saveClassificationToLocalStorage()
  ElMessage.success('排序完成')
}

const handleTreeNodeClick = (_data: ClassificationItem) => {}

const handleSearch = () => {
  currentPage.value = 1
  ElMessage.success('搜索完成')
}
</script>

<style scoped lang="scss">
.classification-manage {
  padding: 24px;
  background-color: var(--background-color);
  min-height: calc(100vh - 120px);
}

.page-title {
  margin-bottom: 24px;

  h2 {
    margin: 0 0 8px;
    color: var(--text-color);
    font-size: 22px;
  }

  p {
    margin: 0;
    color: var(--muted-text-color);
  }
}

.action-buttons,
.search-filter,
.dialog-footer {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
}

.action-buttons,
.search-filter,
.view-toggle,
.classification-list,
.classification-tree {
  margin-bottom: 24px;
}

.classification-list,
.classification-tree {
  background: var(--content-bg);
  border: 1px solid var(--border-color);
  border-radius: 12px;
  overflow: hidden;
}

.classification-tree {
  padding: 20px;
}

.tree-node-content {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.tree-node-actions,
.pagination {
  display: flex;
  align-items: center;
  gap: 8px;
}

.pagination,
.dialog-footer {
  justify-content: flex-end;
}

@media (max-width: 768px) {
  .classification-manage {
    padding: 16px;
  }

  .action-buttons,
  .search-filter,
  .tree-node-content {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>
