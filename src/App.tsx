import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
    LayoutDashboard, Settings, LogOut,
    Bell, Menu, X, Stethoscope, BarChart2, Sun, Moon
} from 'lucide-react'
import api from './api/axios'
import LoginScreen from './components/LoginScreen'
import Dashboard from './components/Dashboard'
import DoctorsBoard from './components/DoctorsBoard'
import ReportsBoard from './components/ReportsBoard'
import SystemBoard from './components/SystemBoard'
import { SidebarItem, RealTimeClock } from './components/shared'
import { Logo, LogoText } from './components/Logo'

type Board = 'dashboard' | 'doctors' | 'reports' | 'system'

const navItems: { id: Board; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Escritorio', icon: <LayoutDashboard size={18} /> },
    { id: 'doctors', label: 'Médicos', icon: <Stethoscope size={18} /> },
    { id: 'reports', label: 'Estadísticas', icon: <BarChart2 size={18} /> },
    { id: 'system', label: 'Sistema', icon: <Settings size={18} /> },
]

// Framer variants
const sidebarVariants = {
    open: { width: 260, transition: { type: 'spring', stiffness: 260, damping: 30 } },
    closed: { width: 72, transition: { type: 'spring', stiffness: 260, damping: 30 } },
}
const boardVariants = {
    initial: { opacity: 0, y: 18, scale: 0.99 },
    animate: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] } },
    exit: { opacity: 0, y: -10, scale: 0.99, transition: { duration: 0.2 } },
}
const labelVariants = {
    open: { opacity: 1, x: 0, transition: { delay: 0.05, duration: 0.2 } },
    closed: { opacity: 0, x: -10, transition: { duration: 0.1 } },
}

export default function App() {
    const [isLoggedIn, setIsLoggedIn] = useState(false)
    const [activeBoard, setActiveBoard] = useState<Board>('dashboard')
    const [userName, setUserName] = useState('')
    const [sidebarOpen, setSidebarOpen] = useState(true)
    const [loginLoading, setLoginLoading] = useState(false)
    const [loginError, setLoginError] = useState('')
    const [notifications] = useState(0)
    const [isDark, setIsDark] = useState(() => {
        const stored = localStorage.getItem('retiscan_theme')
        if (stored) return stored === 'dark'
        return window.matchMedia('(prefers-color-scheme: dark)').matches
    })

    // Apply theme class
    useEffect(() => {
        document.documentElement.classList.toggle('dark', isDark)
        localStorage.setItem('retiscan_theme', isDark ? 'dark' : 'light')
    }, [isDark])

    // Restore session
    useEffect(() => {
        const token = localStorage.getItem('retiscan_token')
        const storedName = localStorage.getItem('retiscan_user_name')
        const storedRole = localStorage.getItem('retiscan_user_role')
        if (token && storedRole === 'ADMINISTRADOR') {
            setIsLoggedIn(true)
            setUserName(storedName || 'Administrador')
        }
    }, [])

    const handleLogin = async (email: string, password: string) => {
        setLoginLoading(true)
        setLoginError('')
        try {
            const res = await api.post('/users/login', { email, password })
            const { token, user } = res.data
            if (!user || user.role !== 'ADMINISTRADOR') {
                setLoginError('Acceso denegado. Esta terminal es exclusiva para Administradores.')
                return
            }
            localStorage.setItem('retiscan_token', token)
            localStorage.setItem('retiscan_user_name', user.name || email)
            localStorage.setItem('retiscan_user_email', user.email || email)
            localStorage.setItem('retiscan_user_role', user.role)
            setUserName(user.name || email)
            setIsLoggedIn(true)
        } catch (err: any) {
            setLoginError(err.response?.data?.message || err.response?.data?.error || 'Credenciales incorrectas')
        } finally {
            setLoginLoading(false)
        }
    }

    const handleLogout = () => {
        localStorage.removeItem('retiscan_token')
        localStorage.removeItem('retiscan_user_name')
        localStorage.removeItem('retiscan_user_email')
        localStorage.removeItem('retiscan_user_role')
        setIsLoggedIn(false)
        setUserName('')
        setActiveBoard('dashboard')
    }

    if (!isLoggedIn) {
        return <LoginScreen onLogin={handleLogin} loading={loginLoading} error={loginError} isDark={isDark} onToggleTheme={() => setIsDark(d => !d)} />
    }

    const initials = userName.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase() || 'A'

    return (
        <div className="min-h-screen flex bg-background text-foreground font-sans overflow-hidden">

            {/* ── Sidebar ── */}
            <motion.aside
                variants={sidebarVariants}
                animate={sidebarOpen ? 'open' : 'closed'}
                className="relative flex-shrink-0 flex flex-col z-50 border-r"
                style={{ background: 'var(--sidebar)', borderColor: 'var(--sidebar-border)' }}
            >
                {/* Logo */}
                <div className={`flex items-center h-16 px-5 border-b ${sidebarOpen ? '' : 'justify-center'}`}
                    style={{ borderColor: 'var(--sidebar-border)' }}>
                    <div className="flex items-center gap-3 overflow-hidden">
                        <motion.div whileHover={{ rotate: 15 }} transition={{ type: 'spring', stiffness: 400 }}>
                            <Logo size={30} isDark={isDark} />
                        </motion.div>
                        <AnimatePresence>
                            {sidebarOpen && (
                                <motion.div
                                    variants={labelVariants}
                                    initial="closed" animate="open" exit="closed"
                                >
                                    <LogoText compact />
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>

                {/* Nav */}
                <nav className="flex-1 py-4 px-3 space-y-0.5 overflow-y-auto">
                    {navItems.map((item, i) => (
                        <motion.div
                            key={item.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.06 + 0.1 }}
                        >
                            <SidebarItem
                                icon={item.icon}
                                label={item.label}
                                active={activeBoard === item.id}
                                collapsed={!sidebarOpen}
                                onClick={() => setActiveBoard(item.id)}
                            />
                        </motion.div>
                    ))}
                </nav>

                {/* User */}
                <div className="p-3 border-t" style={{ borderColor: 'var(--sidebar-border)' }}>
                    {sidebarOpen ? (
                        <motion.div
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                            className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-[var(--sidebar-accent)] transition-colors cursor-default group"
                        >
                            <div className="w-8 h-8 rounded-full bg-primary/10 border border-[var(--border)] flex items-center justify-center font-black text-xs text-primary/80 flex-shrink-0">
                                {initials}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-bold truncate">{userName}</p>
                                <p className="text-[9px] font-mono uppercase tracking-widest" style={{ color: 'var(--muted-foreground)' }}>Administrador</p>
                            </div>
                            <motion.button
                                whileHover={{ scale: 1.1 }}
                                onClick={handleLogout}
                                className="p-1.5 rounded-lg transition-all opacity-0 group-hover:opacity-100 hover:bg-red-100 dark:hover:bg-red-900/20 text-muted-foreground hover:text-red-500"
                                title="Cerrar sesión"
                            >
                                <LogOut size={15} />
                            </motion.button>
                        </motion.div>
                    ) : (
                        <motion.button
                            whileHover={{ scale: 1.1 }}
                            onClick={handleLogout}
                            className="w-full flex justify-center p-2.5 rounded-lg hover:bg-[var(--sidebar-accent)] text-muted-foreground hover:text-red-500 transition-colors"
                            title="Cerrar sesión"
                        >
                            <LogOut size={18} />
                        </motion.button>
                    )}
                </div>
            </motion.aside>

            {/* ── Main ── */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

                {/* Topbar */}
                <header className="h-16 flex items-center px-6 gap-4 border-b flex-shrink-0 sticky top-0 z-40"
                    style={{ background: 'var(--background)', borderColor: 'var(--border)' }}>

                    <motion.button
                        whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                        onClick={() => setSidebarOpen(!sidebarOpen)}
                        className="p-2 rounded-lg border transition-colors hover:bg-accent text-muted-foreground hover:text-foreground"
                        style={{ borderColor: 'var(--border)' }}
                    >
                        <AnimatePresence mode="wait">
                            <motion.div key={sidebarOpen ? 'x' : 'menu'}
                                initial={{ rotate: -90, opacity: 0 }}
                                animate={{ rotate: 0, opacity: 1 }}
                                exit={{ rotate: 90, opacity: 0 }}
                                transition={{ duration: 0.15 }}
                            >
                                {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
                            </motion.div>
                        </AnimatePresence>
                    </motion.button>

                    <div className="flex-1">
                        <motion.h2
                            key={activeBoard}
                            initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}
                            className="text-sm font-bold"
                        >
                            {navItems.find(n => n.id === activeBoard)?.label}
                        </motion.h2>
                        <p className="text-[10px] font-mono" style={{ color: 'var(--muted-foreground)' }}>
                            <RealTimeClock /> · RetiScan Admin v2.0
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        {/* Theme toggle */}
                        <motion.button
                            whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.9 }}
                            onClick={() => setIsDark(d => !d)}
                            className="p-2 rounded-lg border transition-colors hover:bg-accent"
                            style={{ borderColor: 'var(--border)' }}
                            title={isDark ? 'Modo claro' : 'Modo oscuro'}
                        >
                            <AnimatePresence mode="wait">
                                <motion.div key={isDark ? 'sun' : 'moon'}
                                    initial={{ rotate: -90, opacity: 0, scale: 0.5 }}
                                    animate={{ rotate: 0, opacity: 1, scale: 1 }}
                                    exit={{ rotate: 90, opacity: 0, scale: 0.5 }}
                                    transition={{ duration: 0.2 }}
                                >
                                    {isDark ? <Sun size={16} className="text-yellow-500" /> : <Moon size={16} className="text-slate-600" />}
                                </motion.div>
                            </AnimatePresence>
                        </motion.button>

                        {/* Notifications */}
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            className="relative p-2 rounded-lg border transition-colors hover:bg-accent text-muted-foreground"
                            style={{ borderColor: 'var(--border)' }}
                        >
                            <Bell size={16} />
                            {notifications > 0 && (
                                <motion.span
                                    initial={{ scale: 0 }} animate={{ scale: 1 }}
                                    className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-destructive text-white text-[8px] font-black rounded-full flex items-center justify-center"
                                >
                                    {notifications}
                                </motion.span>
                            )}
                        </motion.button>

                        {/* Avatar */}
                        <div className="flex items-center gap-2.5 pl-3 border-l" style={{ borderColor: 'var(--border)' }}>
                            <div className="w-8 h-8 rounded-full bg-primary/10 border border-[var(--border)] flex items-center justify-center font-black text-xs text-primary/80">
                                {initials}
                            </div>
                            <div className="hidden md:block">
                                <p className="text-sm font-bold leading-none">{userName}</p>
                                <p className="text-[9px] font-mono uppercase tracking-widest mt-0.5 text-muted-foreground">Administrador</p>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Board content */}
                <main className="flex-1 overflow-y-auto">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={activeBoard}
                            variants={boardVariants}
                            initial="initial"
                            animate="animate"
                            exit="exit"
                            className="min-h-full"
                        >
                            {activeBoard === 'dashboard' && <Dashboard userName={userName} isDark={isDark} />}
                            {activeBoard === 'doctors' && <DoctorsBoard />}
                            {activeBoard === 'reports' && <ReportsBoard isDark={isDark} />}
                            {activeBoard === 'system' && <SystemBoard isDark={isDark} />}
                        </motion.div>
                    </AnimatePresence>
                </main>
            </div>
        </div>
    )
}
