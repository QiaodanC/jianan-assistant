# 记案助手

“记案助手”是面向社会工作者的教学原型。目前包含：

- 智能整理访谈数据入口；
- 个案中心演示；
- 基于专业资料的 AI 督导服务；
- 中国社会工作权威资料首批来源目录。

本项目默认只使用完全虚构数据，不用于真实临床诊断，也不替代社会工作者、正式督导、医疗或法律专业人员的判断。

## RAG知识库的工作方式

督导服务采用三种状态：

1. **资料目录演示**：本地索引不可用时，只根据来源目录帮助定位资料。
2. **本地向量库已就绪**：资料已在项目本地切分和向量化，可以检索相关片段；没有DeepSeek密钥时不生成AI督导建议。
3. **DeepSeek RAG已连接**：先在本地向量库检索，再把相关片段交给DeepSeek生成回答；页面展示系统核验过的实际检索来源。

资料目录位于 `knowledge/manifest.json`，本地索引位于 `knowledge/local-vector-store.json`。行业标准在未合法取得全文前只保存元数据，不能把网上转载PDF直接放入知识库正文。

## 第一次本地运行

请打开“终端”App，不是浏览器地址栏，然后进入项目目录并运行：

```bash
npm install
npm run dev
```

## 启用真实RAG

首先生成本地向量索引，这一步不需要任何API密钥：

```bash
npm run rag:sync
```

然后复制 `.env.example` 为 `.env`，只在本地填写DeepSeek密钥：

```text
DEEPSEEK_API_KEY=你的DeepSeek API密钥
DEEPSEEK_MODEL=deepseek-v4-flash
DEEPSEEK_BASE_URL=https://api.deepseek.com
```

不需要创建或填写外部向量库ID。重新启动网站后，检查知识库状态：

```bash
npm run rag:status
```

## 关键目录

```text
app/api/rag/       本地检索与DeepSeek问答接口
app/supervision/   督导服务界面
knowledge/         资料清单、教学资料和待审核资料
lib/rag/           检索、安全规则与回答提示词
scripts/           本地向量索引生成与状态检查
```

## 安全边界

- 不向教学Demo输入真实姓名、地址、联系方式、病历或可识别访谈原文。
- 自杀自伤、他伤、虐待、家暴、性侵和急性精神症状只能触发人工复核与机构危机流程。
- `catalog_summary`只用于资料定位；精确条文判断必须使用合法取得并核验版本的正文。
- 新旧版本不能同时标记为现行依据。
- DeepSeek密钥只保存在服务器环境变量中，不能写入网页、提交到代码库或发送到聊天中。
