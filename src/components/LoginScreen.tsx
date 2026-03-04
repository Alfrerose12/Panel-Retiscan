import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { UserCircle, ShieldCheck, Eye, EyeOff, Sun, Moon } from 'lucide-react'
import { Logo, LogoText } from './Logo'
import { Spinner } from './shared'

interface Props {
    onLogin: (email: string, password: string) => Promise<void>
    loading: boolean
    error: string
    isDark: boolean
    onToggleTheme: () => void
}

export default function LoginScreen({ onLogin, loading, error, isDark, onToggleTheme }: Props) {
    const [email, setEmail] = useState(localStorage.getItem('retiscan_remembered_email') || '')
    const [password, setPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [rememberMe, setRememberMe] = useState(!!localStorage.getItem('retiscan_remembered_email'))

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (rememberMe) localStorage.setItem('retiscan_remembered_email', email)
        else localStorage.removeItem('retiscan_remembered_email')
        onLogin(email, password)
    }

    return (
        <div className="min-h-screen bg-background flex items-center justify-center p-6 relative overflow-hidden">

            {/* Animated background shapes */}
            <motion.div
                animate={{ scale: [1, 1.08, 1], opacity: [0.4, 0.7, 0.4] }}
                transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] rounded-full pointer-events-none"
                style={{ background: 'linear-gradient(135deg, oklch(0.6 0.118 184.704 / 0.1), oklch(0.398 0.07 227.392 / 0.08))' }}
            />
            <motion.div
                animate={{ scale: [1, 1.05, 1], opacity: [0.3, 0.6, 0.3] }}
                transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
                className="absolute bottom-[-10%] left-[-5%] w-[400px] h-[400px] rounded-full pointer-events-none"
                style={{ background: 'linear-gradient(135deg, oklch(0.646 0.222 41.116 / 0.08), oklch(0.828 0.189 84.429 / 0.06))' }}
            />

            {/* Theme toggle */}
            <motion.button
                initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
                whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                onClick={onToggleTheme}
                className="absolute top-6 right-6 p-2.5 rounded-xl border transition-colors hover:bg-accent"
                style={{ borderColor: 'var(--border)' }}
            >
                <AnimatePresence mode="wait">
                    <motion.div key={isDark ? 'sun' : 'moon'}
                        initial={{ rotate: -90, opacity: 0 }}
                        animate={{ rotate: 0, opacity: 1 }}
                        exit={{ rotate: 90, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                    >
                        {isDark
                            ? <Sun size={16} className="text-yellow-500" />
                            : <Moon size={16} className="text-slate-600" />
                        }
                    </motion.div>
                </AnimatePresence>
            </motion.button>

            <motion.div
                initial={{ opacity: 0, y: 30, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="glass-card w-full max-w-md p-10 relative z-10"
                style={{ boxShadow: '0 12px 60px rgba(0,0,0,0.1)' }}
            >
                {/* Header */}
                <div className="flex flex-col items-center mb-10 text-center">
                    <motion.div
                        initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: 'spring', stiffness: 300, damping: 20, delay: 0.15 }}
                        className="w-18 h-18 mb-6"
                    >
                        <Logo size={72} isDark={isDark} />
                    </motion.div>
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
                        <LogoText className="text-3xl" />
                    </motion.div>
                    <motion.p
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 }}
                        className="text-[10px] font-black uppercase tracking-[0.3em] mt-2"
                        style={{ color: 'oklch(0.398 0.07 227.392)' }}
                    >
                        Terminal de Administración
                    </motion.p>
                </div>

                {/* Error */}
                <AnimatePresence>
                    {error && (
                        <motion.div
                            initial={{ opacity: 0, y: -8, height: 0 }}
                            animate={{ opacity: 1, y: 0, height: 'auto' }}
                            exit={{ opacity: 0, y: -8, height: 0 }}
                            className="mb-6 p-3.5 rounded-xl border badge-danger overflow-hidden"
                        >
                            <p className="text-xs font-bold text-center">{error}</p>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-5">
                    {/* Email */}
                    <div className="space-y-1.5">
                        <label className="text-[10px] text-muted-foreground uppercase font-black tracking-widest ml-1">
                            Correo Electrónico
                        </label>
                        <div className="relative">
                            <UserCircle size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
                            <input
                                type="email"
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                required
                                className="input-field pl-10"
                                placeholder="admin@retiscan.com"
                            />
                        </div>
                    </div>

                    {/* Password */}
                    <div className="space-y-1.5">
                        <label className="text-[10px] text-muted-foreground uppercase font-black tracking-widest ml-1">
                            Contraseña
                        </label>
                        <div className="relative">
                            <ShieldCheck size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
                            <input
                                type={showPassword ? 'text' : 'password'}
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                required
                                className="input-field pl-10 pr-12"
                                placeholder="••••••••"
                            />
                            <button type="button" onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors p-1">
                                {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                            </button>
                        </div>
                    </div>

                    {/* Remember me */}
                    <div className="flex items-center gap-3 px-1">
                        <button type="button" onClick={() => setRememberMe(!rememberMe)}
                            className="w-5 h-5 rounded-md border-2 flex items-center justify-center flex-shrink-0 transition-all"
                            style={{ borderColor: rememberMe ? 'var(--foreground)' : 'var(--border)', background: rememberMe ? 'var(--foreground)' : 'transparent' }}
                        >
                            {rememberMe && <motion.svg initial={{ scale: 0 }} animate={{ scale: 1 }} width="10" height="10" viewBox="0 0 10 10">
                                <polyline points="1.5,5 4,7.5 8.5,2" fill="none" stroke="var(--background)" strokeWidth="2" strokeLinecap="round" />
                            </motion.svg>}
                        </button>
                        <span className="text-xs text-muted-foreground font-medium">Recordar sesión</span>
                    </div>

                    {/* Submit */}
                    <motion.button
                        whileHover={loading ? {} : { scale: 1.02, y: -2 }}
                        whileTap={loading ? {} : { scale: 0.98 }}
                        disabled={loading}
                        type="submit"
                        className="btn-primary w-full py-3.5 justify-center text-xs mt-2"
                    >
                        {loading ? (
                            <><Spinner size={16} /><span>Autenticando...</span></>
                        ) : (
                            <span className="font-black uppercase tracking-widest">Acceder al Sistema</span>
                        )}
                    </motion.button>
                </form>

                {/* Footer */}
                <div className="mt-8 pt-5 border-t text-center" style={{ borderColor: 'var(--border)' }}>
                    <p className="text-[9px] text-muted-foreground uppercase font-bold tracking-widest">
                        Acceso restringido — Solo Administradores
                    </p>
                </div>
            </motion.div>
        </div>
    )
}
