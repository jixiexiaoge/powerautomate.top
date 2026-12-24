# powerautomate.top 官网

Astro 静态主站，包含讲师介绍、课程、案例与教程。导航直接打开独立的[课间大屏](https://class.powerautomate.top/)，主站无需部署 /class/。

## 更新网站

1. 在 GitHub 修改 src/pages 下的页面，或在 src/components 修改公共组件。课程资料位于 src/data，图片位于 public/images。提交到 main 前检查差异，避免上传客户清单、凭据和内部资料。
2. 打开 [Actions](https://github.com/jixiexiaoge/powerautomate.top/actions/workflows/build.yml)，选择对应提交的绿色成功记录，在 Artifacts 下载 powerautomate-site.zip。也可用 Run workflow 重新构建。
3. 在宝塔备份站点目录，在站点目录外解压更新包。确认 index.html 位于解压目录顶层。先复制资源再覆盖 HTML，保留服务器配置及证书验证目录。不要清空站点。删除或改名的旧页面需单独核对后下线。
4. 检查首页、/aboutjeff/、/courses/ 和课间大屏外链。异常时用备份恢复。构建包保留 30 天。

## 本地开发

使用 Node.js 26，执行 npm ci，再执行 npm run dev。执行 npm run build 后用 npm run preview 预览生产版本。部署仅使用 dist 内的文件。发布包不会自动写入服务器。

