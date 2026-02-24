import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import {
    Send,
    Bot,
    User,
    Sparkles,
    Calendar,
    FileText,
    MessageSquare,
    ThumbsUp,
    Mic,
    LogOut,
    UserCircle2,
    ChevronDown,
} from 'lucide-react'

/* ──────────────────────────────────────────────
   Mock conversation seed data
────────────────────────────────────────────── */
const SEED_MESSAGES = [
    {
        id: 1,
        role: 'ai',
        text: "Hi Teri! 👋 I'm your AI HR Assistant. How can I help you today? I can assist with leave management, policy queries, or claims.",
        time: '09:41 AM',
    },
    {
        id: 2,
        role: 'user',
        text: "I need to check the current leave policy and see if I have enough balance for a trip next month.",
        time: '09:42 AM',
    },
    {
        id: 3,
        role: 'ai',
        text: "You currently have **12 days** of paid leave remaining. Would you like me to initiate a leave request workflow for you?",
        time: '09:42 AM',
    },
]

/* ──────────────────────────────────────────────
   Quick-action chips
────────────────────────────────────────────── */
const QUICK_ACTIONS = [
    { label: 'Apply for Leave', icon: Calendar },
    { label: 'Submit Claim', icon: FileText },
    { label: 'View HR Policies', icon: MessageSquare },
    { label: 'Provide Feedback', icon: ThumbsUp },
]

/* ──────────────────────────────────────────────
   Render simple **bold** markdown in message text
────────────────────────────────────────────── */
function RichText({ text }) {
    const parts = text.split(/(\*\*[^*]+\*\*)/g)
    return (
        <span>
            {parts.map((part, i) =>
                part.startsWith('**') && part.endsWith('**') ? (
                    <strong key={i}>{part.slice(2, -2)}</strong>
                ) : (
                    <span key={i}>{part}</span>
                )
            )}
        </span>
    )
}

/* ──────────────────────────────────────────────
   AI typing indicator
────────────────────────────────────────────── */
function TypingIndicator() {
    return (
        <div className="flex items-end gap-2 mb-4">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                <Bot size={16} className="text-blue-600" />
            </div>
            <div className="bg-[#F3F4F6] rounded-2xl rounded-bl-sm px-4 py-3">
                <div className="flex gap-1 items-center h-4">
                    {[0, 1, 2].map((i) => (
                        <span
                            key={i}
                            className="w-2 h-2 rounded-full bg-gray-400 animate-bounce"
                            style={{ animationDelay: `${i * 0.15}s` }}
                        />
                    ))}
                </div>
            </div>
        </div>
    )
}

/* ──────────────────────────────────────────────
   Single message bubble
────────────────────────────────────────────── */
function MessageBubble({ msg }) {
    const isAI = msg.role === 'ai'

    if (isAI) {
        return (
            <div className="flex items-end gap-2 mb-5">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center shadow-sm">
                    <Bot size={16} className="text-blue-600" />
                </div>
                <div className="max-w-[75%]">
                    <div className="bg-[#F3F4F6] text-[#1F2937] px-4 py-3 rounded-2xl rounded-bl-sm text-sm leading-relaxed shadow-sm">
                        <RichText text={msg.text} />
                    </div>
                    <p className="text-[10px] text-[#6B7280] mt-1 ml-1">{msg.time}</p>
                </div>
            </div>
        )
    }

    return (
        <div className="flex items-end justify-end gap-2 mb-5">
            <div className="max-w-[75%]">
                <div className="bg-[#007BFF] text-white px-4 py-3 rounded-2xl rounded-br-sm text-sm leading-relaxed shadow-md shadow-blue-200">
                    <RichText text={msg.text} />
                </div>
                <p className="text-[10px] text-[#6B7280] mt-1 text-right mr-1">
                    {msg.time}
                </p>
            </div>
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center shadow-sm">
                <User size={16} className="text-white" />
            </div>
        </div>
    )
}

/* ──────────────────────────────────────────────
   Main standalone chat component
────────────────────────────────────────────── */
export default function StandaloneChat() {
    const { user, logout } = useAuth()
    const navigate = useNavigate()
    const [messages, setMessages] = useState(SEED_MESSAGES)
    const [input, setInput] = useState('')
    const [isTyping, setIsTyping] = useState(false)
    const [isListening, setIsListening] = useState(false)
    const [profileOpen, setProfileOpen] = useState(false)
    const scrollRef = useRef(null)
    const inputRef = useRef(null)
    const recognitionRef = useRef(null)
    const profileRef = useRef(null)

    /* User info from context */
    const USER_NAME = user?.email?.split('@')[0] || 'User'
    const USER_EMAIL = user?.email || 'user@company.com'

    const maskEmail = (email) => {
        const [local, domain] = email.split('@')
        if (!domain) return email
        const visible = local.slice(0, 2)
        const masked = '*'.repeat(Math.max(local.length - 2, 3))
        return `${visible}${masked}@${domain}`
    }

    /* Close dropdown when clicking outside */
    useEffect(() => {
        const handler = (e) => {
            if (profileRef.current && !profileRef.current.contains(e.target))
                setProfileOpen(false)
        }
        document.addEventListener('mousedown', handler)
        return () => document.removeEventListener('mousedown', handler)
    }, [])

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight
        }
    }, [messages, isTyping])

    const getTimestamp = () =>
        new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })

    const sendMessage = (text) => {
        const trimmed = text.trim()
        if (!trimmed) return
        setMessages((prev) => [
            ...prev,
            { id: Date.now(), role: 'user', text: trimmed, time: getTimestamp() },
        ])
        setInput('')
        setIsTyping(true)
        setTimeout(() => {
            setIsTyping(false)
            setMessages((prev) => [
                ...prev,
                { id: Date.now() + 1, role: 'ai', text: getAutoReply(trimmed), time: getTimestamp() },
            ])
        }, 1400)
    }

    const getAutoReply = (msg) => {
        const lower = msg.toLowerCase()
        if (lower.includes('leave') || lower.includes('apply'))
            return "I can help you apply for leave. Please tell me your preferred dates and the type of leave (Casual / Sick / Earned). 📅"
        if (lower.includes('claim') || lower.includes('submit'))
            return "Sure! Please upload your receipts and let me know the claim category (Medical / Travel / Other). I'll initiate the request for you. 📎"
        if (lower.includes('polic') || lower.includes('policies'))
            return "Our HR Policy handbook covers leave, code of conduct, travel, and benefits. Which section would you like me to summarise? 📄"
        if (lower.includes('feedback'))
            return "Thank you for sharing! Your feedback is important to us. Would you like to submit it anonymously or with your employee ID? 🙏"
        return "Got it! I'm on it. Is there anything else related to HR policies, leave, or claims I can assist you with? 😊"
    }

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            sendMessage(input)
        }
    }

    const toggleVoice = () => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
        if (!SpeechRecognition) {
            alert('Voice input is not supported in this browser. Try Chrome.')
            return
        }
        if (isListening) {
            recognitionRef.current?.stop()
            setIsListening(false)
            return
        }
        const recognition = new SpeechRecognition()
        recognitionRef.current = recognition
        recognition.lang = 'en-US'
        recognition.interimResults = false
        recognition.onstart = () => setIsListening(true)
        recognition.onresult = (e) => {
            const transcript = e.results[0][0].transcript
            setInput((prev) => (prev ? prev + ' ' + transcript : transcript))
        }
        recognition.onerror = () => setIsListening(false)
        recognition.onend = () => setIsListening(false)
        recognition.start()
    }

    return (
        <div className="w-screen h-screen flex items-center justify-center bg-gray-100">
            <div
                className="w-full max-w-4xl h-full flex flex-col"
                style={{ background: '#ffffff', overflow: 'hidden' }}
            >
                {/* ─── HEADER ─── */}
                <div
                    className="flex items-center justify-between px-6 py-4 border-b border-gray-100"
                    style={{ background: 'linear-gradient(135deg, #007BFF 0%, #3b9bff 100%)' }}
                >
                    {/* Left: bot identity */}
                    <div className="flex items-center gap-3">
                        <div className="relative">
                            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-sm">
                                <Bot size={20} className="text-white" />
                            </div>
                            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-400 border-2 border-white rounded-full" />
                        </div>
                        <div>
                            <h1 className="text-white font-semibold text-base leading-tight">AI HR Assistant</h1>
                            <div className="flex items-center gap-1">
                                <Sparkles size={11} className="text-blue-200" />
                                <p className="text-blue-100 text-xs">Powered by GenAI · NLP/LLM Engine</p>
                            </div>
                        </div>
                    </div>

                    {/* Right: user profile */}
                    <div className="relative" ref={profileRef}>
                        <button
                            onClick={() => setProfileOpen((o) => !o)}
                            className="flex items-center gap-2 bg-white/15 hover:bg-white/25
                                rounded-full pl-1 pr-3 py-1 transition-all duration-200"
                        >
                            {/* Avatar circle */}
                            <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center shadow-sm">
                                <UserCircle2 size={20} className="text-[#007BFF]" />
                            </div>
                            <span className="text-white text-xs font-medium hidden sm:block capitalize">{USER_NAME}</span>
                            <ChevronDown
                                size={13}
                                className={`text-white/80 transition-transform duration-200 ${profileOpen ? 'rotate-180' : ''}`}
                            />
                        </button>

                        {/* Dropdown */}
                        {profileOpen && (
                            <div
                                className="absolute right-0 top-12 w-60 bg-white rounded-xl shadow-[0_8px_30px_rgba(0,0,0,0.12)]
                                    border border-gray-100 overflow-hidden z-50"
                            >
                                {/* User info */}
                                <div className="px-4 py-4 border-b border-gray-100">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                                            <UserCircle2 size={22} className="text-[#007BFF]" />
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-xs font-semibold text-[#1F2937] truncate capitalize">{USER_NAME}</p>
                                            <p className="text-[11px] text-[#6B7280] truncate mt-0.5 font-mono">
                                                {maskEmail(USER_EMAIL)}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* Logout */}
                                <button
                                    onClick={() => {
                                        setProfileOpen(false)
                                        logout()
                                        navigate('/login')
                                    }}
                                    className="w-full flex items-center gap-3 px-4 py-3
                                        text-sm text-red-500 hover:bg-red-50
                                        transition-colors duration-150"
                                >
                                    <LogOut size={15} />
                                    <span className="font-medium">Log out</span>
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {/* ─── MESSAGES AREA ─── */}
                <div
                    ref={scrollRef}
                    className="flex-1 overflow-y-auto px-6 py-5 chat-scroll"
                    style={{ background: '#FAFBFF' }}
                >
                    {messages.map((msg) => (
                        <MessageBubble key={msg.id} msg={msg} />
                    ))}
                    {isTyping && <TypingIndicator />}
                </div>

                {/* ─── QUICK-ACTION CHIPS ─── */}
                <div className="px-6 py-3 border-t border-gray-100 bg-white/80">
                    <p className="text-[10px] font-medium text-[#6B7280] uppercase tracking-wide mb-2">
                        Quick Actions
                    </p>
                    <div className="flex flex-wrap gap-2">
                        {QUICK_ACTIONS.map(({ label, icon: Icon }) => (
                            <button
                                key={label}
                                onClick={() => sendMessage(label)}
                                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium
                                    text-[#1F2937] bg-white rounded-full border border-[#E5E7EB]
                                    hover:border-blue-300 hover:shadow-md hover:text-blue-600
                                    transition-all duration-200 cursor-pointer"
                            >
                                <Icon size={12} className="flex-shrink-0" />
                                {label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* ─── INPUT FOOTER ─── */}
                <div className="px-4 pb-5 pt-3 bg-white/80">
                    <div className="flex items-center gap-3">

                        {/* ── Voice button ── */}
                        <div className="relative flex-shrink-0 w-11 h-11">
                            {/* Slow soft halo rings — visible only while listening */}
                            {isListening && (
                                <>
                                    <span className="voice-ring" />
                                    <span className="voice-ring" />
                                </>
                            )}
                            <button
                                onClick={toggleVoice}
                                title={isListening ? 'Stop listening' : 'Voice input'}
                                className={[
                                    'relative z-10 w-11 h-11 rounded-full flex items-center justify-center',
                                    'outline-none border-0 transition-all duration-500',
                                    isListening
                                        ? 'bg-[#007BFF] shadow-[0_4px_18px_rgba(0,123,255,0.3)] voice-btn-active'
                                        : 'bg-gray-100 hover:bg-gray-200 shadow-sm',
                                ].join(' ')}
                            >
                                {isListening ? (
                                    /* Smooth equaliser bars */
                                    <div className="flex items-end gap-[3px]" style={{ height: '18px' }}>
                                        <span className="smooth-bar" />
                                        <span className="smooth-bar" />
                                        <span className="smooth-bar" />
                                        <span className="smooth-bar" />
                                        <span className="smooth-bar" />
                                    </div>
                                ) : (
                                    <Mic size={17} className="text-[#6B7280]" />
                                )}
                            </button>
                        </div>

                        {/* Pill input */}
                        <input
                            ref={inputRef}
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder="Type your message…"
                            className="flex-1 rounded-full border border-[#E5E7EB] px-6 py-3 text-sm
                                text-[#1F2937] placeholder-[#9CA3AF] outline-none
                                focus:border-blue-400 focus:ring-2 focus:ring-blue-100
                                transition-all duration-200 bg-white"
                        />

                        {/* Send button */}
                        <button
                            onClick={() => sendMessage(input)}
                            disabled={!input.trim()}
                            className="flex-shrink-0 w-11 h-11 rounded-full flex items-center justify-center
                                shadow-md transition-all duration-200 cursor-pointer
                                disabled:opacity-40 disabled:cursor-not-allowed"
                            style={{ background: '#007BFF' }}
                            aria-label="Send message"
                        >
                            <Send size={18} className="text-white translate-x-0.5" />
                        </button>
                    </div>

                    <p className="text-[10px] text-center text-[#9CA3AF] mt-2">
                        AI responses are for guidance only. For urgent matters, contact HR directly.
                    </p>
                </div>
            </div>
        </div>
    )
}
