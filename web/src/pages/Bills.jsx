export default function Bills() {
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="text-white p-4 shadow-md flex items-center justify-between" style={{ backgroundColor: '#1976d2' }}>
        <h1 className="text-xl font-bold">账单管理</h1>
        <a href="/" className="text-white text-sm">返回首页</a>
      </header>
      <div className="max-w-6xl mx-auto p-6">
        <div className="bg-white rounded-xl shadow-md p-6">
          <p className="text-center text-gray-400">账单数据将在此展示</p>
        </div>
      </div>
    </div>
  )
}
