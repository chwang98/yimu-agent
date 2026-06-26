import { useNavigate, useLocation } from 'react-router-dom'
import { AgentProvider, useAgent } from '../context/AgentContext'
import AgentDrawer from './AgentDrawer'

const menuItems = [
  { path: '/', label: '仪表盘', icon: '📊' },
  { path: '/bills', label: '账单管理', icon: '📋' },
]

function LayoutInner({ children }) {
  const navigate = useNavigate()
  const location = useLocation()
  const { agentOpen, setAgentOpen } = useAgent()

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('username')
    navigate('/login')
  }

  return (
    <div className="min-h-screen flex bg-gray-50">
      {/* 侧边栏 */}
      <aside className="w-56 text-white flex flex-col shadow-lg" style={{ backgroundColor: '#1a1a2e' }}>
        <div className="p-5 border-b border-white/10">
          <h1 className="text-lg font-bold tracking-wide">Yimu Agent</h1>
          <p className="text-xs text-gray-400 mt-1">智能账单分析</p>
        </div>

        <nav className="flex-1 py-4">
          {menuItems.map(item => (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`w-full text-left px-5 py-3 flex items-center gap-3 transition-colors
                ${location.pathname === item.path ? 'bg-white/10' : 'hover:bg-white/5'}
              `}
              style={location.pathname === item.path ? { borderLeft: '3px solid #1976d2' } : {}}
            >
              <span>{item.icon}</span>
              <span className="text-sm">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-white/10">
          <button
            onClick={handleLogout}
            className="w-full text-left px-3 py-2 text-sm text-gray-400 hover:text-white hover:bg-white/5 rounded transition-colors"
          >
            退出登录
          </button>
        </div>
      </aside>

      {/* 主内容区 */}
      <main className="flex-1 flex flex-col min-h-screen">
        <header className="bg-white shadow-sm px-6 py-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-700">
            {menuItems.find(m => m.path === location.pathname)?.label || ''}
          </h2>
          <span className="text-sm text-gray-500">
            {localStorage.getItem('username') || '用户'}
          </span>
        </header>

        <div className="flex-1 p-6 overflow-auto">
          {children}
        </div>
      </main>

      {/* Agent 悬浮按钮 */}
      <button
        onClick={() => setAgentOpen(true)}
        className="fixed bottom-6 right-6 w-14 h-14 rounded-full shadow-lg flex items-center justify-center text-white text-2xl hover:shadow-xl hover:scale-105 transition-all z-40"
        style={{ backgroundColor: '#1976d2' }}
        title="AI 助手"
      >
        🤖
      </button>

      <AgentDrawer open={agentOpen} onClose={() => setAgentOpen(false)} />
    </div>
  )
}

export default function Layout({ children }) {
  return (
    <AgentProvider>
      <LayoutInner>{children}</LayoutInner>
    </AgentProvider>
  )
}
