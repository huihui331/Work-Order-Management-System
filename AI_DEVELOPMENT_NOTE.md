# AI 辅助开发说明文档

> 项目：工单管理系统（Work Order Management System）  
> 技术栈：Vue 3 + Pinia + Vue Router + Ant Design Vue + ECharts + Less  
> 开发时间：2026 年 3 月

---

## 一、使用了哪些 AI 工具？

| 工具 | 用途 |
|------|------|
| **Cursor（claude-4.6-sonnet）** | 主力开发工具，负责代码生成、架构设计、Bug 修复与迭代修改 |
| **Cursor 内置 AI 对话** | 通过自然语言描述需求，直接生成完整组件与配置文件 |

整个项目在 **Cursor IDE** 中通过 AI 对话驱动完成，开发者以自然语言描述功能需求，AI 负责输出代码，开发者负责审查、测试和提出修改指令。

---

## 二、哪些代码是 AI 辅助生成的？你做了哪些修改？

### 2.1 AI 生成的部分（初稿）

以下文件均由 AI 根据需求描述一次性生成初稿：

```
src/
├── main.js                   # 应用入口，注册插件
├── App.vue                   # 根组件
├── router/index.js           # 路由配置 + 导航守卫
├── store/auth.js             # 用户登录状态与权限（Pinia）
├── store/workorders.js       # 工单数据 + 图表聚合计算
├── views/Login.vue           # 登录页 UI 与逻辑
├── views/Dashboard.vue       # 主页（统计卡片 + 表格 + 图表）
└── components/HoursChart.vue # ECharts 柱状图封装
```

配置文件同样由 AI 生成：

```
package.json       # 依赖版本选型
vite.config.js     # Less 预处理器配置 + 路径别名
index.html         # HTML 入口
```

### 2.2 人工介入的修改

#### 修改一：权限控制逻辑调整（核心改动）

**问题：** AI 初稿中 Delete 按钮对普通用户仅做了 `disabled`（禁用），按钮本体仍然可见，不符合"仅管理员**可见**"的需求。

**修改方案：**

```diff
- <!-- 初稿：禁用按钮，普通用户仍可看见 -->
- <a-button :disabled="!isAdmin">Delete</a-button>

+ <!-- 修改后：仅管理员渲染按钮，普通用户显示 — -->
+ <a-popconfirm v-if="isAdmin" ...>
+   <a-button type="primary" danger>Delete</a-button>
+ </a-popconfirm>
+ <span v-else>—</span>
```

**同步修改：** 将 `columns` 从静态数组改为 `computed`，普通用户登录时整个 Action 列（含列头）都不渲染：

```js
// 修改前：静态列定义，Action 列始终存在
const columns = [ ...baseColumns, { title: 'Action', key: 'action' } ]

// 修改后：根据权限动态计算列
const columns = computed(() =>
  isAdmin.value
    ? [...baseColumns, { title: 'Action', key: 'action', width: 100, align: 'center' }]
    : baseColumns
)
```

#### 修改二：删除底部冗余提示

初稿在表格底部添加了一条 `"仅管理员可执行删除操作"` 的警告 Alert。修改权限逻辑后该提示已无必要（列本身不可见），予以删除，避免 UI 冗余。

---

## 三、项目中最满意 / 最难处理的点

### ✅ 最满意的点：图表与表格的响应式联动

**实现原理：** 工单数据存储在 Pinia store 中，ECharts 图表所需的 `names` 和 `values` 通过 `computed` 实时聚合：

```js
// store/workorders.js
const chartData = computed(() => {
  const map = {}
  orders.value.forEach(o => {
    map[o.project] = (map[o.project] || 0) + o.hours
  })
  return { names: Object.keys(map), values: Object.values(map) }
})
```

HoursChart 组件通过 `watch` 监听 props 变化，自动调用 `setOption` 刷新图表：

```js
watch(
  () => [props.names, props.values],
  () => chartInstance.setOption(buildOption(), true),
  { deep: true }
)
```

**效果：** 管理员删除任意一条工单后，柱状图立即同步更新，无需手动刷新或额外的事件总线，整个数据流完全响应式，逻辑简洁且可靠。

---

### ⚠️ 最难处理的点：权限控制的"可见性"与"禁用"的边界

表面上看，"普通用户不能删除"有两种实现方式：

| 方案 | 实现 | 问题 |
|------|------|------|
| `disabled` | 按钮灰显，点击无效 | 按钮依然**可见**，用户体验差，且不符合需求 |
| `v-if` | 按钮完全不渲染 | 符合"仅管理员可见"，但需要同步处理列定义 |

难点在于：仅用 `v-if` 隐藏单元格内的按钮，列头 "Action" 仍然存在，会出现一列空白表头。需要将列定义也改为 `computed`，根据权限动态决定是否追加该列——这是一个**模板层与数据层需要同步联动**的典型问题，容易只改其中一处而遗漏另一处。

最终方案将权限判断统一收敛到 `computed columns` 中，模板层只做渲染，逻辑层集中管理，避免了权限判断散落在多处导致的维护困难。

---

## 四、总结

本项目验证了 **AI 辅助开发**的典型工作流：

```
需求描述 → AI 生成初稿 → 人工审查测试 → 发现问题 → 自然语言描述修改意图 → AI 定点修改 → 验证
```

AI 在**架构搭建、样板代码、UI 布局**上效率极高，能在几分钟内产出可运行的完整项目骨架。人工介入的价值在于**需求理解的精确性**（"可见"≠"禁用"）和**全局一致性检查**（改了模板还要改列定义）。两者结合，是当前阶段效率最高的前端开发方式。
