# 双视角 Input 与 ToM 状态机标准 Schema

所有产品工作流在设计数据模型、Context Pipeline 或记忆系统时，应遵循本 Schema 规范，确保跨产品可共享上下文与心智状态。

---

## 1. 外在世界层：External Observation & Baseline

### 1.1 标准化观测事件（`ObservationEvent`）
```json
{
  "event_id": "evt_20261223_001",
  "timestamp": "2026-12-23T10:15:00+08:00",
  "source": "email | calendar | chat | doc | web_news | app_telemetry | meeting_note",
  "actor_entities": ["entity:person:ceo_a", "entity:company:startup_a"],
  "topic_tags": ["saas_budget", "api_migration", "hiring"],
  "summary": "结构化事实摘要（去噪、保真）",
  "sentiment_or_stance": "cautious | bullish | evasive | neutral",
  "evidence_ref": "原始消息/文档指针（用于溯源与审计）"
}
```

### 1.2 实体常态基线（`EntityBaseline`）
实现「负向 / 潜 Trigger」的数学前提，由后台持续增量维护：
```json
{
  "entity_id": "entity:person:ceo_a",
  "metric": "proactive_outreach_interval_days",
  "rolling_window_days": 180,
  "expected_interval_days": 12,
  "tolerance_days": 6,
  "last_observed_at": "2026-10-18T09:00:00+08:00",
  "sample_count": 14,
  "confidence": 0.86
}
```

---

## 2. 内在世界层：Theory of Mind Graph（`ToMState`）

任何第一人称推断必须结构化为以下 6 类对象之一，且强制包含 **证据链（`evidence_ids`）、置信度（`confidence`）、衰减时间（`ttl_days`）与用户校准状态（`user_verified`）**。

| 类型 (`kind`) | 含义 | 典型示例 | 默认衰减策略 |
| :--- | :--- | :--- | :--- |
| `expectation` | 预期与等待 | 正在等 A 的报价邮件；预期某 CEO 每两周主动同步产品进展 | 逾期触发沉默检出后进入复核 |
| `hypothesis` | 正在验证的假设/信念 | “B2B 客户仍在增加传统 SaaS 预算” | 长期保留，遇反证立即标记冲突 |
| `intention` | 想做但未做的事 | 连续 3 周提到要重构定价页，但始终未建项 | 周期性温升，超期提醒或询问放弃 |
| `concern` | 期待、担忧或犹豫 | 对明天的董事会汇报有担忧；在犹豫是否继续跟进候选人 X | 关联事件结束后自动衰减归档 |
| `attention` | 注意力与精力分布 | 最近 14 天 40% 讨论集中在 Agent 成本优化 | 滑动时间窗（7d / 30d）动态计算 |
| `threshold` | 个性化打扰阈值 | 对市场趋势简报接受度高，对琐碎日程提醒频繁划走 | 随用户隐式反馈持续微调 |

### 2.1 `ToMNode` 通用结构
```json
{
  "node_id": "tom_exp_042",
  "kind": "expectation | hypothesis | intention | concern | attention | threshold",
  "statement": "自然语言描述的第一人称心智判断",
  "linked_entities": ["entity:company:startup_a"],
  "confidence": 0.78,
  "salience": 0.85,
  "expected_by": "2026-11-05T00:00:00+08:00",
  "created_at": "2026-10-20T12:00:00+08:00",
  "last_reinforced_at": "2026-10-25T16:30:00+08:00",
  "ttl_days": 30,
  "evidence_ids": ["evt_001", "evt_019"],
  "user_verified": "unverified | confirmed | edited | dismissed"
}
```

---

## 3. 设计硬约束（Schema 评审必查）

1. **禁止黑盒摘要覆盖**：不允许只用一段自由文本（如 `user_profile.txt`）承载 ToM，必须拆成可索引、可设置 TTL、可单条删除/纠偏的结构化节点。
2. **强制证据溯源**：每条 ToM 推断必须挂载 `evidence_ids`，支持向用户解释「为什么系统觉得你在担心/等待这件事」。
3. **显式衰减与遗忘**：没有 `ttl_days` 或滑动窗口的心智节点会迅速过时并污染后续推理，必须定义衰减函数。
4. **隐私与边界隔离**：敏感推断（如情绪、犹豫、人际评价）必须支持用户可见、可一键抹除，且不得在未经授权的对外协作场景泄露。
