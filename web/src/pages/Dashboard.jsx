import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAgent } from '../context/AgentContext'
import ImportExcelModal from '../components/ImportExcelModal'

export default function Dashboard() {
  const navigate = useNavigate()
  const { setAgentOpen } = useAgent()
  const [importOpen, setImportOpen] = useState(false)

  return (
    <div>
      {/* 统计卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500 mb-2">本月收入</p>
          <p className="text-2xl font-bold" style={{ color: '#2e7d32' }}>¥ --</p>
          <p className="text-xs text-gray-400 mt-1">较上月 --</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500 mb-2">本月支出</p>
          <p className="text-2xl font-bold" style={{ color: '#d32f2f' }}>¥ --</p>
          <p className="text-xs text-gray-400 mt-1">较上月 --</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500 mb-2">本月结余</p>
          <p className="text-2xl font-bold" style={{ color: '#1976d2' }}>¥ --</p>
          <p className="text-xs text-gray-400 mt-1">收支平衡</p>
        </div>
      </div>

      {/* 快捷入口 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-base font-semibold text-gray-700 mb-4">快捷操作</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button
            onClick={() => setImportOpen(true)}
            className="flex flex-col items-center gap-2 p-4 rounded-xl border border-gray-100 hover:border-primary hover:shadow-sm transition-all"
          >
            <span className="text-2xl">📤</span>
            <span className="text-sm text-gray-600">导入账单</span>
          </button>
          <button
            onClick={() => navigate('/bills')}
            className="flex flex-col items-center gap-2 p-4 rounded-xl border border-gray-100 hover:border-primary hover:shadow-sm transition-all"
          >
            <span className="text-2xl">📊</span>
            <span className="text-sm text-gray-600">收支报告</span>
          </button>
          <button
            onClick={() => navigate('/bills')}
            className="flex flex-col items-center gap-2 p-4 rounded-xl border border-gray-100 hover:border-primary hover:shadow-sm transition-all"
          >
            <span className="text-2xl">🔍</span>
            <span className="text-sm text-gray-600">筛选查询</span>
          </button>
          <button
            onClick={() => setAgentOpen(true)}
            className="flex flex-col items-center gap-2 p-4 rounded-xl border border-gray-100 hover:border-primary hover:shadow-sm transition-all"
          >
            <span className="text-2xl">💬</span>
            <span className="text-sm text-gray-600">AI 分析</span>
          </button>
        </div>
      </div>

      <ImportExcelModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
      />
    </div>
  )
}
