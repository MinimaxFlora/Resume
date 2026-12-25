# Resume

MinimaxFlora 的个人简历，纯静态站点，由 GitHub Pages 托管。

## 结构

- `index.html` — 页面结构与内容（中英文文案以 `data-zh` / `data-en` 成对维护）
- `assets/css/style.css` — 样式（浅色 / 深色、响应式、打印 A4）
- `assets/js/main.js` — 语言切换、主题切换、打印

## 本地预览

```bash
python3 -m http.server 8000
# 打开 http://localhost:8000
```

## 部署

推送到 `main` 分支后，在仓库 Settings → Pages 中选择
Deploy from a branch → `main` / `(root)` 即可。
