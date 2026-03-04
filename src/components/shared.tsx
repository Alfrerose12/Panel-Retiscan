import React from 'react'
import { motion } from 'framer-motion'
import { ChevronRight } from 'lucide-react'

export function SidebarItem({ icon, label, active, onClick, collapsed }: {
    icon: React.ReactNode; label: string; active: boolean; onClick: () => void; collapsed?: boolean
}) {
    return (
        <motion.div
            whileHover={{ x: collapsed ? 0 : 3 }}
            whileTap={{ scale: 0.97 }}
            onClick={onClick}
            title={collapsed ? label : undefined}
            className={`sidebar-item ${active ? 'active' : ''} ${collapsed ? 'justify-center px-0' : ''}`}
        >
            <span className={`flex-shrink-0 transition-all duration-300 ${collapsed ? '' : 'mr-3'} ${active ? 'text-primary' : 'text-muted-foreground'}`}>
                {icon}
            </span>
            {!collapsed && (
                <span className="text-sm font-semibold truncate">{label}</span>
            )}
        </motion.div>
    )
}

export function StatCard({ icon, label, value, trend, delay = 0 }: {
    icon: React.ReactNode; label: string; value: string; trend: string; color?: string; delay?: number
}) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ y: -4, transition: { duration: 0.2 } }}
            className="glass-card card-hover-border p-7 cursor-default"
        >
            <div className="flex justify-between items-start mb-6">
                <div className="p-3 rounded-xl border bg-[var(--accent)]" style={{ borderColor: 'var(--border)' }}>
                    <span className="text-foreground/70">{icon}</span>
                </div>
                <span className="badge-neutral status-badge">{trend}</span>
            </div>
            <p className="text-[10px] uppercase font-black tracking-[0.2em] mb-1.5" style={{ color: 'var(--muted-foreground)' }}>
                {label}
            </p>
            <p className="stat-value">{value}</p>
        </motion.div>
    )
}

export function SystemStatus({ label, status, progress }: {
    label: string; status: string; progress: number
}) {
    return (
        <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
                <span className="text-muted-foreground font-medium">{label}</span>
                <span className="font-bold text-foreground">{status}</span>
            </div>
            <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--muted)' }}>
                <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 1.2, ease: 'easeOut', delay: 0.3 }}
                    className="h-full rounded-full bg-foreground"
                />
            </div>
        </div>
    )
}

export function PageHeader({ title, highlight, subtitle }: {
    title: string; highlight: string; subtitle: string
}) {
    return (
        <div className="page-header">
            <motion.div
                initial={{ scaleX: 0, originX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="page-header-bar"
            />
            <motion.h2
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: 0.1 }}
            >
                {title} <span style={{ color: 'oklch(0.398 0.07 227.392)' }}>{highlight}</span>
            </motion.h2>
            <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
            >
                {subtitle}
            </motion.p>
        </div>
    )
}

export function RealTimeClock() {
    const [time, setTime] = React.useState(new Date())
    React.useEffect(() => {
        const t = setInterval(() => setTime(new Date()), 1000)
        return () => clearInterval(t)
    }, [])
    return <>{time.toLocaleTimeString('es-MX', { hour12: false })}</>
}

export function ActionButton({ children, onClick, variant = 'primary', disabled = false, className = '' }: {
    children: React.ReactNode
    onClick?: () => void
    variant?: 'primary' | 'secondary' | 'destructive'
    disabled?: boolean
    className?: string
}) {
    return (
        <motion.button
            whileHover={disabled ? {} : { scale: 1.02, y: -1 }}
            whileTap={disabled ? {} : { scale: 0.98 }}
            onClick={onClick}
            disabled={disabled}
            className={`btn-${variant} ${className}`}
        >
            {children}
        </motion.button>
    )
}

export function Spinner({ size = 16 }: { size?: number }) {
    return (
        <motion.svg
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 0.8, ease: 'linear' }}
            width={size} height={size} viewBox="0 0 24 24" fill="none"
        >
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeDasharray="32" strokeDashoffset="12" strokeLinecap="round" />
        </motion.svg>
    )
}
