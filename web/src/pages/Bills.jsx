import { useState, useEffect, useCallback } from 'react'
import api from '../api'
import ImportExcelModal from '../components/ImportExcelModal'
import { useAgent } from '../context/AgentContext'

function DetailModal({ bill, onClose }) {
  if (!bill) return null
  const fields = [
    ['日期', bill.date],
    ['类型', bill.type],
    ['金额', bill.amount],
    ['类别', bill.category],
    ['二级分类', bill.subCategory],
    ['账户', bill.account],
    ['账本', bill.book],
    ['退款', bill.refund],
    ['优惠', bill.discount],
    ['备注', bill.remark],
    ['标签', bill.tags],
    ['报销账户', bill.reimbursementAccount],
    ['报销金额', bill.reimbursementAmount],
    ['报销明细', bill.reimbursementDetail],
    ['币种', bill.currency],
    ['地址', bill.address],
  ]

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div
        className="bg-white rounded-xl shadow-xl w-full max-w-lg mx-4 max-h-[80vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between rounded-t-xl">
          <h2 className="text-lg font-semibold text-gray-800">账单详情</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">&times;</button>
        </div>
        <div className="px-6 py-4 space-y-2">
          {fields.map(([label, value]) => (
            <div key={label} className="flex items-start border-b border-gray-50 pb-2 last:border-0">
              <span className="text-gray-500 text-sm w-20 shrink-0">{label}</span>
              <span className="text-gray-800 text-sm flex-1 text-right">{value || '-'}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default function Bills() {
  const [bills, setBills] = useState([])
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(0)
  const [totalElements, setTotalElements] = useState(0)
  const [loading, setLoading] = useState(false)
  const [importOpen, setImportOpen] = useState(false)
  const [detail, setDetail] = useState(null)
  const { setAgentOpen } = useAgent()

  const fetchBills = useCallback(async () => {
    setLoading(true)
    try {
      const res = await api.get('/bill/list', { params: { page, size: 20 } })
      if (res.code === 0) {
        setBills(res.data.content || [])
        setTotalPages(res.data.totalPages || 0)
        setTotalElements(res.data.totalElements || 0)
      }
    } catch {
      // ignore
    } finally {
      setLoading(false)
    }
  }, [page])

  useEffect(() => {
    fetchBills()
  }, [fetchBills])

  const handleImported = () => {
    setPage(1)
    fetchBills()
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
            {loading ? (
              <tr>
                <td colSpan={7} className="text-center py-12 text-gray-400">
                  加载中...
                </td>
              </tr>
            ) : bills.length === 0 ? (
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
                    <button className="text-sm hover:underline" style={{ color: '#1976d2' }} onClick={() => setDetail(bill)}>详情</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
            <span className="text-sm text-gray-500">共 {totalElements} 条</span>
            <div className="flex gap-1">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="px-3 py-1 border border-gray-200 rounded text-sm hover:bg-gray-50 disabled:opacity-40"
              >
                上一页
              </button>
              <button
                className="px-3 py-1 text-white rounded text-sm"
                style={{ backgroundColor: '#1976d2' }}
              >
                {page}
              </button>
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
                className="px-3 py-1 border border-gray-200 rounded text-sm hover:bg-gray-50 disabled:opacity-40"
              >
                下一页
              </button>
            </div>
          </div>
        )}
      </div>

      <ImportExcelModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onImported={handleImported}
      />

      <DetailModal bill={detail} onClose={() => setDetail(null)} />
    </div>
  )
}
