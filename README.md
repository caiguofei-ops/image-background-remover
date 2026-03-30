# 🖼️ Image Background Remover

在线移除图片背景工具，基于 Cloudflare Workers + remove.bg API。

## 功能特性

- ✅ 纯前端界面，无需下载
- ✅ 拖拽上传支持
- ✅ 内存处理，不存储任何图片
- ✅ Cloudflare 全球加速
- ✅ 免费额度内无费用

## 技术栈

| 技术 | 说明 |
|------|------|
| 前端 | 原生 HTML + JavaScript |
| 后端 | Cloudflare Workers |
| API | remove.bg |
| 部署 | Cloudflare |

## 快速部署

### 1. 准备工作

获取 remove.bg API Key：
1. 访问 https://www.remove.bg/api
2. 注册账号
3. 获取 API Key

### 2. 部署到 Cloudflare

```bash
# 安装 Wrangler
npm install -g wrangler

# 登录 Cloudflare
wrangler login

# 部署
wrangler deploy
```

### 3. 配置 API Key

在 Cloudflare Dashboard：
1. 进入 Workers → 你的 Worker
2. 设置 → 环境变量
3. 添加 `REMOVE_BG_API_KEY`

或使用命令行：
```bash
wrangler secret put REMOVE_BG_API_KEY
```

## 本地开发

```bash
wrangler dev
```

访问 http://localhost:8787

## 使用方法

1. 打开网站
2. 点击上传或拖拽图片
3. 等待处理完成
4. 下载结果

## 免费额度

| 服务 | 免费额度 |
|------|---------|
| Cloudflare Workers | 100,000 请求/天 |
| remove.bg | 50 张/月 |

## 目录结构

```
image-background-remover/
├── SPEC.md      # 技术规格文档
├── README.md    # 本文件
├── index.js     # Cloudflare Worker 代码
└── wrangler.toml # 配置文件
```

## License

MIT
