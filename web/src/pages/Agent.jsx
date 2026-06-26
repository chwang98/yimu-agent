export default function Agent() {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <header className="text-white p-4 shadow-md flex items-center justify-between" style={{ backgroundColor: '#1976d2' }}>
        <h1 className="text-xl font-bold">AI 对话</h1>
        <a href="/" className="text-white text-sm">返回首页</a>
      </header>
      <div className="flex-1 max-w-3xl mx-auto w-full p-6 flex flex-col">
        <div className="flex-1 bg-white rounded-xl shadow-md p-6 mb-4 overflow-y-auto">
          <p className="text-center text-gray-400">对话内容将在此展示</p>
        </div>
        <div className="flex gap-2">
          <input className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:border-primary" placeholder="输入您的问题..." />
          <button className="px-6 py-3 text-white rounded-xl" style={{ backgroundColor: '#1976d2' }}>发送</button>
        </div>
      </div>
    </div>
  )
}
