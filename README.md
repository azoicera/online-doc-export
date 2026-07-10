# Online Doc Export

简体中文 | [English](README_EN.md)

将腾讯文档中的分页文档导出为逐页 PNG 图片，并合并生成一个 PDF 文件。

本项目同时以 Codex Skill 的形式发布在 `skills/online-doc-export/` 目录中。
该 Skill 目录可以独立使用；如果不需要完整项目，可以只将这个目录复制到
本地 Codex Skills 目录。

## 功能特性

- 通过有界面的 Chrome 会话登录腾讯文档并保存登录状态。
- 在无头浏览器导出时复用已保存的登录状态。
- 仅截取文档页面元素，不包含浏览器窗口、目录栏或工具栏。
- 将截图、元数据和 PDF 保存到 `output/<doc-id>/`。
- 校验识别到的页面数、截图数量和 PDF 页数是否一致。

## 环境要求

- Node.js 20 或更高版本
- Python 3.10 或更高版本
- Google Chrome

安装依赖：

```bash
npm install
python3 -m pip install -r requirements.txt
npx playwright install
```

## 快速开始

设置要导出的腾讯文档地址：

```bash
export QQDOCS_URL="https://docs.qq.com/doc/DPLACEHOLDERDOCID"
```

保存登录状态。运行命令后会打开 Chrome 窗口，请手动完成登录，然后返回终端并按
Enter 键。

```bash
npm run auth
```

导出逐页截图、生成 PDF 并校验结果：

```bash
npm run export
```

输出文件位于：

```text
output/
  auth/
    qqdocs-state.json
  <doc-id>/
    screenshots/
      page-01.png
      page-02.png
    pdf/
      qqdocs-export.pdf
    capture-metadata.json
```

## 命令说明

```bash
npm run auth      # 打开 Chrome 并将登录状态保存到 output/auth/qqdocs-state.json
npm run capture   # 使用已保存的登录状态截取文档页面
npm run pdf       # 将截图合并为 output/<doc-id>/pdf/qqdocs-export.pdf
npm run validate  # 校验截图数量和 PDF 页数
npm run export    # 依次执行截图、PDF 合并和结果校验
```

## 配置项

可用的环境变量：

| 变量 | 默认值 | 说明 |
| --- | --- | --- |
| `QQDOCS_URL` | `https://docs.qq.com/doc/DPLACEHOLDERDOCID` | 要导出的腾讯文档地址。 |
| `QQDOCS_OUTPUT_DIR` | `output/<doc-id>` | 可选的自定义导出目录。 |
| `VIEWPORT_WIDTH` | `1600` | 浏览器视口宽度。 |
| `VIEWPORT_HEIGHT` | `1400` | 浏览器视口高度。 |
| `DEVICE_SCALE_FACTOR` | `2` | 截图缩放倍数。 |
| `SETTLE_MS` | `1200` | 截取每页前的等待时间，单位为毫秒。 |

请勿提交真实的腾讯文档地址、导出的文档或保存的登录状态。运行时生成的
`output/` 目录默认已被 Git 忽略。

## 安装 Codex Skill

如需只安装 Skill，请运行：

```bash
mkdir -p "${CODEX_HOME:-$HOME/.codex}/skills/online-doc-export"
cp -R skills/online-doc-export/* "${CODEX_HOME:-$HOME/.codex}/skills/online-doc-export/"
```

然后在 Codex 中调用：

```text
使用 $online-doc-export 导出这个分页腾讯文档。
```

## 项目文档

- [使用说明](docs/usage.md)
- [项目结构](docs/project-structure.md)
- [故障排查](docs/troubleshooting.md)

## 许可证

MIT
