import { Link } from 'react-router-dom'

export default function Dashboard() {
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="text-white p-4 shadow-md" style={{ backgroundColor: '#1976d2' }}>
        <h1 className="text-xl font-bold">智能账单分析 Agent</h1>
      </header>
      <div className="max-w-4xl mx-auto p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Link to="/bills" className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition">
            <h2 className="text-lg font-semibold mb-2">账单管理</h2>
            <p className="text-gray-500">查看、筛选、导入账单数据</p>
          </Link>
          <Link to="/agent" className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition">
            <h2 className="text-lg font-semibold mb-2">AI 对话</h2>
            <p className="text-gray-500">通过自然语言分析财务数据</p>
          </Link>
        </div>
      </div>
    </div>
  )
}
