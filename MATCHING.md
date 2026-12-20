# LokaChat 找人工作流与验证记录

[打开英文找人页](./scout.html?v=people26) · [查看 12 个场景与证据](./scout-service/field26.json) · [功能与架构](./ARCHITECTURE.md)

## 用户只说遇到的问题

> We have 30 SaaS businesses for sale but no one is placing offers. Who has solved the demand side?

系统把这句话理解为“找把首批买家带上交易平台的运营者”。页面展示搜索依据，用户可以点 **Refine** 改方向。核实到 Andrew Gazdecki 在 MicroAcquire 初期招募买家后，卡片给出案例、来源和建议先问的问题。[创始人公开问答](https://www.producthunt.com/p/ama/ama-andrew-from-microacquire-startup-acquisition-marketplace-2)

同一个人是否适合，要看这一次的问题。要求卖家证明 SaaS 收入时，[他的访谈](https://www.sharetribe.com/twosided/s2e06-having-fun-competitive-advantage-andrew-gazdecki-microacquire/)提供了接入付款系统的操作经验。要求本人逐笔核对 Stripe 原始交易时，这份访谈不足以支持推荐。要找直接购买过应收账款的买方时，系统另查交易记录，保留年付合同是否适用的疑问。

## 从一句话到联系

| 环节 | 系统的判断和处理 | 验证方法及本轮结果 |
| --- | --- | --- |
| 理解目标 | 分开识别用户背景、期望结果、对方角色、行业、阶段、客户、地区、时限和排除项。区分“必须提供 X”和“最好有 X”。 | 职位和地区都与参考字段一致才算正确。独立 700 条中 663 条正确，37 条未通过。 |
| 处理不明确的意图 | 明确需求优先。单说“我该认识谁”时可用用户已保存的行业和目标，界面显示 **From your profile** 及 **Ignore profile**。缺少关键背景时只问一个能改变方向的问题。 | 浏览器实测投资人选择语音 AI、找创始人后给出 9 人。忽略画像后恢复澄清。产品发布的模糊请求只出现一个问题，选择获客后自动重搜。 |
| 并行查找 | 先按任务找作品、论文、成交案例、访谈或职业资料，再把人、机构和原始记录关联起来。个人资料与 X 为补充证据。业务检索可使用有日期的历史记录。 | 11 条具体任务中 6 条返回了首选，5 条没有核实到人。12 条中 9 条至少一个外部检索分支限流。没有全体合格人选清单，不能据此计算全网召回率。 |
| 逐人核实 | 个人经历要有明确归属。公司服务过医院无法证明某人向医院卖过语音 AI。基金合伙人在投资公告上署名无法证明其领投。单一职业资料单列为 **Profile matches**。 | 职业路径的 4 条合成资料中，仅一人通过双来源核对。撤去第二来源时通过数归零。跨项目贡献的 17 个对照场景检查作者、权限、合并记录和相同实现。 |
| 核对 X | 区分账号归属、本人发帖、内容相关性和时间。相互矛盾的账号转为待核实。明确要求原帖时，账户主页与他人转述均不能替代原帖。 | 86 项账号、检索及排除检查通过。实搜论文第一作者与个人 X 找到同一人。近 30 天的原帖检索受限，未得到合格答案。 |
| 排序与解释 | 先排除缺少硬条件的人，再按条件覆盖、直接贡献、已证实的结果和独立出处排序。同等匹配时才考虑偏好。首页每页 9 人。相关线索与最佳匹配分组，严格查询允许少于 9 人。 | 6 个合成主题各 24 种输入顺序，144 次均将直接贡献者排在首位，nDCG@3 为 1.00。这是排序规则回归测试。真实结果需独立人工评审。 |
| 发消息与收回 | 点击 **Message** 后可修改文字，用户点 **Send** 才会创建对话。未加入的对方需要拿到一次性邀请链接。 | 两个隔离客户端测试了入会、互发、去重、删除及来源限制。未向搜索结果中的真实人物发送消息。回复率、约见率未测。 |

## 基准、结果与差距

采用 [Exa 人物检索数据](https://github.com/exa-labs/benchmarks/blob/a6a9590b1634fd4bf6f6ea7fd80b0084489c8e2b/data/people.jsonl)的原始顺序。前 700 条用于开发，后 700 条用于一次独立检验。运行网页真实入口，禁用外部请求，模型看不到参考答案。仅统一大小写和空格，缺字段及澄清均计为未命中。

| 保留集 700 条 | 职位字段 | 地区字段 | 两者都对 |
| --- | ---: | ---: | ---: |
| [第 25 版](https://github.com/YingHe-CMYK/lokachat-twin-demo/commit/56e938e47e952d1ed963c1b1b791833db4b7570b) | 2 | 55 | 0 |
| 第 26 版 | 664 | 675 | 663 |

旧版倾向输出宽泛角色，例如 founder。采用完整职位逐字比对会惩罚这种输出。**94.7% 只衡量两个输入字段**，不代表真实找人准确率，也不能与 [Exa 官方检索榜单](https://exa.ai/blog/people-search-benchmark)的排名分数直接比较。额外在线试查保留集第 701 至 706 行，首轮 4 条出现候选，另外 2 条受到来源限制。6 条均未满足双来源确认。

[浏览器实测记录](./scout-service/field26.json)单独统计 12 个业务开发场景。1 条需要澄清。其余 11 条中，**5 条的首选有材料支持全部关键条件，1 条有部分证据，5 条未查到可核实的首选**。部分证据指买过应收账款但未说明是否接受年付合同。5 条完整结果里有 3 条指向同一位经营者。旧版在这组请求里仅 2 条返回首选，分别缺医院销售实绩和领投证据。对照期间网页可用性不同，同一批任务已用于改进规则，结果仅用于回归。

- 论文作者可从 [NeurIPS 署名](https://proceedings.neurips.cc/paper/2020/hash/6b493230205f780e1bc26945df7481e5-Abstract.html)、[OpenAlex](https://openalex.org/W3098425262) 和 [个人账号记录](https://www.wikidata.org/wiki/Q91250365#P2002)交叉核对。机构标签未经原始论文确认时不在卡片显示。
- 同一改动核对 [FastAPI 合并记录](https://github.com/fastapi/fastapi/pull/16880) 与 [Typer 合并记录](https://github.com/fastapi/typer/pull/2042)。仅查每个项目最近更新的 100 项合并，最多深查 3 对同标题记录。标题不同的相同实现可能漏掉。
- 12 次操作计时中位数为 1.252 秒，按最近秩法计算的 P95 为 7.45 秒。计时包含澄清、历史索引命中和限流返回，不能推算正常联网时延。

### 下一轮独立验收标准

参照 [PeopleSearchBench](https://arxiv.org/abs/2603.27476) 按每个请求的条件单独判断。以下数值是本项目拟定的门槛。用未参与开发的 100 个真实任务，由两位评审独立标注，分歧复核。按角色、地区和渠道分别报告。用户使用产品时无需答题。

| 阶段 | 计分口径 | 目标 |
| --- | --- | --- |
| 输入与意图 | 首轮正确推断目标的请求数除以明确请求数。模糊请求另计澄清次数。 | 至少 95%，每次最多问 1 个问题 |
| 候选召回 | 已知有证据的基准人选出现在前 20 个候选中的比例。只对有已知答案的任务计分。 | Recall@20 至少 90% |
| 身份与经历 | 前 3 人中本人、职责、必要条件和出处全部成立的比例。逐条记录错误合并及引用错误。 | 至少 95%，错误合并 0 次 |
| X | 个人资料归属和原帖任务分别计算命中率。原帖必须同时满足本人、内容和时间。 | 已返回账号正确率至少 98%，过期帖误收 0 次 |
| 结果排序 | 完全满足、有部分证据、仅方向相关、冲突分别标 3、2、1、0。可回答却没给人的首选计 0 分。 | 可回答任务首位完整命中至少 80%，nDCG@3 至少 0.85 |
| 服务与交互 | 计时从提交至首张有依据的结果。来源受限另报失败率。按 320、390、768、1280 像素查布局。 | 正常联网 P95 至多 15 秒，页面横向溢出 0 次 |
| 联系 | 发送、入会、收到回复和约见分开统计。服务写入成功后才显示发送成功。 | 测试消息双向到达 100%，重复写入 0 次 |

## 复现

下载[固定版本数据](https://raw.githubusercontent.com/exa-labs/benchmarks/a6a9590b1634fd4bf6f6ea7fd80b0084489c8e2b/data/people.jsonl)至仓库之外。脚本先检查文件哈希、条数和唯一标识，再运行评测。以下命令在仓库根目录执行。

```sh
node scout-service/benchmark26.cjs /path/to/people.jsonl
node scout-service/purpose26-check.cjs
node scout-service/profession26-check.cjs
node scout-service/market-recall26-check.cjs
node scout-service/market-index-check.cjs
node scout-service/phrase26-check.cjs
node scout-service/pair26-check.cjs
node scout-service/social26-check.cjs
node scout-service/related26-check.cjs
node scout-service/ranking26-check.cjs
node scout-service/report26-check.cjs
```

最后一条命令只复核已保存的计数和出处。运行新的在线搜索需在找人页提交记录中的请求，再逐项检查新证据。案例文件不参与线上匹配。
