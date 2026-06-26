import { useState, useRef, useEffect } from 'react'
import api from '../api'

export default function AgentDrawer({ open, onClose }) {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: '你好！我是智能账单分析助手，有什么可以帮你的？' }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const messagesEndRef = useRef(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = async () => {
    if (!input.trim() || loading) return
    const userMsg = { role: 'user', content: input }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setLoading(true)

    // TODO: 对接后端 SSE 流式 API
    setTimeout(() => {
      setMessages(prev => [...prev, { role: 'assistant', content: '功能开发中，敬请期待...' }])
      setLoading(false)
    }, 1000)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  if (!open) return null

  return (
    <>
      {/* 遮罩层 */}
      <div className="fixed inset-0 bg-black/30 z-50" onClick={onClose} />

      {/* 抽屉面板 */}
      <div className="fixed right-0 top-0 h-full w-full max-w-md bg-white shadow-2xl z-50 flex flex-col animate-slide-in"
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
              <div className={`max-w-[80%] px-4 py-2 rounded-2xl text-sm leading-relaxed
                ${msg.role === 'user'
                  ? 'text-white'
                  : 'bg-gray-100 text-gray-800'}
              `} style={msg.role === 'user' ? { backgroundColor: '#1976d2' } : {}}
              >
                {msg.content}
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
          {['本月支出汇总', '上月餐饮消费', '收支对比'].map(q => (
            <button
              key={q}
              onClick={() => { setInput(q); setTimeout(() => handleSend(), 50) }}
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
            onClick={handleSend}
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
      `}</style>
    </>
  )
}
