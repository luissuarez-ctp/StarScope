# StarScope · AI 工具榜

[在线体验](https://starscope-tools.swiftcurio512.chatgpt.site) · [English](#english) · [同步说明](SYNC.md)

按 Star、Fork、周增和最近推送时间发现 GitHub 上的 AI 工具。按科研文档、编程助手、自动化等八类用途和开发语言筛选，也可以搜索项目名、作者或主题。选择兴趣后，推荐页仅显示所选方向的项目。

## 快速运行

使用 Node.js 22.14 及以上版本和 npm。在项目根目录运行以下命令。

```sh
npm ci
npm run build
npm test
npm start
```

浏览器访问 http://127.0.0.1:3000 。首次启动展示 13 条有日期标记的示例数据。另开终端运行 `npm run refresh` 后刷新页面，即可查看完整采样。无需 GitHub 密钥。网络受限或 GitHub 搜索限流时，请稍后重试。

## 数据和运行方式

- 采集脚本按 Star 查询 llm、ai-agent、ai-tools、rag、ai-coding、ollama 六个主题，并按 Fork 查询前两个主题。每次查询取前 100 条，过滤私有、派生、归档仓库并按全名去重。仅对收录项目排名。
- 可通过操作系统的定时任务每周日北京时间 10 点在项目根目录运行一次 `npm run refresh`。上线版的定时任务不会随下载自动安装。保持单进程运行并持久化 `.state/`。
- 当天已获取完整快照时复用该快照。任一查询不完整时保留旧数据。两期采集相隔 6–8 天且同名项目都存在时计算 Star 净增。首次采集没有周增排名。
- 默认监听本机。环境变量 HOST 和 PORT 可以更改监听地址与端口。面向互联网时建议在反向代理处设置 HTTPS 和请求速率限制。
- 搜索、兴趣和书签保存在本地或由浏览器处理。书签可导入导出。浏览计数按北京时间存储每日首页请求次数，包含重复访问。未集成托管站点的管理接口或登录会话。给项目加 Star 请在原仓库完成。

## 来源和权利

项目元数据来自 GitHub 公开仓库。本项目独立运营，未获 GitHub 或收录项目背书。第三方软件及商标的权利归各权利人，使用和分发须核对对应许可证。此仓库未附带第三方项目源代码。依赖项遵循各自许可证。仓库所有者尚未为本项目选择单独的开源许可证。

## English

StarScope is a searchable directory of AI projects on GitHub. Filter by category, language and interest, sort by stars, forks, recent pushes or weekly changes, and export bookmarks as JSON. [Try the hosted directory](https://starscope-tools.swiftcurio512.chatgpt.site).

Install Node.js 22.14 or later. From the repository root, run `npm ci`, `npm run build`, `npm test` and `npm start`. Open http://127.0.0.1:3000. The first run uses a labeled 13-project sample. Run `npm run refresh` to collect a fresh snapshot. Schedule this command weekly and persist the local `.state/` directory. No API key is required.

Rankings cover a deduplicated sample from eight GitHub search queries. Growth compares matching projects observed 6–8 days apart. The public distribution keeps browser bookmarks local and uses GitHub links for manual starring. It excludes hosted administration, credentials and cross-site writes. Daily homepage counts include repeat visits. This is an independent project. Third-party trademarks and licenses remain with their respective owners. No separate open-source license has been selected for this repository.
