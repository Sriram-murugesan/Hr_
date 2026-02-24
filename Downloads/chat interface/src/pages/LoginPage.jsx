import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
    User,
    ShieldCheck,
    Mail,
    Lock,
    ArrowRight,
    KeyRound,
    CheckCircle2,
    AlertCircle
} from 'lucide-react'

export default function LoginPage() {
    const [step, setStep] = useState(1) // 1: Login, 2: OTP
    const [role, setRole] = useState('employee') // employee, hr
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [otp, setOtp] = useState(['', '', '', '', '', ''])
    const [error, setError] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)

    const { login } = useAuth()
    const navigate = useNavigate()

    const handleLoginSubmit = (e) => {
        e.preventDefault()
        if (!email || !password) {
            setError('Please fill in all fields')
            return
        }
        setError('')
        setIsSubmitting(true)

        // Simulate API call
        setTimeout(() => {
            setIsSubmitting(false)
            setStep(2)
        }, 1000)
    }

    const handleOtpChange = (index, value) => {
        if (isNaN(value)) return
        const newOtp = [...otp]
        newOtp[index] = value.slice(-1)
        setOtp(newOtp)

        // Auto-focus next input
        if (value && index < 5) {
            const nextInput = document.getElementById(`otp-${index + 1}`)
            nextInput?.focus()
        }
    }

    const handleOtpSubmit = (e) => {
        e.preventDefault()
        const otpValue = otp.join('')
        if (otpValue.length < 6) {
            setError('Please enter the full 6-digit OTP')
            return
        }

        setIsSubmitting(true)
        setError('')

        // Simulate verification
        setTimeout(() => {
            setIsSubmitting(false)
            const userData = { email, role, id: 'EMP' + Math.floor(Math.random() * 9000 + 1000) }
            login(userData)
            if (role === 'employee') {
                navigate('/chat')
            } else {
                navigate('/hr-dashboard')
            }
        }, 1500)
    }

    return (
        <div className="min-h-screen w-full flex items-center justify-center bg-gray-50 p-4 font-sans">
            <div className="w-full max-w-md bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100">

                {/* Header Section */}
                <div className="bg-gradient-to-br from-[#007BFF] to-[#3b9bff] p-8 text-white text-center">
                    <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4 backdrop-blur-md">
                        <ShieldCheck size={32} strokeWidth={1.5} />
                    </div>
                    <h1 className="text-2xl font-bold tracking-tight">Welcome Back</h1>
                    <p className="text-blue-100 text-sm mt-2 opacity-90">
                        {step === 1 ? 'Select your role to continue' : 'Security verification required'}
                    </p>
                </div>

                <div className="p-8">
                    {error && (
                        <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-xl flex items-center gap-3 text-red-600 text-sm">
                            <AlertCircle size={18} />
                            <span>{error}</span>
                        </div>
                    )}

                    {step === 1 ? (
                        <form onSubmit={handleLoginSubmit} className="space-y-6">
                            {/* Role Selection */}
                            <div className="grid grid-cols-2 gap-4 mb-6">
                                <button
                                    type="button"
                                    onClick={() => setRole('employee')}
                                    className={`flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all duration-200 ${role === 'employee'
                                            ? 'border-[#007BFF] bg-blue-50 text-[#007BFF]'
                                            : 'border-gray-100 bg-white text-gray-500 hover:border-gray-200'
                                        }`}
                                >
                                    <User size={24} className="mb-2" />
                                    <span className="text-xs font-semibold uppercase tracking-wider">Employee</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setRole('hr')}
                                    className={`flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all duration-200 ${role === 'hr'
                                            ? 'border-[#007BFF] bg-blue-50 text-[#007BFF]'
                                            : 'border-gray-100 bg-white text-gray-500 hover:border-gray-200'
                                        }`}
                                >
                                    <ShieldCheck size={24} className="mb-2" />
                                    <span className="text-xs font-semibold uppercase tracking-wider">HR Admin</span>
                                </button>
                            </div>

                            {/* Inputs */}
                            <div className="space-y-4">
                                <div className="relative group">
                                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#007BFF] transition-colors">
                                        <Mail size={18} />
                                    </div>
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="Email Address"
                                        className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 pl-12 pr-4 text-sm focus:bg-white focus:border-[#007BFF] focus:ring-4 focus:ring-blue-50 transition-all outline-none"
                                    />
                                </div>

                                <div className="relative group">
                                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#007BFF] transition-colors">
                                        <Lock size={18} />
                                    </div>
                                    <input
                                        type="password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="Password"
                                        className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 pl-12 pr-4 text-sm focus:bg-white focus:border-[#007BFF] focus:ring-4 focus:ring-blue-50 transition-all outline-none"
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="w-full bg-[#007BFF] hover:bg-[#0069d9] text-white font-semibold py-3.5 rounded-xl shadow-lg shadow-blue-200 transition-all flex items-center justify-center gap-2 group disabled:opacity-70"
                            >
                                {isSubmitting ? (
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                ) : (
                                    <>
                                        Continue
                                        <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                                    </>
                                )}
                            </button>
                        </form>
                    ) : (
                        <form onSubmit={handleOtpSubmit} className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <div className="text-center">
                                <div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4 text-[#007BFF]">
                                    <KeyRound size={24} />
                                </div>
                                <h2 className="text-lg font-bold text-gray-900">Enter OTP Code</h2>
                                <p className="text-gray-500 text-sm mt-1">
                                    We've sent a 6-digit code to <br />
                                    <span className="font-semibold text-gray-700">{email}</span>
                                </p>
                            </div>

                            <div className="flex gap-2 justify-center">
                                {otp.map((digit, idx) => (
                                    <input
                                        key={idx}
                                        id={`otp-${idx}`}
                                        type="text"
                                        maxLength={1}
                                        value={digit}
                                        onChange={(e) => handleOtpChange(idx, e.target.value)}
                                        className="w-12 h-14 bg-gray-50 border border-gray-200 rounded-xl text-center text-xl font-bold text-[#007BFF] focus:bg-white focus:border-[#007BFF] focus:ring-4 focus:ring-blue-50 transition-all outline-none"
                                    />
                                ))}
                            </div>

                            <div className="space-y-4">
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="w-full bg-[#007BFF] hover:bg-[#0069d9] text-white font-semibold py-3.5 rounded-xl shadow-lg shadow-blue-200 transition-all flex items-center justify-center gap-2 disabled:opacity-70"
                                >
                                    {isSubmitting ? (
                                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    ) : (
                                        <>
                                            Verify & Login
                                            <CheckCircle2 size={18} />
                                        </>
                                    )}
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setStep(1)}
                                    className="w-full text-gray-500 text-sm font-medium hover:text-gray-700 transition-colors"
                                >
                                    Back to login
                                </button>
                            </div>
                        </form>
                    )}

                    <div className="mt-8 text-center">
                        <p className="text-xs text-gray-400">
                            Secured by Enterprise HRMS Gateway
                        </p>
                    </div>
                </div>
            </div>
        </div>
    )
}
