# Image Background Remover - 技术规格文档

## 1. 项目概述

**项目名称:** Image Background Remover  
**项目类型:** Web 应用 (Cloudflare Workers)  
**核心功能:** 在线移除图片背景，用户上传图片后自动去除背景并返回结果  
**目标用户:** 设计师、电商卖家、需要透明背景图片的用户

## 2. 技术架构

### 2.1 技术栈

| 层级 | 技术 |
|------|------|
| 前端 | HTML + JavaScript (原生) |
| 后端 | Cloudflare Workers |
| 图片处理 API | remove.bg |
| 部署平台 | Cloudflare |

### 2.2 架构图

```
用户浏览器
    ↓ 上传图片
Cloudflare Workers (内存处理)
    ↓ 调用 API
remove.bg
    ↓ 返回结果
用户下载
```

## 3. 功能规格

### 3.1 核心功能

- [x] 图片上传 (支持 JPG, PNG, WebP)
- [x] 图片大小限制 (最大 5MB)
- [x] 调用 remove.bg API 移除背景
- [x] 结果预览与下载
- [x] 无存储设计 (内存处理)

### 3.2 用户流程

1. 用户访问网站
2. 点击上传或拖拽图片
3. 系统显示处理中状态
4. 处理完成后显示结果
5. 用户点击下载保存

## 4. API 集成

### remove.bg API

** Endpoint: ** `https://api.remove.bg/v1.0/removebg`

**请求方式:** POST multipart/form-data

**参数:**
- `image_file`: 图片文件
- `size`: auto
- `format`: png

**免费额度:** 50张/月

**API Key:** 需要从 remove.bg 获取

## 5. 部署

### 5.1 Cloudflare Workers

- 创建新的 Worker
- 配置环境变量 (remove.bg API key)
- 绑定自定义域名 (可选)

### 5.2 域名配置

- 使用 Cloudflare Pages 或 Workers
- 绑定自定义域名

## 6. 安全考虑

- 图片内存处理，不落盘
- API Key 存储在环境变量
- 限制文件大小和类型
- 防止恶意请求

## 7. 成本估算

| 项目 | 免费额度 | 超额费用 |
|------|---------|---------|
| Cloudflare Workers | 100,000 请求/天 | $0.0000005/请求 |
| remove.bg | 50张/月 | $0.002/张 |
| Cloudflare 带宽 | 免费 | - |
