// ==UserScript==
// @name         TK Auto Reply
// @namespace    https://github.com/ezrealbbb/tk-auto-reply-userscript
// @version      0.1.0
// @description  自动监听 TikTok 消息并回复（需配合后台服务）
// @author       Pixel-01
// @match        https://www.tiktok.com/*
// @grant        GM_xmlhttpRequest
// @connect      localhost
// @connect      127.0.0.1
// ==/UserScript==

;(function () {
  'use strict'

  // 配置：后台服务地址
  const BACKEND_ORIGIN = 'http://localhost:3000'

  // 简单日志
  const log = (...args) => console.log('[TK-Auto-Reply]', ...args)

  // 发送事件到后台（示例：页面加载、消息接收等）
  function sendToBackend(type, payload) {
    return new Promise((resolve, reject) => {
      if (typeof GM_xmlhttpRequest === 'undefined') {
        log('GM_xmlhttpRequest 不可用，请确保在油猴环境中运行')
        return reject(new Error('GM_xmlhttpRequest not available'))
      }
      GM_xmlhttpRequest({
        method: 'POST',
        url: `${BACKEND_ORIGIN}/api/webhook`,
        headers: { 'Content-Type': 'application/json' },
        data: JSON.stringify({ type, payload, ts: Date.now() }),
        onload: (res) => {
          log('后台响应：', res.status, res.responseText)
          resolve(res)
        },
        onerror: (err) => {
          log('请求后台失败：', err)
          reject(err)
        }
      })
    })
  }

  // AI 对话接口（调用后台 /api/chat）
  function chatWithAI(message, tiktokUserId, sessionId) {
    return new Promise((resolve, reject) => {
      if (typeof GM_xmlhttpRequest === 'undefined') {
        log('GM_xmlhttpRequest 不可用')
        return reject(new Error('GM_xmlhttpRequest not available'))
      }
      GM_xmlhttpRequest({
        method: 'POST',
        url: `${BACKEND_ORIGIN}/api/chat`,
        headers: { 'Content-Type': 'application/json' },
        data: JSON.stringify({
          tiktokUserId,
          message,
          sessionId,
        }),
        onload: (res) => {
          try {
            const data = JSON.parse(res.responseText)
            log('AI 回复：', data)
            resolve(data)
          } catch (e) {
            log('解析 AI 回复失败：', e)
            reject(e)
          }
        },
        onerror: reject,
      })
    })
  }

  // TODO：根据 TikTok 页面真实 DOM / 事件来监听消息
  // 下面是占位示例：监听页面点击并上报（后续改为监听聊天消息）
  function startListener() {
    log('启动监听...')
    document.addEventListener('click', (e) => {
      const target = e.target
      // 示例：只上报带有特定类名的元素
      if (target && target.classList && target.classList.contains('tiktok-message')) {
        const text = target.textContent || ''
        sendToBackend('message', { text, href: location.href })
      }
    })

    // 也可以定时轮询 DOM，或通过 MutationObserver 监听聊天窗口变化
    const observer = new MutationObserver((mutations) => {
      // TODO: 在这里识别新消息并调用 chatWithAI
    })
    observer.observe(document.body, { childList: true, subtree: true })

    log('已挂载 DOM 监听器（占位实现）')
  }

  // 初始化
  window.addEventListener('load', () => {
    log('TikTok 页面加载完成')
    startListener()
    // 示例：向后台发送“就绪”事件
    sendToBackend('ready', { url: location.href, title: document.title })
  })
})()
