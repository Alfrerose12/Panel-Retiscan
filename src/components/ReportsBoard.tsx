import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    RadarChart, PolarGrid, PolarAngleAxis, Radar, Cell
} from 'recharts'
import { PageHeader, StatCard, Spinner } from './shared'
import { TrendingUp, Activity, Users, Stethoscope } from 'lucide-react'
import api from '../api/axios'

const monthlyData = [
    { mes: 'Oct', analisis: 42 }, { mes: 'Nov', analisis: 67 },
    { mes: 'Dic', analisis: 53 }, { mes: 'Ene', analisis: 89 },
    { mes: 'Feb', analisis: 74 }, { mes: 'Mar', analisis: 95 },
]
const radarData = [
    { tipo: 'Normal', val: 68 }, { tipo: 'Leve', val: 18 },
    { tipo: 'Moderado', val: 10 }, { tipo: 'Severo', val: 4 },
]

const chartColors = [
    'oklch(0.646 0.222 41.116)',
    'oklch(0.6 0.118 184.704)',
    'oklch(0.398 0.07 227.392)',
    'oklch(0.828 0.189 84.429)',
]

interface Props { isDark?: boolean }

export default function ReportsBoard({ isDark = false }: Props) {
    const fg = isDark ? 'oklch(0.985 0 0)' : 'oklch(0.145 0 0)'

    const [totalDoctors, setTotalDoctors] = useState<number | null>(null)
    const [pendingChange, setPendingChange] = useState<number | null>(null)
    const [loadingStats, setLoadingStats] = useState(true)

    useEffect(() => {
        api.get('/admin/doctors')
            .then(r => {
                const list: any[] = r.data.doctors ?? r.data ?? []
                setTotalDoctors(r.data.total ?? list.length ?? 0)
                const pending = Array.isArray(list)
                    ? list.filter((d: any) => d.must_change_password).length
                    : 0
                setPendingChange(pending)
            })
            .catch(() => { setTotalDoctors(0); setPendingChange(0) })
            .finally(() => setLoadingStats(false))
    }, [])

    const fmt = (n: number | null) => n === null ? '...' : String(n)

    return (
        <div className="p-8 space-y-8">
            <PageHeader title="ESTADÍSTICAS Y" highlight="REPORTES" subtitle="Análisis del rendimiento del sistema" />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <StatCard
                    icon={loadingStats ? <Spinner size={18} /> : <Stethoscope size={18} />}
                    label="Médicos Registrados"
                    value={fmt(totalDoctors)}
                    trend="Total"
                    delay={0}
                />
                <StatCard icon={<TrendingUp size={18} />} label="Precisión IA" value="97%" trend="+2%" delay={0.08} />
                <StatCard
                    icon={loadingStats ? <Spinner size={18} /> : <Activity size={18} />}
                    label="Cambio de Contraseña Pendiente"
                    value={fmt(pendingChange)}
                    trend="Pendientes"
                    delay={0.16}
                />
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
                {/* Bar chart */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                    className="glass-card p-7"
                >
                    <h3 className="text-sm font-bold mb-1">Análisis por Mes</h3>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono mb-6">Últimos 6 meses</p>
                    <ResponsiveContainer width="100%" height={220}>
                        <BarChart data={monthlyData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                            <XAxis dataKey="mes" tick={{ fontSize: 10, fill: 'var(--muted-foreground)', fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
                            <YAxis tick={{ fontSize: 10, fill: 'var(--muted-foreground)', fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
                            <Tooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--foreground)', fontSize: 12 }} />
                            <Bar dataKey="analisis" radius={[6, 6, 0, 0]}>
                                {monthlyData.map((_, i) => (
                                    <Cell key={i} fill={chartColors[i % chartColors.length]} opacity={0.85} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </motion.div>

                {/* Radar chart */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.28, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                    className="glass-card p-7"
                >
                    <h3 className="text-sm font-bold mb-1">Distribución de Diagnósticos</h3>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono mb-6">Por categoría</p>
                    <ResponsiveContainer width="100%" height={220}>
                        <RadarChart data={radarData}>
                            <PolarGrid stroke="var(--border)" />
                            <PolarAngleAxis dataKey="tipo" tick={{ fontSize: 10, fill: 'var(--muted-foreground)', fontFamily: 'JetBrains Mono' }} />
                            <Radar dataKey="val" stroke={fg} fill={fg} fillOpacity={0.08} strokeWidth={2} />
                            <Tooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--foreground)', fontSize: 12 }} />
                        </RadarChart>
                    </ResponsiveContainer>
                </motion.div>
            </div>
        </div>
    )
}
