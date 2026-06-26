import { useState } from 'react'
import ImportExcelModal from '../components/ImportExcelModal'
import { useAgent } from '../context/AgentContext'

export default function Bills() {
  const [bills] = useState([])
  const [importOpen, setImportOpen] = useState(false)
  const { setAgentOpen } = useAgent()

  const handleImported = () => {
    // TODO: 刷新账单列表
  }

  return (
    <div>
      {/* 工具栏 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-6 flex flex-wrap items-center gap-3">
        <input
          className="px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-primary w-40"
          type="date"
          placeholder="开始日期"
        />
        <span className="text-gray-400 text-sm">至</span>
        <input
          className="px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-primary w-40"
          type="date"
          placeholder="结束日期"
        />
        <select className="px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-primary bg-white">
          <option>全部类型</option>
          <option>收入</option>
          <option>支出</option>
        </select>
        <select className="px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-primary bg-white">
          <option>全部分类</option>
        </select>
        <div className="flex-1" />
        <button
          onClick={() => setAgentOpen(true)}
          className="px-4 py-2 text-sm border border-gray-200 rounded-lg hover:border-primary hover:text-primary transition-colors"
        >
          💬 AI 分析
        </button>
        <button
          onClick={() => setImportOpen(true)}
          className="px-4 py-2 text-white text-sm rounded-lg hover:shadow-md transition-all"
          style={{ backgroundColor: '#1976d2' }}
        >
          📤 导入 Excel
        </button>
      </div>

      {/* 表格 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50">
              <th className="text-left px-4 py-3 font-medium text-gray-600">日期</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">类型</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">类别</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">金额</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">账户</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">备注</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">操作</th>
            </tr>
          </thead>
          <tbody>
            {bills.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-12 text-gray-400">
                  暂无账单数据，请先导入 Excel
                </td>
              </tr>
            ) : (
              bills.map(bill => (
                <tr key={bill.id} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="px-4 py-3">{bill.date}</td>
                  <td className="px-4 py-3">{bill.type}</td>
                  <td className="px-4 py-3">{bill.category}</td>
                  <td className="px-4 py-3">{bill.amount}</td>
                  <td className="px-4 py-3">{bill.account}</td>
                  <td className="px-4 py-3 text-gray-500 max-w-[200px] truncate">{bill.remark}</td>
                  <td className="px-4 py-3">
                    <button className="text-sm hover:underline" style={{ color: '#1976d2' }}>详情</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        {bills.length > 0 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
            <span className="text-sm text-gray-500">共 {bills.length} 条</span>
            <div className="flex gap-1">
              <button className="px-3 py-1 border border-gray-200 rounded text-sm hover:bg-gray-50">上一页</button>
              <button className="px-3 py-1 text-white rounded text-sm" style={{ backgroundColor: '#1976d2' }}>1</button>
              <button className="px-3 py-1 border border-gray-200 rounded text-sm hover:bg-gray-50">下一页</button>
            </div>
          </div>
        )}
      </div>

      <ImportExcelModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onImported={handleImported}
      />
    </div>
  )
}
