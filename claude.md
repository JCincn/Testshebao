# 五险一金计算器项目 - 上下文管理中枢

> 本文件是项目的核心规划文档，所有开发工作将严格遵循本文档的定义。如需修改，请先更新本文档并说明原因。

---

## 1. 项目概述

### 1.1 项目目标
构建一个"五险一金"计算器 Web 应用，根据预设的员工工资数据和城市社保标准，自动计算公司为每位员工应缴纳的社保公积金费用。

### 1.2 技术栈
| 层级 | 技术选型 |
|------|----------|
| 前端框架 | Next.js (App Router) |
| UI/样式 | Tailwind CSS |
| 后端/数据库 | Supabase (PostgreSQL) |
| Excel 处理 | xlsx 库 |

---

## 2. 数据库设计 (Supabase)

### 2.1 cities 表（城市社保标准表）
| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | int | 主键 |
| city_name | text | 城市名（固定使用"佛山"） |
| year | text | 年份（如 "2024"） |
| base_min | int | 社保基数下限 |
| base_max | int | 社保基数上限 |
| rate | float | 综合缴纳比例（如 0.14 = 14%） |

### 2.2 salaries 表（员工工资表）
| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | int | 主键 |
| employee_id | text | 员工工号 |
| employee_name | text | 员工姓名 |
| month | text | 年份月份（YYYYMM 格式） |
| salary_amount | int | 该月工资金额 |

### 2.3 results 表（计算结果表）
| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | int | 主键 |
| employee_name | text | 员工姓名 |
| avg_salary | float | 年度月平均工资 |
| contribution_base | float | 最终缴费基数 |
| company_fee | float | 公司缴纳金额 |

---

## 3. 核心 API 设计

### 3.1 上传数据接口
**路径**: `POST /api/upload`
**功能**: 接收两个 Excel 文件，分别导入到 cities 和 salaries 表
**请求**:
- `FormData` 包含两个文件字段：`citiesFile` 和 `salariesFile`

**响应**:
```json
{
  "success": true,
  "message": "数据上传成功",
  "citiesCount": 1,
  "salariesCount": 36
}
```

### 3.2 执行计算接口
**路径**: `POST /api/calculate`
**功能**: 执行社保计算，清空并重新写入 results 表

**计算逻辑**:
1. 清空 results 表
2. 从 salaries 表读取所有数据
3. 按 employee_name 分组，计算年度月平均工资
4. 从 cities 表获取佛山的数据（base_min, base_max, rate）
5. 对每位员工确定缴费基数：
   - 平均工资 < base_min → 使用 base_min
   - 平均工资 > base_max → 使用 base_max
   - 否则 → 使用平均工资
6. 计算公司应缴金额 = 缴费基数 × rate
7. 将结果存入 results 表

**响应**:
```json
{
  "success": true,
  "message": "计算完成",
  "resultsCount": 3
}
```

### 3.3 获取结果接口
**路径**: `GET /api/results`
**功能**: 返回所有计算结果

**响应**:
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "employee_name": "张三",
      "avg_salary": 30000,
      "contribution_base": 26421,
      "company_fee": 3698.94
    }
  ]
}
```

### 3.4 导出结果接口
**路径**: `GET /api/export`
**功能**: 将 results 表数据导出为 Excel 文件下载

---

## 4. 前端页面设计

### 4.1 主页 `/`
**布局**:
```
┌─────────────────────────────────────────────┐
│           五险一金计算器                      │
├──────────────────┬──────────────────────────┤
│   ┌────────────┐ │   ┌────────────┐        │
│   │ 数据上传    │ │   │ 结果查询    │        │
│   │ [图标/说明] │ │   │ [图标/说明] │        │
│   └────────────┘ │   └────────────┘        │
└──────────────────┴──────────────────────────┘
```
- 两个卡片，水平排列（移动端垂直）
- 点击整个卡片跳转对应页面

### 4.2 数据上传页 `/upload`
**功能**:
- 文件上传区域（支持拖拽）
  - 城市社保标准文件 (`cities.xlsx`)
  - 员工工资文件 (`salaries.xlsx`)
- "上传数据" 按钮
- "执行计算并存储结果" 按钮
- 显示操作结果提示

### 4.3 结果展示页 `/results`
**功能**:
- 表格展示所有计算结果
- "导出 Excel" 按钮

**表格列**:
| 员工姓名 | 年度月平均工资 | 缴费基数 | 公司应缴金额 |
|----------|----------------|----------|--------------|
| 张三 | ¥30,000 | ¥26,421 | ¥3,698.94 |
| ... | ... | ... | ... |

---

## 5. 项目目录结构

```
shebaojisuan/
├── app/
│   ├── layout.tsx          # 根布局
│   ├── page.tsx            # 主页
│   ├── upload/
│   │   └── page.tsx        # 上传页
│   ├── results/
│   │   └── page.tsx        # 结果页
│   └── api/
│       ├── upload/
│       │   └── route.ts    # 上传 API
│       ├── calculate/
│       │   └── route.ts    # 计算 API
│       ├── results/
│       │   └── route.ts    # 获取结果 API
│       └── export/
│           └── route.ts    # 导出 API
├── lib/
│   ├── supabase.ts         # Supabase 客户端
│   └── utils.ts            # 工具函数
├── components/
│   ├── Card.tsx            # 卡片组件
│   └── ResultsTable.tsx    # 结果表格组件
├── public/
│   └── cities.xlsx         # 示例数据文件
├── .env.local              # 环境变量
├── tailwind.config.js      # Tailwind 配置
├── next.config.js          # Next.js 配置
└── package.json
```

---

## 6. 环境变量配置

在项目根目录创建 `.env.local` 文件：

```env
# Supabase 配置
NEXT_PUBLIC_SUPABASE_URL=你的Supabase项目URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=你的Supabase匿名密钥
```

获取方式：
1. 登录 Supabase 控制台
2. 选择项目 → Settings → API
3. 复制 Project URL 和 anon public key

---

## 7. 开发任务清单 (TODOLIST)

### 阶段一：环境搭建
- [ ] 初始化 Next.js 项目
- [ ] 安装依赖 (supabase, xlsx, tailwindcss)
- [ ] 配置 Tailwind CSS
- [ ] 配置环境变量 (.env.local)

### 阶段二：Supabase 数据库设置
- [ ] 在 Supabase 创建项目（如果已有则跳过）
- [ ] 创建三张数据表（cities, salaries, results）
- [ ] 设置表的主键和字段类型
- [ ] 配置 RLS（Row Level Security）策略
- [ ] 验证数据库连接

### 阶段三：核心功能开发
- [ ] 创建 Supabase 客户端 (`lib/supabase.ts`)
- [ ] 实现 `/api/upload` - Excel 数据导入
- [ ] 实现 `/api/calculate` - 社保计算逻辑
- [ ] 实现 `/api/results` - 获取计算结果
- [ ] 实现 `/api/export` - 导出 Excel

### 阶段四：前端页面开发
- [ ] 实现主页 `/` - 双卡片导航
- [ ] 实现上传页 `/upload` - 文件上传 + 计算按钮
- [ ] 实现结果页 `/results` - 数据表格 + 导出按钮
- [ ] 创建通用组件 (Card, ResultsTable)

### 阶段五：测试与优化
- [ ] 使用示例数据测试上传功能
- [ ] 验证计算逻辑正确性（与预期结果对比）
- [ ] 测试导出功能
- [ ] 样式优化（响应式适配）
- [ ] 错误处理完善

---

## 8. 计算验证示例

根据提供的示例数据：

| 员工 | 月平均工资 | 缴费基数 | 公司应缴 (14%) |
|------|-----------|----------|----------------|
| 张三 | 30,000 | 26,421 (超上限) | 3,698.94 |
| 李四 | 15,000 | 15,000 (区间内) | 2,100.00 |
| 王五 | 4,000 | 4,546 (低于下限) | 636.44 |

> 佛山标准：基数下限 4546，上限 26421，比例 14%

---

## 9. 注意事项

1. **Excel 列名映射**:
   - cities.xlsx 的列名 `city_namte` (拼写错误) 需要映射到 `city_name`
   - 需要处理列名末尾的空格

2. **数据清空**:
   - 每次计算前先清空 results 表
   - 上传时可以选择是否清空原数据

3. **错误处理**:
   - 文件格式验证（必须是 .xlsx）
   - 必填字段验证
   - Supabase 操作失败提示

4. **样式约定**:
   - 使用 Tailwind 默认颜色系统
   - 卡片使用 hover 效果
   - 移动端友好响应式设计

---

## 10. 版本历史

| 版本 | 日期 | 说明 |
|------|------|------|
| 1.0 | 2024-12-23 | 初始版本规划 |

