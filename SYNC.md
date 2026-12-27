# 同步与验证

以已公开部署的 StarScope 版本作为共用代码的来源。独立发行版使用自己的 HTTP 服务、存储适配器和示例数据。用户部署副本时只需参考 README。

## 维护者发布步骤

1. 确认源目录是已上线的公开版，核对源码提交和发布记录。检查上游变动，排除凭据、个人信息、私有功能、运行记录和托管配置。
2. 在独立发行版仓库中依次运行以下命令。将示例路径替换为本地公开版源码目录。

```sh
npm ci --ignore-scripts
node scripts/import-public.mjs /path/to/reviewed-public-checkout
npm run build
npm test
git diff --stat
git diff
```

3. 导入器只读取公开版的 app/page.tsx、app/catalog.ts、app/edition.ts、app/globals.css、public/favicon.svg、public/orbit.svg、worker/catalog.ts 和 worker/guide.json。它移除托管授权界面并适配本地存储。若上游界面结构变化，请先复核差异并更新转换逻辑。自动筛查无法替代人工审阅。
4. 保留独立版专用文件，逐项审核生成的提交。有并行改动时采用独立分支和拉取请求。不要强制覆盖历史。没有差异时跳过提交。
5. 周榜采集与源代码发布独立。不要提交 .state、dist、node_modules、环境变量、访问日志、授权配置或用户收藏。外部贡献须审核后才能进入线上版本。
