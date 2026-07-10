# Online Doc Export Reference

## 1. 安装方式

如果用户希望单独安装这个 skill，而不是整个仓库，复制整个 `skills/online-doc-export/` 目录到本地 Codex skills 目录即可：

```bash
mkdir -p "${CODEX_HOME:-$HOME/.codex}/skills/online-doc-export"
cp -R skills/online-doc-export/* "${CODEX_HOME:-$HOME/.codex}/skills/online-doc-export/"
```

这个 skill 是自包含的，`scripts/` 中已经带有执行脚本。

## 2. 常见调用方式

显式调用 skill：

```text
使用 $online-doc-export 导出这个腾讯文档
```

更完整的调用方式：

```text
使用 $online-doc-export 打开这个腾讯文档，等我手工登录后，按页截图正文区域并合并成 PDF
```

## 3. 典型工作流

1. 用带界面的浏览器打开腾讯文档 URL。
2. 等待用户手工登录。
3. 保存登录态到 `output/auth/qqdocs-state.json`。
4. 访问目标文档并滚动全篇，触发分页懒加载。
5. 对每个页面画布单独截图。
6. 按 `page-01.png`、`page-02.png` 这样的命名保存。
7. 合并截图到 PDF。
8. 将结果保存到 `output/<doc-id>/`。

## 4. 截图规则

- 截取页面元素，不截取整个浏览器可视区。
- 不保留左侧 outline、大纲、顶部菜单、浮动工具和底部状态栏。
- 优先对 `.melo-page-main-view.page-N` 做元素级截图。
- 在截图前先完整滚动文档，确保所有页面都已渲染。
- 从 URL 中解析文档 ID，用作输出目录名称。

## 5. 输出结构

```text
output/
  auth/
    qqdocs-state.json
  <doc-id>/
    screenshots/
      page-01.png
      page-02.png
      ...
    pdf/
      qqdocs-export.pdf
    capture-metadata.json
```

## 6. 仓库集成说明

如果当前仓库同时存在根目录 `scripts/` 和 `skills/online-doc-export/scripts/`：

- 以 `skills/online-doc-export/scripts/` 为真实实现
- 允许根目录 `scripts/` 作为薄包装入口
- 修改逻辑时优先改 skill 内脚本，避免双份实现漂移

## 7. 验证清单

每次实现或重构后，至少检查：

1. 登录态是否可复用。
2. 截图数量是否等于文档页数。
3. 输出路径是否落到 `output/<doc-id>/`。
4. 每页截图是否只包含正文页面。
5. PDF 是否成功生成且页数一致。

## 8. 常见故障排查

### 缺少登录态文件

现象：

- 报错 `Missing auth state file`

处理：

- 重新打开带界面浏览器
- 让用户手工登录
- 重新保存 storage state 到 `output/auth/qqdocs-state.json`

### 没有检测到页面

现象：

- 报错 `No document pages detected`

处理：

- 确认目标链接是分页腾讯文档，而不是其他类型页面
- 检查腾讯文档 DOM 是否发生变化
- 检查选择器 `.melo-page-main-view` 是否仍可用

### 只截到部分页面

现象：

- 导出页数少于文档真实页数

处理：

- 增加滚动等待时间
- 先滚动到文档底部，再回到顶部开始截图
- 检查是否存在更强的懒加载

### PDF 未生成

现象：

- 报错 `No screenshots found. Run the capture step first.`

处理：

- 先确认截图步骤已经成功
- 检查 `output/<doc-id>/screenshots/` 下是否已有图片
- 再执行图片合并脚本
