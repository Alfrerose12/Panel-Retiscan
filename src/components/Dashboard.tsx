import React, { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts'
import { TrendingUp, Stethoscope, Activity, ShieldCheck } from 'lucide-react'
import api from '../api/axios'
import { StatCard, SystemStatus, PageHeader } from './shared'

const weekData = [
    { name: 'Lun', analisis: 12 }, { name: 'Mar', analisis: 18 },
    { name: 'Mié', analisis: 9 }, { name: 'Jue', analisis: 25 },
    { name: 'Vie', analisis: 20 }, { name: 'Sáb', analisis: 7 },
    { name: 'Dom', analisis: 3 },
]

interface Props {
    userName?: string
    isDark?: boolean
}

export default function Dashboard({ userName = 'Administrador', isDark = false }: Props) {
    const [totalDoctors, setTotalDoctors] = useState<number | null>(null)
    const [pendingDoctors, setPendingDoctors] = useState<number | null>(null)

    useEffect(() => {
        api.get('/admin/doctors')
            .then(r => {
                const list: any[] = r.data.doctors ?? r.data ?? []
                setTotalDoctors(r.data.total ?? list.length ?? 0)
                // Contar médicos con cambio de contraseña pendiente
                const pending = Array.isArray(list)
                    ? list.filter((d: any) => d.must_change_password).length
                    : 0
                setPendingDoctors(pending)
            })
            .catch(() => { setTotalDoctors(0); setPendingDoctors(0) })
    }, [])

    const chartColor = isDark ? 'oklch(0.985 0 0)' : 'oklch(0.145 0 0)'

    return (
        <div className="p-8 space-y-8">

            {/* Header */}
            <PageHeader
                title="PANEL DE"
                highlight="CONTROL"
                subtitle={`Bienvenido, ${userName} · Sistema activo`}
            />

            {/* KPI cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                <StatCard icon={<Stethoscope size={18} />} label="Médicos Registrados" value={totalDoctors !== null ? String(totalDoctors) : '...'} trend="Total" delay={0} />
                <StatCard icon={<Activity size={18} />} label="Cambio Pendiente" value={pendingDoctors !== null ? String(pendingDoctors) : '...'} trend="Pendientes" delay={0.08} />
                <StatCard icon={<ShieldCheck size={18} />} label="Médicos Activos" value={totalDoctors !== null && pendingDoctors !== null ? String(totalDoctors - pendingDoctors) : '...'} trend="Activos" delay={0.16} />
                <StatCard icon={<TrendingUp size={18} />} label="Precisión IA" value="97%" trend="+1%" delay={0.24} />
            </div>

            {/* Chart + System */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
                {/* Area chart */}
                <motion.div
                    initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.32, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    className="glass-card p-7 xl:col-span-2"
                >
                    <div className="flex justify-between items-center mb-7">
                        <div>
                            <h3 className="text-sm font-bold">Análisis de la Semana</h3>
                            <p className="text-[10px] font-mono uppercase tracking-widest mt-0.5" style={{ color: 'var(--muted-foreground)' }}>
                                Actividad diaria
                            </p>
                        </div>
                        <span className="badge-success status-badge">En vivo</span>
                    </div>
                    <ResponsiveContainer width="100%" height={200}>
                        <AreaChart data={weekData} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
                            <defs>
                                <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor={chartColor} stopOpacity={0.15} />
                                    <stop offset="100%" stopColor={chartColor} stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
                            <XAxis dataKey="name" tick={{ fontSize: 10, fill: 'var(--muted-foreground)', fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
                            <YAxis tick={{ fontSize: 10, fill: 'var(--muted-foreground)', fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
                            <Tooltip
                                contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '8px', fontSize: 12, color: 'var(--foreground)' }}
                                cursor={{ stroke: 'var(--border)' }}
                            />
                            <Area type="monotone" dataKey="analisis" stroke={chartColor} strokeWidth={2} fill="url(#areaGrad)" dot={{ fill: chartColor, r: 3 }} activeDot={{ r: 5 }} />
                        </AreaChart>
                    </ResponsiveContainer>
                </motion.div>

                {/* System health */}
                <motion.div
                    initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    className="glass-card p-7"
                >
                    <h3 className="text-sm font-bold mb-6">Estado del Sistema</h3>
                    <div className="space-y-5">
                        <SystemStatus label="API" status="Operativo" progress={98} />
                        <SystemStatus label="Base datos" status="Estable" progress={91} />
                        <SystemStatus label="IA / Modelo" status="Activo" progress={87} />
                        <SystemStatus label="Almacen." status="OK" progress={64} />
                    </div>

                    <div className="divider" />

                    <div className="space-y-2.5">
                        {[
                            { label: 'JWT Auth', ok: true },
                            { label: 'RBAC', ok: true },
                            { label: 'HTTPS', ok: false },
                        ].map(item => (
                            <div key={item.label} className="flex justify-between items-center text-xs">
                                <span className="text-muted-foreground font-medium">{item.label}</span>
                                <AnimatePresence mode="wait">
                                    <motion.span
                                        key={item.ok ? 'ok' : 'off'}
                                        initial={{ scale: 0.7, opacity: 0 }}
                                        animate={{ scale: 1, opacity: 1 }}
                                        className={`status-badge ${item.ok ? 'badge-success' : 'badge-warning'}`}
                                    >
                                        <span className="w-1.5 h-1.5 rounded-full bg-current" />
                                        {item.ok ? 'Activo' : 'Pendiente'}
                                    </motion.span>
                                </AnimatePresence>
                            </div>
                        ))}
                    </div>
                </motion.div>
            </div>
        </div>
    )
}
