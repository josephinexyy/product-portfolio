# Josephine Xiang 的作品集

[English portfolio](README.en.md)

我做消费电子产品，平时也给自己写点软件。一个用来理清在香港做业务时的单据，另一个陪我上班，到了午休就去躺吊床。

[**逛逛我的数字工作室 ↗**](https://josephinexyy.github.io/product-portfolio/studio/)　·　[开票工作台](#本地开票工作台)　·　[像素小院](#爱你老己--像素小院)　·　[离线版](#离线使用与备份)

<a name="直接使用"></a>

## 本地开票工作台

[试用演示账本](https://josephinexyy.github.io/product-portfolio/billing/?demo=1)　·　[打开自己的账本](https://josephinexyy.github.io/product-portfolio/billing/)

在香港处理业务时，合同、形式发票、收据各有一套编号。我原本只想把编号和模板理顺。后来发现，我来回翻那么多文件，往往就为了弄清两件事。**这笔钱收到了吗？该给客户的单据开了吗？**

<a href="https://josephinexyy.github.io/product-portfolio/billing/?demo=1"><img src="images/billing-overview.jpg" width="640" alt="演示账本的收款概览与业务列表"></a>

*演示账本里，同一位客户已付 USD 250，另有 HKD 1,234.50 待收。两笔业务各有自己的单据。*

在演示账本里，点开那笔港币业务的「查看业务」，确认全额到账，再回总览看看哪一栏变了。演示账本和自己的账本分开保存。

### 搬家以后，旧发票上该印哪个地址？

早期版本里，我在公司设置里改了一次地址，重新导出的旧单据也跟着搬了家。后来我把签发方资料随业务一起保存。这样今天更新公司设置，去年那笔业务仍然能按当时的资料重新导出。

[看工作台的设计与迭代](cases/local-billing-workspace.md) · [English case study](cases/local-billing-workspace.en.md)

### 如果让 AI 来开单，什么时候值得打断我？

> “上个月给 ABC 做的设计，还是开两万。”

假设合同上写的是 USD 18,000。我希望它先去找那笔差额的依据。找到了追加服务记录，就把两笔金额和出处放在一起。找不到，就问我“两万”指的是哪种货币、是否包含追加服务。

**开票 Agent 目前还在设计阶段。**我最想验证的是，给老客户再次开单时，算上核对和返工，AI 能比复制上一笔业务省多少时间？

[读中文提案](cases/invoice-agent.md)　·　[The Cost of Asking vs. the Cost of Being Wrong](cases/invoice-agent.en.md)

## 爱你老己 · 像素小院

[进入小院](https://josephinexyy.github.io/product-portfolio/garden/)　·　[玩法和设计笔记](cases/aini-laoji.md) · [English case study](cases/aini-laoji.en.md)

早上走进公司时天还亮着，下班出来已经黑了。最累的时候，感觉回家闭上眼睛，再一睁眼，人又坐在了工位上。

我想看看自己的一天到底是怎么过的，就做了个陪我上班的小人。我记下一场会，他就去村口开会。我开始午休，他就钻进吊床，Milky 在旁边的猫垫上睡觉。

<a href="https://josephinexyy.github.io/product-portfolio/garden/"><img src="images/farm-room-v0.25.0.png" width="640" alt="像素小屋里，小人和猫站在门边，床头放着一枝茉莉"></a>

*小屋，v0.25.0。我把白天种的茉莉剪了一枝，放在床头。*

### 小人走到井边，算我喝了一杯水吗？

小人可以自己在院子里闲逛。要是每次经过水井都记一杯水，我在工位上渴了一下午，日记里倒可能已经喝够了。所以散步由他自己决定，喝没喝水由我来记。

种花时，我也给自己留了点自由。可以把一件待办种进地里，做完再收获。也可以什么都不填，单纯种一朵花。

第一次进小院，可以点一下 Milky，陪它捡三朵发光的花。等它戴上花冠，点「留张照片」，把照片收进今天的日记。

[小院更新记录](cases/aini-laoji-changelog.md)

---

## 离线使用与备份

[开票工作台 ZIP](https://josephinexyy.github.io/product-portfolio/billing/Billing-Workspace-v0.2.0.zip)　·　[像素小院 ZIP](https://josephinexyy.github.io/product-portfolio/garden/aini-laoji-v0.29.0.zip)　·　[使用与迁移说明](USING_THE_APPS.md)

解压后在浏览器里打开 HTML 文件。账本和小院存档保存在当前浏览器里，下载离线包不会带走已有数据。换设备或切换版本前，请先导出备份。

两个项目的需求、流程和交互由我设计，编程使用 AI 辅助。

[Josephine 的主页](https://github.com/josephinexyy)　·　[反馈问题或建议](https://github.com/josephinexyy/product-portfolio/issues/new/choose)　·　[素材与授权](NOTICES.md)
