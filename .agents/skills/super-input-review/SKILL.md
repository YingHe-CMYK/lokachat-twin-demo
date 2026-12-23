---
name: super-input-review
description: >-
  当进行产品立项、PRD 编写、系统架构设计、Agent/工作流编排、数据与记忆建模、指标定义或方案评审时使用。
  按「Super Input, Minimal Output」「高 Attention × 高 Intelligence 象限」「持续实时智能注意力 + 心智理论 ToM」
  以及三类 Trigger（显性正向 / 负向沉默 / 长程多因素涌现）与反「笨下属陷阱」标准，进行结构化补全与合规性校验。
---

# Super Input 方案设计与架构校验工作流

本 Skill 将公司核心哲学——**Super Input, Minimal Output（持续实时智能注意力 + 心智理论 ToM）**——固化为 6 步强制执行流程，用于**新建方案设计**或**既有方案评审**。

## 按需查阅参考文档（Progressive Disclosure）

根据当前任务按需读取，避免上下文膨胀：
- 设计数据模型、多模态观测流、Context/Memory/ToM 架构 → [dual-input-schema.md](./references/dual-input-schema.md)
- 设计 Fast/Slow Loop、沉默巡检、长程涌现、L0–L3 极简输出与信任兜底 → [tri-trigger-patterns.md](./references/tri-trigger-patterns.md)
- 编写立项书/PRD、定义北极星指标与 QA/Eval 验收集 → [prd-eval-templates.md](./references/prd-eval-templates.md)

---

## 标准执行步骤（6-Step Check & Design Loop）

### Step 1：象限定位与「未知潜在需求」校验
先审视产品/功能的战略定位，防止落入旧范式：
1. **Attention × Intelligence 2×2 象限诊断**：
   - 本方案是否真正落在 **高 Attention × 高 Intelligence（贴身专家/持续实时盯着）**？
   - 警惕退化为「高 I 低 A」（等用户主动提问的 ChatGPT 套壳）或「低 I 高 A」（死板规则监控/运动检测）。
2. **「未知潜在需求」挖掘**：
   - 除了满足用户已知痛点，是否发掘了过去因为人类专家成本过高而**从未进入用户意识**的持续实时注意力需求（如全天候营养师、每场演讲/面谈旁听复盘、无打扰实时攻略）？

### Step 2：分发壁垒与差异化 Input 审查
**Output 正在通缩，Input 才是壁垒。** 必须明确回答：
1. **Domain 驻留路径**：产品通过什么自然分发机制驻留在用户的真实工作/生活 Domain 中？
2. **独有 Input 护城河**：我们拿到了哪些通用模型公司拿不到的持续、实时、多模态或跨源上下文？如果输入和直接把内容贴给通用模型完全一样，必须标红警告。

### Step 3：双视角 Input 映射（3rd-Person → 1st-Person）
为每个核心场景建立显式双视角映射：
1. **第三人称外在事实流（Persistent Attention）**：持续采集哪些多模态/跨源信号？如何跨源实体对齐？建立哪些常态基线（Baseline）？
2. **第一人称内在心智（Theory of Mind）**：从中推断哪几类内在状态？（`Expectations` / `Hypotheses` / `Intentions` / `Concerns` / `Attention`）
3. **无感推断 + 心智镜像**：确认不靠问卷表单问心智，同时设计轻量的心智透明与一键纠偏入口。

### Step 4：三类 Trigger 完备性审计（Tri-Trigger Audit）
核对方案是否超越了「智能 IFTTT」，显式覆盖三类信号（若某类确不适用，须给出充分豁免理由）：
1. **显性正向 Trigger（Fast Loop）**：某件事发生了，如何秒/分钟级响应？
2. **负向 / 潜 Trigger（Silence / Absence-driven）**：在本场景中，**「什么本来应该发生却一直没发生」**最具价值？
   - 必须明确：**预期来源（显性承诺或历史基线）+ 超时窗口 + 外围弱信号交叉印证**（防单点误报）。
3. **长程多因素涌现（Slow Loop / Horizon-driven）**：把跨源数据拉长到 30–90 天，如何在**事先不定义指标/关键词**的前提下，通过慢思考整合发现多因素趋势拐点，并与用户的 `ToM.Hypotheses` 碰撞？

### Step 5：Minimal Output、反「笨下属陷阱」与指标审查
**AI 拥有的 Attention 越多，人类付出的 Attention 必须越少。**
1. **Super Input, Minimal Output 检查**：输出是否足够克制？能否把 95% 的消化留在后台，只在关键决策点给出“一句话级”高价值输出（严格分级 L0 静默 / L1 前置 / L2 简报 / L3 打断）？
2. **反「笨下属陷阱」（信任与漏报兜底）**：用户会不会因为担心 AI 漏掉真正关心的事，导致看了推送后仍要自己全量检查（注意力支出不降反升）？方案如何建立「不漏报信任感」（如覆盖范围可视化、低置信度兜底策略、证据溯源）？
3. **反馈回写与成本分层**：交互/忽略是否回写校准 ToM？是否用小模型/规则跑持续监听，大模型跑关键合成？
4. **反虚荣指标检查**：是否摒弃了「使用时长、对话次数、Token 数、任务数」作为北极星，改用**人类注意力净节省量、二次自查率（Double-Check Rate）、关键决策采纳率**？

### Step 6：输出《超级 Input 合规校验结论》
每次完成设计或评审，必须在末尾附带固定格式结论块：

```markdown
### 超级 Input 合规校验结论

- **综合评级**：🟢 通过 / 🟡 有条件通过（需补齐缺口） / 🔴 不通过（触发红线）
- **象限与 Input 壁垒**：[是否处于高 A × 高 I；Domain 驻留与独有 Input 说明；未知潜在需求挖掘]
- **双视角映射**：[外在事实流与 ToM 推断是否闭环，是否无感采集+可纠偏]
- **三类 Trigger 覆盖**：
  - 正向 Trigger：[已覆盖 / 缺口]
  - 负向/潜 Trigger：[具体沉默信号 + 基线 + 交叉印证 / 缺口或豁免理由]
  - 长程多因素涌现：[Slow Loop 周期 + 跨源聚合 + 假设碰撞 / 缺口或豁免理由]
- **Minimal Output 与注意力减负**：[L0–L3 分级、防「笨下属陷阱」信任机制、北极星指标是否反虚荣]
- **红线检查**：[无触发 / 触发项及必改建议]
- **下一步补全动作**：[1-3 条具体可执行的改造项]
```

---

## 判定标准（红 / 黄 / 绿灯）

- **🔴 红灯（不通过）**：触发 `AGENTS.md` 六条 Red Flags 任一条，禁止进入开发或排期。
- **🟡 黄灯（有条件通过）**：核心范式正确，但缺少负向 Trigger 交叉印证规则、Slow Loop 周期、防漏报信任设计，或缺少对应 Eval 验收指标。
- **🟢 绿灯（通过）**：高 A × 高 I 定位清晰、Input 护城河明确、双视角与三类 Trigger 完备、遵循 Minimal Output 且真正节省人类注意力、评测指标与反馈闭环落地。
