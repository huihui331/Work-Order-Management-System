<template>
  <div class="dashboard-layout">
    <!-- Header -->
    <header class="top-header">
      <div class="header-left">
        <div class="header-logo">WO</div>
        <span class="header-title">工单管理系统</span>
      </div>
      <div class="header-right">
        <a-tag :color="isAdmin ? 'blue' : 'default'" class="role-tag">
          <template #icon>
            <CrownOutlined v-if="isAdmin" />
            <UserOutlined v-else />
          </template>
          {{ isAdmin ? '管理员' : '普通用户' }}
        </a-tag>
        <span class="username">{{ username }}</span>
        <a-button size="small" @click="handleLogout" class="logout-btn">
          <template #icon><LogoutOutlined /></template>
          退出
        </a-button>
      </div>
    </header>

    <!-- Main content -->
    <main class="main-content">
      <!-- Stats cards -->
      <div class="stats-row">
        <div class="stat-card">
          <div class="stat-icon blue"><FileTextOutlined /></div>
          <div class="stat-info">
            <span class="stat-value">{{ orders.length }}</span>
            <span class="stat-label">工单总数</span>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon green"><ClockCircleOutlined /></div>
          <div class="stat-info">
            <span class="stat-value">{{ totalHours.toFixed(1) }}</span>
            <span class="stat-label">总工时 (h)</span>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon orange"><ThunderboltOutlined /></div>
          <div class="stat-info">
            <span class="stat-value">{{ overtimeCount }}</span>
            <span class="stat-label">加班工单</span>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon purple"><ApartmentOutlined /></div>
          <div class="stat-info">
            <span class="stat-value">{{ projectCount }}</span>
            <span class="stat-label">涉及项目</span>
          </div>
        </div>
      </div>

      <!-- Content grid -->
      <div class="content-grid">
        <!-- Table section -->
        <div class="card table-card">
          <div class="card-header">
            <span class="card-title">
              <UnorderedListOutlined class="card-icon" />
              工单列表
            </span>
            <a-badge :count="orders.length" :style="{ backgroundColor: '#1976d2' }" />
          </div>

          <a-table
            :columns="columns"
            :data-source="orders"
            :pagination="false"
            row-key="id"
            size="middle"
            class="work-table"
            :scroll="{ x: 600 }"
          >
            <template #bodyCell="{ column, record }">
              <template v-if="column.key === 'overtime'">
                <a-tag :color="record.overtime ? 'orange' : 'green'" class="overtime-tag">
                  <template #icon>
                    <ThunderboltOutlined v-if="record.overtime" />
                    <CheckCircleOutlined v-else />
                  </template>
                  {{ record.overtime ? '加班' : '正常' }}
                </a-tag>
              </template>

              <template v-else-if="column.key === 'hours'">
                <span class="hours-val">{{ record.hours }} h</span>
              </template>

              <template v-else-if="column.key === 'action'">
                <a-popconfirm
                  v-if="isAdmin"
                  title="确认删除该工单？"
                  ok-text="删除"
                  cancel-text="取消"
                  ok-type="danger"
                  @confirm="handleDelete(record.id)"
                >
                  <a-button type="primary" danger size="small">
                    <template #icon><DeleteOutlined /></template>
                    Delete
                  </a-button>
                </a-popconfirm>
                <span v-else>—</span>
              </template>
            </template>
          </a-table>

        </div>

        <!-- Chart section -->
        <div class="card chart-card">
          <div class="card-header">
            <span class="card-title">
              <BarChartOutlined class="card-icon" />
              项目工时分布
            </span>
          </div>
          <HoursChart :names="chartData.names" :values="chartData.values" />
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import {
  UserOutlined,
  CrownOutlined,
  LogoutOutlined,
  DeleteOutlined,
  ThunderboltOutlined,
  CheckCircleOutlined,
  FileTextOutlined,
  ClockCircleOutlined,
  ApartmentOutlined,
  UnorderedListOutlined,
  BarChartOutlined
} from '@ant-design/icons-vue'
import { message } from 'ant-design-vue'
import { useAuthStore } from '@/store/auth'
import { useWorkOrderStore } from '@/store/workorders'
import HoursChart from '@/components/HoursChart.vue'

const router = useRouter()
const auth = useAuthStore()
const workOrderStore = useWorkOrderStore()

const username = computed(() => auth.username)
const isAdmin = computed(() => auth.isAdmin)
const orders = computed(() => workOrderStore.orders)
const chartData = computed(() => workOrderStore.chartData)

const totalHours = computed(() => orders.value.reduce((s, o) => s + o.hours, 0))
const overtimeCount = computed(() => orders.value.filter(o => o.overtime).length)
const projectCount = computed(() => new Set(orders.value.map(o => o.project)).size)

const baseColumns = [
  {
    title: 'ID',
    dataIndex: 'id',
    key: 'id',
    width: 70,
    align: 'center'
  },
  {
    title: 'Project Name',
    dataIndex: 'project',
    key: 'project',
    ellipsis: true
  },
  {
    title: 'Overtime',
    dataIndex: 'overtime',
    key: 'overtime',
    width: 100,
    align: 'center'
  },
  {
    title: 'Hours',
    dataIndex: 'hours',
    key: 'hours',
    width: 90,
    align: 'center'
  },
  {
    title: 'Created At',
    dataIndex: 'created_at',
    key: 'created_at',
    width: 160
  }
]

const columns = computed(() =>
  isAdmin.value
    ? [...baseColumns, { title: 'Action', key: 'action', width: 100, align: 'center' }]
    : baseColumns
)

function handleDelete(id) {
  workOrderStore.deleteOrder(id)
  message.success(`工单 #${id} 已删除`)
}

function handleLogout() {
  auth.logout()
  message.info('已退出登录')
  router.push('/login')
}
</script>

<style lang="less" scoped>
@primary: #1976d2;
@header-h: 60px;

.dashboard-layout {
  min-height: 100vh;
  background: #f0f2f5;
  display: flex;
  flex-direction: column;
}

// ── Header ──────────────────────────────────────────
.top-header {
  height: @header-h;
  background: linear-gradient(135deg, #1a237e, #1565c0);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 28px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.2);
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.header-logo {
  width: 36px;
  height: 36px;
  background: rgba(255, 255, 255, 0.15);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 700;
  color: #fff;
  letter-spacing: 0.5px;
}

.header-title {
  font-size: 17px;
  font-weight: 600;
  color: #fff;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.role-tag {
  font-size: 12px;
  font-weight: 500;
}

.username {
  color: rgba(255, 255, 255, 0.85);
  font-size: 14px;
}

.logout-btn {
  background: rgba(255, 255, 255, 0.12);
  border-color: rgba(255, 255, 255, 0.3);
  color: #fff;
  font-size: 12px;

  &:hover {
    background: rgba(255, 255, 255, 0.22);
    border-color: rgba(255, 255, 255, 0.5);
    color: #fff;
  }
}

// ── Main content ─────────────────────────────────────
.main-content {
  flex: 1;
  padding: 24px 28px;
  max-width: 1400px;
  width: 100%;
  margin: 0 auto;
}

// ── Stats row ────────────────────────────────────────
.stats-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 24px;
}

.stat-card {
  background: #fff;
  border-radius: 12px;
  padding: 20px 24px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  transition: box-shadow 0.2s;

  &:hover {
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  }
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;

  &.blue   { background: #e3f2fd; color: #1976d2; }
  &.green  { background: #e8f5e9; color: #388e3c; }
  &.orange { background: #fff3e0; color: #f57c00; }
  &.purple { background: #ede7f6; color: #7b1fa2; }
}

.stat-info {
  display: flex;
  flex-direction: column;
}

.stat-value {
  font-size: 26px;
  font-weight: 700;
  color: #1a1a2e;
  line-height: 1;
}

.stat-label {
  font-size: 12px;
  color: #888;
  margin-top: 4px;
}

// ── Content grid ─────────────────────────────────────
.content-grid {
  display: grid;
  grid-template-columns: 1fr 420px;
  gap: 20px;
  align-items: start;
}

.card {
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  overflow: hidden;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #f0f0f0;
}

.card-title {
  font-size: 15px;
  font-weight: 600;
  color: #1a1a2e;
  display: flex;
  align-items: center;
  gap: 8px;
}

.card-icon {
  color: @primary;
  font-size: 16px;
}

// ── Table ─────────────────────────────────────────────
.work-table {
  :deep(.ant-table-thead > tr > th) {
    background: #f8f9fc;
    font-weight: 600;
    font-size: 13px;
    color: #555;
    border-bottom: 1px solid #eef0f5;
  }

  :deep(.ant-table-tbody > tr > td) {
    font-size: 13px;
    color: #333;
  }

  :deep(.ant-table-tbody > tr:hover > td) {
    background: #f0f6ff;
  }
}

.overtime-tag {
  font-size: 12px;
}

.hours-val {
  font-weight: 600;
  color: @primary;
}

.permission-hint {
  :deep(.ant-alert-banner) {
    border-radius: 0;
  }
}

// ── Chart ─────────────────────────────────────────────
.chart-card {
  .card-header {
    margin-bottom: 0;
  }
}

// ── Responsive ───────────────────────────────────────
@media (max-width: 1100px) {
  .content-grid {
    grid-template-columns: 1fr;
  }

  .stats-row {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 600px) {
  .main-content {
    padding: 16px;
  }

  .stats-row {
    grid-template-columns: 1fr 1fr;
    gap: 12px;
  }

  .header-title {
    display: none;
  }
}
</style>
