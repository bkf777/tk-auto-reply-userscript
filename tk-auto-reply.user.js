// ==UserScript==
// @name         TK Auto Reply
// @namespace    https://github.com/ezrealbbb/tk-auto-reply-userscript
// @version      0.2.0
// @description  自动监听 TikTok 消息并调用后台 AI 回复（需配合 dashboard 后台）
// @author       Pixel-01
// @match        https://www.tiktok.com/*
// @grant        GM_xmlhttpRequest
// @grant        GM_getValue
// @grant        GM_setValue
// @connect      localhost
// @connect      127.0.0.1
// ==/UserScript==

;(function () {
  'use strict'

  // 配置：后台服务地址
  const BACKEND_ORIGIN = 'http://localhost:3000'

  // 简单日志
  const log = (...args) => console.log('[TK-Auto-Reply]', ...args)

  // 生成或获取本地唯一标识（用于标识脚本使用者）
  function getLocalUserId() {
    let id = GM_getValue('tk_local_user_id')
    if (!id) {
      id = 'local-' + Date.now() + '-' + Math.random().toString(36).slice(2, 10)
      GM_setValue('tk_local_user_id', id)
    }
    return id
  }

  // 当前会话 ID（每个聊天窗口一个会话；占位：目前全局一个）
  let currentSessionId = null

  // 发送事件到后台（webhook 占位）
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
        },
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

  // 模拟“发送回复到 TikTok 输入框”的占位实现
  // 真实实现需要分析 TikTok 聊天输入框的 DOM 并触发输入/发送事件
  async function sendReplyToTikTok(replyText) {
    log('【占位】准备发送回复到 TikTok：', replyText)
    // TODO:
    // 1. 找到 TikTok 聊天输入框（通常是 contenteditable 或 input）
    // 2. 设置值并触发 input/change 事件
    // 3. 触发发送按钮的点击事件
    // 目前仅打印日志
  }

  // 处理一条新消息
  async function handleNewMessage(text, meta = {}) {
    const tiktokUserId = getLocalUserId()
    try {
      const res = await chatWithAI(text, tiktokUserId, currentSessionId)
      if (res.ok && res.sessionId) {
        currentSessionId = res.sessionId
      }
      if (res.reply) {
        await sendReplyToTikTok(res.reply)
      }
    } catch (e) {
      log('处理消息失败：', e)
    }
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
        // 改为调用 AI 接口
        handleNewMessage(text, { href: location.href })
      }
    })

    // 也可以定时轮询 DOM，或通过 MutationObserver 监听聊天窗口变化
    const observer = new MutationObserver((mutations) => {
      // TODO: 在这里识别新消息并调用 handleNewMessage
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
