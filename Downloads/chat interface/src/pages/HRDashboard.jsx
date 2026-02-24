import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { LayoutDashboard, LogOut, Clock, ShieldCheck } from 'lucide-react'

export default function HRDashboard() {
    const { user, logout } = useAuth()
    const navigate = useNavigate()

    const handleLogout = () => {
        logout()
        navigate('/login')
    }

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
            {/* Header */}
            <header className="bg-white border-b border-gray-200 px-8 py-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className="bg-[#007BFF] p-2 rounded-lg text-white">
                        <ShieldCheck size={20} />
                    </div>
                    <h1 className="text-xl font-bold text-gray-900 tracking-tight">HR Control Center</h1>
                </div>

                <div className="flex items-center gap-4">
                    <div className="text-right hidden sm:block">
                        <p className="text-sm font-semibold text-gray-900">{user?.email}</p>
                        <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">HR Administrator</p>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="p-2.5 rounded-xl text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all"
                    >
                        <LogOut size={20} />
                    </button>
                </div>
            </header>

            {/* Main Content */}
            <main className="flex-1 p-8 flex flex-col items-center justify-center max-w-4xl mx-auto w-full">
                <div className="text-center space-y-6">
                    <div className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center mx-auto text-[#007BFF] animate-pulse">
                        <LayoutDashboard size={48} strokeWidth={1.5} />
                    </div>

                    <div className="space-y-2">
                        <h2 className="text-3xl font-bold text-gray-900">Dashboard Under Construction</h2>
                        <p className="text-gray-500 max-w-md mx-auto">
                            We're currently building a powerful interface for HR administrators to manage policies, review claims, and monitor AI assistant performance.
                        </p>
                    </div>

                    <div className="flex items-center justify-center gap-3 bg-white border border-gray-200 px-6 py-3 rounded-2xl shadow-sm text-gray-600">
                        <Clock size={18} className="text-[#007BFF]" />
                        <span className="text-sm font-medium">Estimated Launch: Q2 2026</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8">
                        {['Policy Management', 'Employee Analytics', 'Claim Approvals'].map((feature) => (
                            <div key={feature} className="p-4 bg-white border border-gray-100 rounded-2xl shadow-sm opacity-50 grayscale">
                                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">{feature}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </main>
        </div>
    )
}
