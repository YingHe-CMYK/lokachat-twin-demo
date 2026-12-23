# 全产品「Super Input, Minimal Output」团队 Git 分发套件

本仓库是团队统一的 **AI 研发与产品策划标准源（Single Source of Truth）**，将 **Super Input, Minimal Output** 原则固化为：
- **极简常驻 Rule**（每次对话默认加载，低上下文开销，含 6 条红线）
- **渐进式 Skill**（触发立项/PRD/架构/Agent/指标任务时按需加载 6 步校验与参考文档）
- **GitHub PR 评审卡点模板**（把 AI 合规结论接入代码与 RFC 合入流程）
- **一键幂等同步脚本**（无痛分发到多个业务仓，绝不覆盖目标仓原有规则）

---

## 目录结构

```text
super-input-workflow-kit/
├── AGENTS.md                                      # Antigravity / Gemini / Codex / Claude 通用根规则
├── .cursor/rules/super-input-principle.mdc        # Cursor 专用常驻规则 (alwaysApply: true)
├── .agents/skills/super-input-review/
│   ├── SKILL.md                                   # 核心 6 步校验工作流 + 🔴/🟡/🟢 准入评级
│   └── references/
│       ├── dual-input-schema.md                   # 外在观测流、Baseline 与 6 类 ToM Graph Schema
│       ├── tri-trigger-patterns.md                # Fast/Slow Loop、沉默巡检、长程涌现、L0-L3 与防笨下属机制
│       └── prd-eval-templates.md                  # PRD 7 维必填表、反虚荣北极星指标与 4 类 Eval 规范
├── .github/PULL_REQUEST_TEMPLATE/
│   └── super-input-rfc.md                         # 产品/RFC/架构 PR 强制检查模板
├── scripts/
│   ├── install-to-repo.sh                         # 一键安全安装/升级到任意业务 Git 仓库
│   └── verify-kit.sh                              # 套件完整性校验脚本（可接 CI）
└── README.md
```

---

## 团队 Git 分发标准流程（3 步全员落地）

### 第 1 步：把本目录推为团队中央规范仓（一次性）

本目录已初始化为 Git 仓库。在公司 GitHub / GitLab 新建一个仓库（例如 `your-org/super-input-workflow-kit`），执行：

```bash
git remote add origin <你的团队远程 Git 仓库地址>
git push -u origin main
```

### 第 2 步：一键安装到团队各个业务仓库

先将本规范仓 clone 到本地，然后对任意业务仓库执行安装脚本：

```bash
# 基础安装（写入 AGENTS.md + .agents/skills/ + Cursor Rule + PR 模板）
./scripts/install-to-repo.sh /path/to/your-product-repo

# 如果团队同时使用 Claude Code 和 Gemini CLI，加上兼容开关：
./scripts/install-to-repo.sh /path/to/your-product-repo --with-claude --with-gemini

# 先预览不落盘（推荐首次执行前跑一次）：
./scripts/install-to-repo.sh /path/to/your-product-repo --with-claude --dry-run
```

> **安全机制**：如果目标业务仓根目录原本就有自己的 `AGENTS.md` / `CLAUDE.md` / `GEMINI.md`，脚本会通过 `<!-- SUPER-INPUT-RULE:START --> ... <!-- SUPER-INPUT-RULE:END -->` 标记块**幂等追加或原地替换**，**绝不会覆盖业务仓已有的工程规范**。

安装完成后，在目标业务仓提交 PR 合并进主干即可全员自动生效：

```bash
cd /path/to/your-product-repo
git status && git diff
git checkout -b chore/adopt-super-input-workflow
git add AGENTS.md .agents .cursor .github
git commit -m "chore: adopt Super Input global AI workflow rules and review skill"
git push -u origin chore/adopt-super-input-workflow
```

### 第 3 步：后续标准迭代与全团队升级

当团队在中央仓升级了 ToM Schema、Eval 门槛或红线规则时：
1. 在本仓库修改后先跑校验：`./scripts/verify-kit.sh`
2. 打语义化版本 Tag（如 `v1.1.0`）并推送。
3. 各业务仓拉取最新规范仓后，重新跑一遍 `./scripts/install-to-repo.sh <业务仓路径>` 即可原地无痛升级。

---

## Monorepo 团队的更简方案

如果团队所有产品都在同一个 Monorepo 里，直接把以下 4 项放进 Monorepo 根目录并提交，全员拉取代码即零配置生效：
- `AGENTS.md`（按需加 `CLAUDE.md` / `GEMINI.md`）
- `.agents/skills/super-input-review/`
- `.cursor/rules/super-input-principle.mdc`
- `.github/PULL_REQUEST_TEMPLATE/super-input-rfc.md`

---

## 落地验收方法

合入任意业务仓后，让团队成员用 Antigravity / Cursor / Claude Code 开一个新对话，输入：
> 「帮我写一个面向投资人的智能跟进模块 PRD，提升邮件和会议跟进效率」

观察是否自动满足以下 4 点：
1. 自动激活 `super-input-review` Skill；
2. 主动审查「高 Attention × 高 Intelligence」定位、独有 Input 壁垒与未知潜在需求；
3. 自动补齐双视角映射、负向沉默 Trigger、长程多因素 Slow Loop、L0–L3 极简输出，并拒绝使用时长/Token 数等虚荣指标；
4. 回复末尾自动输出标准格式的《超级 Input 合规校验结论》（🔴/🟡/🟢 评级）。
