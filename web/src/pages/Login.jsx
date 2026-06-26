export default function Login() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md">
        <h1 className="text-2xl font-bold text-center mb-6" style={{ color: '#1976d2' }}>登录</h1>
        <input className="w-full px-4 py-2 border border-gray-300 rounded-lg mb-4 focus:outline-none focus:border-primary" placeholder="用户名" />
        <input type="password" className="w-full px-4 py-2 border border-gray-300 rounded-lg mb-4 focus:outline-none focus:border-primary" placeholder="密码" />
        <button className="w-full py-2 text-white rounded-lg mb-3" style={{ backgroundColor: '#1976d2' }}>登录</button>
        <p className="text-center text-sm text-gray-500">还没有账号？<a href="/register" style={{ color: '#1976d2' }}>立即注册</a></p>
      </div>
    </div>
  )
}
