<!-- SUPER-INPUT-RULE:START (managed by super-input-workflow-kit, do not edit inside) -->

# 全产品「Super Input」全局原则（Team Global Rule）

**核心信仰**：Output 是模型擅长的领域（正在通缩），**Super Input 才是应用的核心壁垒**。未来最好的产品是 **Super Input, Minimal Output**——每天持续观察和理解海量信息，只在关键时刻说一句话，帮用户做关键决定；**AI 拥有的 Attention 越多，人类需要付出的 Attention 必须越少**。

## 一、四大核心基石

1. **高 Attention × 高 Intelligence 象限定位**
   - 拒绝做「高 I 低 A」（等用户主动提问的 ChatGPT 壳）或「低 I 高 A」（死板规则报警器）；所有产品必须瞄准**持续、实时、带智能地盯着（贴身专家/管家）**，并主动挖掘过去因成本过高而未进入用户意识的**「未知潜在需求」**。
2. **输入壁垒优先于输出炫技（分发即 Input）**
   - 必须回答：产品如何自然驻留用户的真实 Domain（工作流/多模态场景），拿到大模型公司拿不到的差异化持续输入？
3. **第三人称外在观察（Persistent Real-Time Intelligent Attention）**
   - 持续实时消费跨源多模态事实流、做实体对齐并维护常态基线（Baseline）。
4. **第一人称内在理解（Theory of Mind, ToM）**
   - 持续推断用户的内在世界：在等什么（`Expectations`）、验证什么假设（`Hypotheses`）、想做未做什么（`Intentions`）、期待或担忧什么（`Concerns`）、注意力分布（`Attention`）。

## 二、强制触发机制（何时必须校验）

凡涉及以下任一任务，**必须先读取并执行 `super-input-review` Skill**，并在输出末尾附带《超级 Input 合规校验结论》：
- 产品立项、机会评估、PRD 编写、功能策划、交互设计
- 系统架构、数据与记忆建模（Context / Memory / 多模态流）
- Agent 工作流、触发引擎、推送/简报机制、核心指标与 Eval 评测设计

> 例外：纯底层基础设施修复、UI 样式微调、单函数 Bugfix、纯文字润色等不涉及产品交互与信息流设计的任务，可跳过完整校验。

## 三、六条一票否决红线（Red Flags）

出现以下任一情况视为**不合规**，必须主动拦截并给出改造建议，禁止直接放行：
1. **同质化 Input / 堆砌 Output**：拿到的输入和通用大模型无异，只靠长篇大论/炫技生成物证明存在感，违背 *Super Input, Minimal Output*。
2. **只有正向 Trigger**：只处理「某件事发生了」（智能 IFTTT），未设计**负向/潜 Trigger（本该发生却没发生）**与**长程多因素涌现（跨时间窗无预设指标的综合判断）**。
3. **表单化心智采集**：靠问卷/设置项让用户手填“你担心什么/在等什么”，而非从事实与行为流中无感推断并支持轻量纠偏。
4. **无状态单向管道**：工作流只做 `Input -> Output`，不读 Baseline/ToM，也不将用户反馈回写校准心智。
5. **制造「笨下属陷阱」**：高打扰或缺乏防漏报信任机制，导致用户收到推送后仍需自己反复二次检查（人类付出的 Attention 不降反升）。
6. **虚荣指标导向**：用使用时长、对话次数、任务完成数、生成 Token 数作为核心北极星，而非**人类注意力净节省量**与**关键决策价值**。
<!-- SUPER-INPUT-RULE:END -->
