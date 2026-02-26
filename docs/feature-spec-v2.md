# 宝贝计划 V2 功能开发文档

> 本文档整理本轮迭代的所有功能点，供后端接口开发参考。

---

## 1. 支出记录：新增段数/尺码字段

### 1.1 数据结构变更

`expense` 表新增以下可选字段：

| 字段 | 类型 | 适用分类 | 说明 |
|------|------|----------|------|
| `formula_stage` | String | food（奶粉） | 可选值：`1段`、`2段`、`3段`、`4段` |
| `diaper_size` | String | diaper（尿不湿） | 可选值：`NB`、`S`、`M`、`L`、`XL`、`XXL` |
| `size` | String | clothes（衣物） | 自由输入，如 `80`、`90`、`100` |
| `quantity` | Integer | food / diaper | 数量 |
| `quantity_unit` | String | food / diaper | 单位：food→`罐`，diaper→`片` |

### 1.2 接口影响

- `expense-api.add`：支持接收上述新字段并存储
- `expense-api.update`：支持更新上述字段
- `expense-api.list`：返回数据需包含上述字段

---

## 2. 规格变更自动创建成长记录

### 2.1 触发条件

当新增或编辑支出记录时，如果以下条件同时满足，自动创建一条成长记录：

1. 支出分类为 `food`、`diaper` 或 `clothes`
2. 当前记录填写了规格值（`formula_stage` / `diaper_size` / `size`）
3. 同分类、同宝宝、日期 ≤ 当前记录的历史记录中，存在至少一条有规格值的记录
4. 最近一条历史记录的规格值与当前不同

### 2.2 规格字段映射

```
food    → formula_stage  （标签：奶粉，无单位）
diaper  → diaper_size    （标签：尿不湿，单位：码）
clothes → size           （标签：衣服，单位：码）
```

### 2.3 自动创建的成长记录

| 字段 | 值 |
|------|-----|
| `type` | `moment` |
| `title` | 奶粉：`奶粉升级到{新段数}`；尿不湿/衣物：`{标签}换到{新规格}{单位}` |
| `content` | 奶粉：`从{旧段数}升级到{新段数}`；其他：`从{旧规格}{单位}换到{新规格}{单位}` |
| `date` | 当前支出的日期 |
| `linked_expense_ids` | `[当前支出._id]` |

### 2.4 示例

| 场景 | title | content |
|------|-------|---------|
| 奶粉 1段→2段 | 奶粉升级到2段 | 从1段升级到2段 |
| 尿不湿 S→M | 尿不湿换到M码 | 从S码换到M码 |
| 衣物 80→90 | 衣服换到90码 | 从80码换到90码 |

---

## 3. 支出与成长记录双向关联

### 3.1 数据结构

| 表 | 字段 | 类型 | 说明 |
|----|------|------|------|
| expense | `linked_milestone_id` | String | 关联的成长记录 ID（单条） |
| milestone | `linked_expense_ids` | Array\<String\> | 关联的支出记录 ID 列表（多条） |

### 3.2 关联逻辑

#### 新增支出时
1. 用户手动选择关联的成长记录 → 支出写入 `linked_milestone_id`
2. 同时将支出 ID 追加到该成长记录的 `linked_expense_ids` 数组中
3. 如果触发了规格变更自动创建成长记录，也执行双向关联

#### 编辑支出时
1. 更新支出的 `linked_milestone_id`
2. 将支出 ID 追加到目标成长记录的 `linked_expense_ids`（去重，不重复添加）

#### 新增/编辑成长记录时
1. 用户手动选择关联的支出记录 → 成长记录写入 `linked_expense_ids`
2. 同时将成长记录 ID 写入每条被关联支出的 `linked_milestone_id`

### 3.3 关联选择范围

- 支出关联成长记录：仅显示同日期的成长记录
- 成长记录关联支出：仅显示同日期的支出记录

### 3.4 后端接口建议

如果后端实现双向关联，建议提供原子操作接口：

```
POST /api/link
{
  expense_id: String,
  milestone_id: String
}
```

后端自动完成：
- `expense.linked_milestone_id = milestone_id`
- `milestone.linked_expense_ids.push(expense_id)`（去重）

---

## 4. 疫苗接种记录排序规则

### 4.1 排序字段

| 字段 | 说明 |
|------|------|
| `firstDoseDate` | 该疫苗最早一针的接种日期 |
| `totalDoses` | 该疫苗的总剂次数 |

### 4.2 排序规则

- 正序（月龄从小到大）：先按 `firstDoseDate` 升序，同日按 `totalDoses` 升序
- 倒序（月龄从大到小）：先按 `firstDoseDate` 降序，同日按 `totalDoses` 降序
- 正序和倒序完全镜像

### 4.3 示例

出生当天接种卡介苗（1剂）和乙肝疫苗（3剂）：
- 正序：卡介苗 → 乙肝疫苗
- 倒序：乙肝疫苗 → 卡介苗

---

## 5. 成长记录类型配色规范

### 5.1 时间轴圆点 (dot)

| 类型 | 颜色 | 光晕 |
|------|------|------|
| vaccine | `#EC7699` | 有 |
| growth | `#10B981` | 无 |
| checkup | `#3B82F6` | 无 |
| moment | `#F59E0B` | 有 |
| daily | `#8B5CF6` | 无 |

### 5.2 类型标签 (type-tag)

| 类型 | 背景色 | 文字色 | 边框色 |
|------|--------|--------|--------|
| vaccine | `#FFF1F2` | `#E11D48` | `#FECDD3` |
| growth | `#ECFDF5` | `#059669` | `#A7F3D0` |
| checkup | `#EFF6FF` | `#2563EB` | `#BFDBFE` |
| moment | `#FFFBEB` | `#D97706` | `#FDE68A` |
| daily | `#F5F3FF` | `#7C3AED` | `#DDD6FE` |

---

## 6. 接口清单汇总

| 接口 | 变更类型 | 说明 |
|------|----------|------|
| `expense-api.add` | 字段扩展 | 支持 `formula_stage`、`diaper_size`、`size`、`quantity`、`quantity_unit` |
| `expense-api.update` | 字段扩展 | 同上 |
| `expense-api.list` | 返回扩展 | 返回数据包含上述新字段 |
| `milestone-api.add` | 无变更 | 已支持任意字段透传 |
| `milestone-api.update` | 无变更 | 已支持 `linked_expense_ids` 数组更新 |
| 建议新增：`link-api` | 新接口 | 原子化双向关联操作（可选） |
