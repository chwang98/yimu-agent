import { useState, useRef, useEffect, useCallback } from 'react'
import ReactEChartsCore from 'echarts-for-react'
import MarkdownIt from 'markdown-it'

const md = new MarkdownIt({ html: true, breaks: true, linkify: true })

const BASE_URL = 'http://localhost:8080/api'

export default function AgentDrawer({ open, onClose }) {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: '你好！我是智能账单分析助手，有什么可以帮你的？' }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const messagesEndRef = useRef(null)
  const abortRef = useRef(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = useCallback(async (text) => {
    const msg = text || input
    if (!msg.trim() || loading) return

    const userMsg = { role: 'user', content: msg }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setLoading(true)

    // 添加一个空的 assistant 消息用于流式填充
    const assistantIdx = messages.length + 1
    setMessages(prev => [...prev, { role: 'assistant', content: '', charts: [] }])

    const token = localStorage.getItem('token')
    const controller = new AbortController()
    abortRef.current = controller

    try {
      const response = await fetch(`${BASE_URL}/agent/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ message: msg }),
        signal: controller.signal,
      })

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`)
      }

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() || '' // 保留未完成的行

        for (const line of lines) {
          if (line.startsWith('event:')) continue
          if (!line.startsWith('data:')) continue

          const data = line.slice(5).trim()
          if (data === '[DONE]') break

          setMessages(prev => {
            const updated = [...prev]
            const last = updated[assistantIdx]
            if (last && last.role === 'assistant') {
              updated[assistantIdx] = {
                ...last,
                content: last.content + data
              }
            }
            return updated
          })
        }
      }

      // 流结束后解析图表
      setMessages(prev => {
        const updated = [...prev]
        const last = updated[assistantIdx]
        if (last && last.role === 'assistant') {
          const { text, charts } = parseCharts(last.content)
          console.log('[parseCharts] charts:', charts.length, 'text len:', text.length, 'has table?', text.includes('|'))
          updated[assistantIdx] = { ...last, content: text, charts }
        }
        return updated
      })
    } catch (err) {
      if (err.name === 'AbortError') return
      console.error('Agent chat error:', err)
      setMessages(prev => {
        const updated = [...prev]
        const last = updated[assistantIdx]
        if (last && last.role === 'assistant') {
          updated[assistantIdx] = {
            ...last,
            content: last.content || '抱歉，请求失败，请稍后重试。'
          }
        }
        return updated
      })
    } finally {
      setLoading(false)
      abortRef.current = null
    }
  }, [input, loading, messages.length])

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  // 解析消息中的图表配置
  const parseCharts = (text) => {
    if (!text) return { text: '', charts: [] }
    const charts = []
    // 宽松匹配：``或```包裹的 chart JSON，使用反向引用确保首尾一致
    const regex = /(`{2,3})\s*chart\s*([\s\S]*?)\1/g
    let match
    let cleanedText = text
    while ((match = regex.exec(text)) !== null) {
      try {
        const jsonStr = match[2].trim()
        const config = JSON.parse(jsonStr)
        // 确保 value 为数字类型
        if (config.data) {
          config.data = config.data.map(d => ({ ...d, value: Number(d.value) || 0 }))
        }
        if (config.series) {
          config.series = config.series.map(s => ({
            ...s,
            data: (s.data || []).map(v => typeof v === 'number' ? v : (Number(v) || 0))
          }))
        }
        if (config.xAxis) {
          config.xAxis = config.xAxis.map(String)
        }
        charts.push(config)
        cleanedText = cleanedText.replace(match[0], '')
      } catch (e) {
        console.warn('Chart parse failed:', match[0].substring(0, 60), e.message)
      }
    }
    return { text: cleanedText.trim(), charts }
  }

  // 渲染图表
  const renderChart = (config, idx) => {
    if (config.chartType === 'pie') {
      const option = {
        title: { text: config.title || '', left: 'center', textStyle: { fontSize: 13 } },
        tooltip: { trigger: 'item', formatter: '{b}: ¥{c} ({d}%)' },
        series: [{
          type: 'pie',
          radius: ['35%', '65%'],
          center: ['50%', '55%'],
          data: (config.data || []).map(d => ({ name: d.name, value: d.value })),
          label: { formatter: '{b}\n{d}%', fontSize: 10 },
        }]
      }
      return (
        <div key={idx} className="my-3 bg-white rounded-lg" style={{ height: 260, width: '100%' }}>
          <ReactEChartsCore option={option} style={{ height: '100%', width: '100%' }} />
        </div>
      )
    }

    if (config.chartType === 'line') {
      const option = {
        title: { text: config.title || '', left: 'center', textStyle: { fontSize: 13 } },
        tooltip: { trigger: 'axis' },
        legend: { bottom: 0, data: (config.series || []).map(s => s.name) },
        grid: { left: '3%', right: '4%', bottom: '15%', containLabel: true },
        xAxis: { type: 'category', data: config.xAxis || [], boundaryGap: false },
        yAxis: { type: 'value' },
        series: (config.series || []).map(s => ({
          name: s.name,
          type: 'line',
          data: s.data || [],
          smooth: true,
          symbol: 'none',
        }))
      }
      return (
        <div key={idx} className="my-3 bg-white rounded-lg" style={{ height: 260, width: '100%' }}>
          <ReactEChartsCore option={option} style={{ height: '100%', width: '100%' }} />
        </div>
      )
    }

    return null
  }

  // Markdown -> HTML (markdown-it, 同 DataAgent 方案)
  const renderContent = (content) => {
    if (!content) return null
    // 修复 agent 输出的紧密表格：|cell|cell||cell|cell| → 标准换行表格
    const normalized = content
      .replace(/\|\|/g, '|\n|')
      .replace(/([^\n|])(?=\|[^|\n]+\|[^|\n]*\|)/g, '$1\n\n')
    console.log('[MD RAW]', normalized.substring(0, 500))
    const html = md.render(normalized)
    console.log('[MD HTML table?]', html.includes('<table>') ? 'YES' : 'NO')
    return <div className="md-content" dangerouslySetInnerHTML={{ __html: html }} />
  }

  if (!open) return null

  return (
    <>
      {/* 遮罩层 */}
      <div className="fixed inset-0 bg-black/30 z-50" onClick={onClose} />

      {/* 抽屉面板 */}
      <div className="fixed right-0 top-0 h-full w-full max-w-lg bg-white shadow-2xl z-50 flex flex-col animate-slide-in"
        style={{ animation: 'slideIn 0.3s ease-out' }}
      >
        {/* 头部 */}
        <div className="flex items-center justify-between px-5 py-4 border-b" style={{ backgroundColor: '#1976d2' }}>
          <div className="flex items-center gap-2 text-white">
            <span className="text-xl">🤖</span>
            <span className="font-semibold">AI 助手</span>
          </div>
          <button onClick={onClose} className="text-white/80 hover:text-white text-xl leading-none">&times;</button>
        </div>

        {/* 消息列表 */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed
                ${msg.role === 'user'
                  ? 'text-white'
                  : 'bg-gray-100 text-gray-800'}
              `} style={msg.role === 'user' ? { backgroundColor: '#1976d2' } : {}}
              >
                {msg.role === 'assistant' ? renderContent(msg.content) : msg.content}
                {/* 图表渲染 */}
                {msg.charts && msg.charts.map((chart, ci) => renderChart(chart, ci))}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="bg-gray-100 px-4 py-2 rounded-2xl text-sm text-gray-400">
                思考中...
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* 快捷提问 */}
        <div className="px-4 py-2 border-t flex gap-2 overflow-x-auto">
          {['本月支出汇总', '上月餐饮消费', '收支对比', '本月退款统计', '报销汇总'].map(q => (
            <button
              key={q}
              onClick={() => handleSend(q)}
              className="whitespace-nowrap px-3 py-1 text-xs border border-gray-200 rounded-full hover:border-primary hover:text-primary transition-colors"
            >
              {q}
            </button>
          ))}
        </div>

        {/* 输入区 */}
        <div className="p-4 border-t flex gap-2">
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="输入问题..."
            className="flex-1 px-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-primary transition-colors"
            disabled={loading}
          />
          <button
            onClick={() => handleSend()}
            disabled={loading || !input.trim()}
            className="px-5 py-2 text-white text-sm rounded-xl disabled:opacity-50 transition-opacity"
            style={{ backgroundColor: '#1976d2' }}
          >
            发送
          </button>
        </div>
      </div>

      <style>{`
        @keyframes slideIn {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
        .md-content h1 { font-size: 1rem; font-weight: 700; margin: 0.75rem 0 0.25rem; }
        .md-content h2 { font-size: 0.875rem; font-weight: 700; margin: 0.75rem 0 0.25rem; }
        .md-content h3 { font-size: 0.875rem; font-weight: 600; margin: 0.5rem 0 0.25rem; }
        .md-content p { margin: 0.25rem 0; }
        .md-content ul, .md-content ol { padding-left: 1rem; margin: 0.25rem 0; }
        .md-content li { font-size: 0.75rem; }
        .md-content code { background: #e5e7eb; padding: 0 0.25rem; border-radius: 0.25rem; font-size: 0.75rem; }
        .md-content pre { background: #1f2937; color: #4ade80; padding: 0.5rem; border-radius: 0.375rem; overflow-x: auto; margin: 0.5rem 0; font-size: 0.75rem; }
        .md-content pre code { background: transparent; padding: 0; color: inherit; }
        .md-content hr { margin: 0.5rem 0; border-color: #d1d5db; }
        .md-content strong { font-weight: 600; }
        .md-content blockquote { border-left: 3px solid #60a5fa; padding-left: 0.75rem; margin: 0.5rem 0; color: #6b7280; font-style: italic; }
        /* 表格样式 */
        .md-content table {
          border-collapse: collapse !important;
          width: 100% !important;
          margin: 10px 0 !important;
        }
        .md-content table th,
        .md-content table td {
          border: 1px solid #dfe2e5 !important;
          padding: 4px 10px !important;
          text-align: left !important;
        }
        .md-content table th {
          font-weight: 600 !important;
          background-color: #f6f8fa !important;
        }
        .md-content table tr:nth-child(2n) td {
          background-color: #f6f8fa !important;
        }
      `}</style>
    </>
  )
}
