import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Server, ShieldCheck, Cpu, CheckCircle2, XCircle, Clock, RefreshCw } from 'lucide-react'
import api from '../api/axios'
import { PageHeader, SystemStatus, Spinner } from './shared'

interface Props { isDark?: boolean }

export default function SystemBoard({ isDark = false }: Props) {
    const [apiOk, setApiOk] = useState<boolean | null>(null)
    const [testing, setTesting] = useState(false)
    const [uptime, setUptime] = useState(0)

    useEffect(() => {
        const t = setInterval(() => setUptime(s => s + 1), 1000)
        return () => clearInterval(t)
    }, [])

    const testConnection = async () => {
        setTesting(true)
        try {
            await api.get('/health')
            setApiOk(true)
        } catch { setApiOk(false) }
        finally { setTesting(false) }
    }

    const fmtUptime = (s: number) => {
        const h = Math.floor(s / 3600)
        const m = Math.floor((s % 3600) / 60)
        const sec = s % 60
        return `${h}h ${m}m ${sec}s`
    }

    const secItems = [
        { label: 'JWT Auth', ok: true },
        { label: 'RBAC (Roles)', ok: true },
        { label: 'HTTPS', ok: false },
        { label: 'Rate Limiting', ok: false },
    ]

    const envItems = [
        { label: 'Entorno', value: import.meta.env.MODE },
        { label: 'API Base URL', value: import.meta.env.VITE_API_URL || 'localhost:3000' },
        { label: 'Versión', value: '2.0.0' },
        { label: 'Panel', value: 'React 18 + Vite' },
    ]

    return (
        <div className="p-8 space-y-8">
            <PageHeader title="ESTADO DEL" highlight="SISTEMA" subtitle="Información de infraestructura y seguridad" />

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
                {/* API status */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0, ease: [0.22, 1, 0.36, 1] }}
                    className="glass-card p-7"
                >
                    <div className="flex items-center gap-3 mb-7">
                        <div className="p-2.5 rounded-xl border bg-accent" style={{ borderColor: 'var(--border)' }}>
                            <Server size={18} />
                        </div>
                        <div>
                            <h3 className="text-sm font-bold">Conexión API</h3>
                            <p className="text-[9px] font-mono uppercase tracking-widest text-muted-foreground">Estado en tiempo real</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 mb-6">
                        {apiOk === null ? (
                            <span className="status-badge badge-neutral"><span className="w-1.5 h-1.5 rounded-full bg-current" />Sin verificar</span>
                        ) : apiOk ? (
                            <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring' }}
                                className="status-badge badge-success flex items-center gap-1.5">
                                <CheckCircle2 size={12} />Conectado
                            </motion.span>
                        ) : (
                            <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring' }}
                                className="status-badge badge-danger flex items-center gap-1.5">
                                <XCircle size={12} />Sin conexión
                            </motion.span>
                        )}
                    </div>

                    <div className="space-y-4 mb-6">
                        <SystemStatus label="Latencia" status="< 100ms" progress={92} />
                        <SystemStatus label="Disponib." status="99.9%" progress={99} />
                        <SystemStatus label="Respuesta" status="Óptima" progress={88} />
                    </div>

                    <motion.button
                        whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                        onClick={testConnection} disabled={testing}
                        className="btn-primary w-full justify-center"
                    >
                        {testing ? <Spinner size={14} /> : <RefreshCw size={14} />}
                        <span>Probar conexión</span>
                    </motion.button>
                </motion.div>

                {/* Security */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                    className="glass-card p-7"
                >
                    <div className="flex items-center gap-3 mb-7">
                        <div className="p-2.5 rounded-xl border bg-accent" style={{ borderColor: 'var(--border)' }}>
                            <ShieldCheck size={18} />
                        </div>
                        <div>
                            <h3 className="text-sm font-bold">Seguridad</h3>
                            <p className="text-[9px] font-mono uppercase tracking-widest text-muted-foreground">Estado de protección</p>
                        </div>
                    </div>

                    <div className="space-y-3">
                        {secItems.map((item, i) => (
                            <motion.div
                                key={item.label}
                                initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.1 + i * 0.06 }}
                                className="flex items-center justify-between py-2.5 border-b last:border-0"
                                style={{ borderColor: 'var(--border)' }}
                            >
                                <span className="text-sm font-medium">{item.label}</span>
                                <span className={`status-badge ${item.ok ? 'badge-success' : 'badge-warning'}`}>
                                    <span className="w-1.5 h-1.5 rounded-full bg-current" />
                                    {item.ok ? 'Activo' : 'Pendiente'}
                                </span>
                            </motion.div>
                        ))}
                    </div>
                </motion.div>

                {/* Environment */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
                    className="glass-card p-7"
                >
                    <div className="flex items-center gap-3 mb-7">
                        <div className="p-2.5 rounded-xl border bg-accent" style={{ borderColor: 'var(--border)' }}>
                            <Cpu size={18} />
                        </div>
                        <div>
                            <h3 className="text-sm font-bold">Entorno</h3>
                            <p className="text-[9px] font-mono uppercase tracking-widest text-muted-foreground">Información del sistema</p>
                        </div>
                    </div>

                    <div className="space-y-3 mb-6">
                        {envItems.map((item, i) => (
                            <motion.div
                                key={item.label}
                                initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.2 + i * 0.06 }}
                                className="flex items-start justify-between py-2.5 border-b last:border-0 gap-4"
                                style={{ borderColor: 'var(--border)' }}
                            >
                                <span className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">{item.label}</span>
                                <span className="text-xs font-mono font-bold text-right break-all">{item.value}</span>
                            </motion.div>
                        ))}
                    </div>

                    <div className="flex items-center gap-2 p-3.5 rounded-xl border" style={{ background: 'var(--muted)', borderColor: 'var(--border)' }}>
                        <Clock size={14} className="text-muted-foreground flex-shrink-0" />
                        <div>
                            <p className="text-[9px] text-muted-foreground uppercase font-black tracking-widest">Sesión activa</p>
                            <p className="text-sm font-mono font-bold">{fmtUptime(uptime)}</p>
                        </div>
                    </div>
                </motion.div>
            </div>
        </div>
    )
}
