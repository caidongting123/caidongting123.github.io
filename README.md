# 蔡东廷 · 脑内星图

可自由旋转、连续缩放的 3D 个人知识星图，展示工业设计与供应链数字化相关的 8 个领域、45 块碎片与 4 条核心观点。

- 线上地址：[https://caidongting123.github.io/](https://caidongting123.github.io/)
- 默认主题：深空黑（右上角可切换包豪斯纸白）

## 文件结构

- `index.html`：主入口页面
- `world-data.js`：8 个领域、45 块碎片与配图数据
- `world.js` / `world.css`：3D 星图渲染引擎、三种视图与双主题样式
- `director.js` / `director.css`：30 秒开场 7 段刻度、随机探索与联系浮层
- `sound.js` / `assets/intro-cosmos.mp3`：默认静音懒加载的 30 秒柔和深空序幕、探索态展厅底音与 3D 镜头缩放/交互微声
- `assets/`：页面实际引用的图片、二维码与开场配乐资源
- `.nojekyll`：跳过 Jekyll 构建，直接托管静态文件

## 更新方式

修改 `world-data.js`（或替换 `assets/` 图片）后提交并推送到 `main` 分支，GitHub Pages 通常会在 30–60 秒内自动更新线上页面。
