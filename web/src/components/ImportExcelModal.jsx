import { useState, useRef } from 'react'
import api from '../api'

export default function ImportExcelModal({ open, onClose, onImported }) {
  const [step, setStep] = useState('select') // select | preview | importing | result
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const fileInputRef = useRef(null)

  const reset = () => {
    setStep('select')
    setFile(null)
    setPreview(null)
    setResult(null)
    setError('')
  }

  const handleClose = () => {
    reset()
    onClose()
  }

  const handleFileChange = (e) => {
    const f = e.target.files[0]
    if (!f) return
    const ext = f.name.split('.').pop().toLowerCase()
    if (!['xlsx', 'xls'].includes(ext)) {
      setError('仅支持 .xlsx 或 .xls 格式的文件')
      return
    }
    setFile(f)
    setError('')
    uploadPreview(f)
  }

  const uploadPreview = async (f) => {
    setStep('preview')
    setError('')
    try {
      const formData = new FormData()
      formData.append('file', f)
      const res = await api.post('/bill/preview', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      if (res.code === 0) {
        setPreview(res.data)
      } else {
        setError(res.message || '解析失败')
        setStep('select')
      }
    } catch {
      setError('网络错误，请重试')
      setStep('select')
    }
  }

  const handleImport = async () => {
    setStep('importing')
    setError('')
    try {
      const formData = new FormData()
      formData.append('file', file)
      const res = await api.post('/bill/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      if (res.code === 0) {
        setResult(res.data)
        setStep('result')
        if (onImported) onImported()
      } else {
        setError(res.message || '导入失败')
        setStep('preview')
      }
    } catch {
      setError('网络错误，请重试')
      setStep('preview')
    }
  }

  if (!open) return null

  return (
    <>
      <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center" onClick={handleClose}>
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 max-h-[80vh] flex flex-col"
          onClick={e => e.stopPropagation()}
        >
          {/* 头部 */}
          <div className="flex items-center justify-between px-6 py-4 border-b">
            <h3 className="text-lg font-semibold text-gray-800">📤 导入 Excel</h3>
            <button onClick={handleClose} className="text-gray-400 hover:text-gray-600 text-xl">&times;</button>
          </div>

          {/* 内容 */}
          <div className="flex-1 overflow-auto p-6">
            {error && (
              <div className="mb-4 px-4 py-2 bg-red-50 text-red-600 text-sm rounded-lg border border-red-200">
                {error}
              </div>
            )}

            {/* 选择文件 */}
            {step === 'select' && (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-gray-300 rounded-xl p-10 text-center cursor-pointer hover:border-primary hover:bg-blue-50/30 transition-all"
              >
                <span className="text-4xl block mb-3">📁</span>
                <p className="text-gray-600 font-medium">点击选择 Excel 文件</p>
                <p className="text-xs text-gray-400 mt-2">支持 .xlsx / .xls 格式</p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".xlsx,.xls"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </div>
            )}

            {/* 解析预览 */}
            {step === 'preview' && preview && (
              <div>
                <div className="flex items-center justify-center gap-2 text-gray-500 mb-4">
                  <span className="animate-spin">⏳</span> 正在解析...
                </div>
                <p className="text-sm text-gray-600 mb-2">文件名：{file?.name}</p>
                <p className="text-sm text-gray-600 mb-4">共解析到 <strong>{preview.totalRows}</strong> 条记录</p>
                {preview.preview && preview.preview.length > 0 && (
                  <div className="border rounded-lg overflow-hidden mb-4">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="bg-gray-50 border-b">
                          <th className="px-3 py-2 text-left text-gray-500">日期</th>
                          <th className="px-3 py-2 text-left text-gray-500">类型</th>
                          <th className="px-3 py-2 text-left text-gray-500">类别</th>
                          <th className="px-3 py-2 text-left text-gray-500">金额</th>
                          <th className="px-3 py-2 text-left text-gray-500">备注</th>
                        </tr>
                      </thead>
                      <tbody>
                        {preview.preview.map((row, i) => (
                          <tr key={i} className="border-b border-gray-50">
                            <td className="px-3 py-2">{row.date}</td>
                            <td className="px-3 py-2">{row.type}</td>
                            <td className="px-3 py-2">{row.category}</td>
                            <td className="px-3 py-2">{row.amount}</td>
                            <td className="px-3 py-2 text-gray-500">{row.remark}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                <button
                  onClick={handleImport}
                  className="w-full py-3 text-white font-medium rounded-xl hover:shadow-lg transition-all"
                  style={{ backgroundColor: '#1976d2' }}
                >
                  确认导入
                </button>
              </div>
            )}

            {/* 导入中 */}
            {step === 'importing' && (
              <div className="text-center py-8">
                <span className="text-3xl block mb-3 animate-bounce">📤</span>
                <p className="text-gray-600">正在导入数据...</p>
              </div>
            )}

            {/* 导入结果 */}
            {step === 'result' && result && (
              <div className="text-center py-4">
                <span className="text-4xl block mb-4">✅</span>
                <p className="text-lg font-semibold text-gray-800 mb-2">导入完成</p>
                <div className="grid grid-cols-2 gap-3 mt-4">
                  <div className="bg-green-50 rounded-xl p-3">
                    <p className="text-2xl font-bold" style={{ color: '#2e7d32' }}>{result.inserted}</p>
                    <p className="text-xs text-gray-500">新增</p>
                  </div>
                  <div className="bg-blue-50 rounded-xl p-3">
                    <p className="text-2xl font-bold" style={{ color: '#1976d2' }}>{result.updated}</p>
                    <p className="text-xs text-gray-500">更新</p>
                  </div>
                </div>
                <button
                  onClick={handleClose}
                  className="mt-6 px-8 py-2 text-white font-medium rounded-lg"
                  style={{ backgroundColor: '#1976d2' }}
                >
                  完成
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
