# TK Auto Reply - 油猴脚本

自动监听 TikTok 页面事件并通过后台服务进行自动回复。

## 安装
1. 安装 Tampermonkey / Violentmonkey
2. 打开 `tk-auto-reply.user.js`，复制内容并在油猴中新建脚本粘贴保存
3. 确保 `dashboard` 后台服务已启动（默认 http://localhost:3000）

## 配置
- `BACKEND_ORIGIN`：后台服务地址（默认 `http://localhost:3000`）
- 目前为占位实现：需要根据真实 TikTok 聊天 DOM 来完善监听逻辑

## 事件类型（发送到后台 /api/webhook）
- `ready`：页面加载就绪
- `message`：捕获到聊天消息（占位）
- `action`：其他交互事件

## License
MIT
