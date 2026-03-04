import React, { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Trash2, Stethoscope, Copy, Check, AlertTriangle } from 'lucide-react'
import api from '../api/axios'
import { PageHeader, ActionButton, Spinner } from './shared'

// ─── Types ────────────────────────────────────────────────────────────────────

// La API devuelve snake_case desde PostgreSQL
interface Doctor {
    id: string                     // UUID desde DB
    name: string
    email: string
    role: string
    must_change_password: boolean  // snake_case de la DB
    created_at: string             // snake_case de la DB
}

interface NewCredentials {
    name: string
    email: string
    tempPassword: string
}

// ─── Confirm Modal ────────────────────────────────────────────────────────────

function ConfirmModal({
    doctorName,
    onConfirm,
    onCancel,
    loading,
}: {
    doctorName: string
    onConfirm: () => void
    onCancel: () => void
    loading: boolean
}) {
    return (
        <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="modal-overlay"
            onClick={() => !loading && onCancel()}
        >
            <motion.div
                initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.85, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                onClick={e => e.stopPropagation()}
                className="glass-card w-full max-w-sm p-7"
            >
                <div className="flex items-start gap-4 mb-6">
                    <div className="p-2 rounded-xl bg-red-100 dark:bg-red-900/30 flex-shrink-0">
                        <AlertTriangle size={18} className="text-destructive" />
                    </div>
                    <div>
                        <p className="text-sm font-bold mb-1">¿Eliminar médico?</p>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                            Estás a punto de eliminar al Dr. <strong>{doctorName}</strong>. Esta acción no se puede deshacer.
                        </p>
                    </div>
                </div>
                <div className="flex gap-3">
                    <ActionButton
                        variant="secondary"
                        onClick={onCancel}
                        disabled={loading}
                        className="flex-1 justify-center"
                    >
                        Cancelar
                    </ActionButton>
                    <button
                        onClick={onConfirm}
                        disabled={loading}
                        className="btn-destructive flex-1 justify-center"
                    >
                        {loading ? <Spinner size={14} /> : 'Eliminar'}
                    </button>
                </div>
            </motion.div>
        </motion.div>
    )
}

// ─── Credentials Modal ────────────────────────────────────────────────────────

function CredentialsModal({ creds, onClose }: { creds: NewCredentials; onClose: () => void }) {
    const [copied, setCopied] = useState<string | null>(null)

    const copy = (text: string, key: string) => {
        navigator.clipboard.writeText(text).then(() => {
            setCopied(key)
            setTimeout(() => setCopied(null), 2000)
        })
    }

    const fields = [
        { label: 'Nombre', value: creds.name, key: 'name' },
        { label: 'Email', value: creds.email, key: 'email' },
        { label: 'Contraseña temporal', value: creds.tempPassword, key: 'pass' },
    ]

    return (
        <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="modal-overlay"
        >
            <motion.div
                initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.85, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 280, damping: 26 }}
                className="glass-card w-full max-w-md p-8"
            >
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h3 className="text-base font-bold">Médico creado exitosamente</h3>
                        <p className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground mt-0.5">
                            Credenciales de acceso temporal
                        </p>
                    </div>
                    <span className="status-badge badge-success">
                        <span className="w-1.5 h-1.5 rounded-full bg-current" />
                        Activo
                    </span>
                </div>

                <div className="space-y-3 mb-6">
                    {fields.map(field => (
                        <div
                            key={field.key}
                            className="flex items-center justify-between p-3.5 rounded-xl border"
                            style={{ background: 'var(--muted)', borderColor: 'var(--border)' }}
                        >
                            <div className="min-w-0 flex-1 pr-3">
                                <p className="text-[9px] uppercase font-black tracking-widest text-muted-foreground mb-0.5">
                                    {field.label}
                                </p>
                                <p className="text-sm font-mono font-bold break-all">{field.value}</p>
                            </div>
                            <motion.button
                                whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                                onClick={() => copy(field.value, field.key)}
                                className="p-2 rounded-lg hover:bg-accent text-muted-foreground hover:text-foreground transition-colors flex-shrink-0"
                            >
                                {copied === field.key
                                    ? <Check size={14} className="text-green-500" />
                                    : <Copy size={14} />
                                }
                            </motion.button>
                        </div>
                    ))}
                </div>

                <div
                    className="p-3.5 rounded-xl border mb-6"
                    style={{ background: 'var(--muted)', borderColor: 'var(--border)' }}
                >
                    <p className="text-xs font-medium text-muted-foreground">
                        ⚠️ Comparte estas credenciales de forma segura con el médico. Deberá cambiar su contraseña en el primer inicio de sesión.
                    </p>
                </div>

                <ActionButton variant="primary" onClick={onClose} className="w-full justify-center">
                    Entendido
                </ActionButton>
            </motion.div>
        </motion.div>
    )
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function DoctorsBoard() {
    const [doctors, setDoctors] = useState<Doctor[]>([])
    const [loading, setLoading] = useState(true)
    const [showForm, setShowForm] = useState(false)
    const [newName, setNewName] = useState('')
    const [creating, setCreating] = useState(false)
    const [createError, setCreateError] = useState('')
    const [credentials, setCredentials] = useState<NewCredentials | null>(null)
    const [toDelete, setToDelete] = useState<Doctor | null>(null)
    const [deleting, setDeleting] = useState(false)

    // ── Load ─────────────────────────────────────────────────────────────────

    const load = async () => {
        setLoading(true)
        try {
            const r = await api.get('/admin/doctors')
            // API responde: { total: number, doctors: Doctor[] }
            const list: Doctor[] = r.data.doctors ?? r.data ?? []
            setDoctors(list)
        } catch {
            setDoctors([])
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => { load() }, [])

    // ── Create ────────────────────────────────────────────────────────────────

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!newName.trim()) return
        setCreating(true)
        setCreateError('')
        try {
            // API acepta: { name: string }
            // API devuelve: { message, user: Doctor, tempPassword, note }
            const res = await api.post('/admin/doctors', { name: newName.trim() })
            const user: Doctor = res.data.user
            const tempPassword: string = res.data.tempPassword

            setCredentials({
                name: user.name,
                email: user.email,
                tempPassword,
            })
            setNewName('')
            setShowForm(false)
            // Añadir el nuevo médico a la lista inmediatamente sin esperar al load()
            setDoctors(prev => [user, ...prev])
        } catch (err: any) {
            setCreateError(
                err.response?.data?.error ||
                err.response?.data?.message ||
                'Error al crear médico'
            )
        } finally {
            setCreating(false)
        }
    }

    // ── Delete ────────────────────────────────────────────────────────────────

    const confirmDelete = async () => {
        if (!toDelete) return
        setDeleting(true)
        try {
            // API: DELETE /admin/doctors/:id  donde id es el UUID
            await api.delete(`/admin/doctors/${toDelete.id}`)
            setDoctors(prev => prev.filter(d => d.id !== toDelete.id))
            setToDelete(null)
        } catch (err: any) {
            // Si falla, recargamos desde la API para sincronizar estado
            await load()
            setToDelete(null)
        } finally {
            setDeleting(false)
        }
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    const fmtDate = (iso?: string) =>
        iso ? new Date(iso).toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'

    // ─── Render ───────────────────────────────────────────────────────────────

    return (
        <div className="p-8 space-y-8">
            <PageHeader
                title="GESTIÓN DE"
                highlight="MÉDICOS"
                subtitle="Administración de cuentas médicas del sistema"
            />

            {/* Modals */}
            <AnimatePresence>
                {credentials && (
                    <CredentialsModal creds={credentials} onClose={() => setCredentials(null)} />
                )}
                {toDelete && (
                    <ConfirmModal
                        doctorName={toDelete.name}
                        onConfirm={confirmDelete}
                        onCancel={() => !deleting && setToDelete(null)}
                        loading={deleting}
                    />
                )}
            </AnimatePresence>

            <motion.div
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="glass-card overflow-hidden"
            >
                {/* Toolbar */}
                <div
                    className="flex items-center justify-between px-7 py-5 border-b"
                    style={{ borderColor: 'var(--border)' }}
                >
                    <div className="flex items-center gap-3">
                        <span className="status-badge badge-neutral">
                            {loading ? '…' : `${doctors.length} médico${doctors.length !== 1 ? 's' : ''}`}
                        </span>
                    </div>
                    <ActionButton onClick={() => setShowForm(!showForm)} variant="primary">
                        <Plus size={14} />
                        <span>Nuevo médico</span>
                    </ActionButton>
                </div>

                {/* Create form */}
                <AnimatePresence>
                    {showForm && (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden border-b"
                            style={{ background: 'var(--muted)', borderColor: 'var(--border)' }}
                        >
                            <form onSubmit={handleCreate} className="px-7 py-5 flex flex-col sm:flex-row gap-3">
                                <input
                                    type="text"
                                    value={newName}
                                    onChange={e => setNewName(e.target.value)}
                                    required
                                    autoFocus
                                    placeholder="Nombre completo del médico *"
                                    className="input-field text-sm flex-1"
                                />
                                <div className="flex gap-2">
                                    <ActionButton variant="primary" disabled={creating}>
                                        {creating ? <Spinner size={14} /> : null}
                                        <span>{creating ? 'Creando…' : 'Crear médico'}</span>
                                    </ActionButton>
                                    <ActionButton
                                        variant="secondary"
                                        onClick={() => { setShowForm(false); setCreateError(''); setNewName('') }}
                                    >
                                        Cancelar
                                    </ActionButton>
                                </div>
                            </form>
                            {createError && (
                                <p className="px-7 pb-4 text-xs text-destructive font-bold">{createError}</p>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Table / Empty state */}
                {loading ? (
                    <div className="flex justify-center items-center py-20">
                        <Spinner size={28} />
                    </div>
                ) : doctors.length === 0 ? (
                    <motion.div
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                        className="text-center py-24"
                    >
                        <Stethoscope size={44} className="mx-auto mb-4 text-muted-foreground opacity-30" />
                        <p className="text-sm font-semibold text-muted-foreground">No hay médicos registrados</p>
                        <p className="text-xs text-muted-foreground mt-1">Crea el primer médico con el botón de arriba</p>
                    </motion.div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full data-table">
                            <thead>
                                <tr style={{ background: 'var(--muted)' }}>
                                    <th className="text-left">Médico</th>
                                    <th className="text-left">Correo institucional</th>
                                    <th className="text-left">Fecha de alta</th>
                                    <th className="text-left">Estado</th>
                                    <th className="text-right pr-6">Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                <AnimatePresence>
                                    {doctors.map((doc, i) => (
                                        <motion.tr
                                            key={doc.id}
                                            initial={{ opacity: 0, y: 8 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, x: -20 }}
                                            transition={{ delay: i * 0.04 }}
                                        >
                                            {/* Avatar + nombre */}
                                            <td>
                                                <div className="flex items-center gap-3">
                                                    <div
                                                        className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-black flex-shrink-0 border"
                                                        style={{ background: 'var(--accent)', borderColor: 'var(--border)' }}
                                                    >
                                                        {doc.name?.[0]?.toUpperCase() ?? '?'}
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-semibold">{doc.name}</p>
                                                        <p className="text-[10px] font-mono text-muted-foreground">
                                                            {doc.role}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Email */}
                                            <td className="font-mono text-xs text-muted-foreground">
                                                {doc.email}
                                            </td>

                                            {/* Fecha */}
                                            <td className="text-sm text-muted-foreground">
                                                {fmtDate(doc.created_at)}
                                            </td>

                                            {/* Estado */}
                                            <td>
                                                <span className={`status-badge ${doc.must_change_password ? 'badge-warning' : 'badge-success'}`}>
                                                    <span className="w-1.5 h-1.5 rounded-full bg-current" />
                                                    {doc.must_change_password ? 'Cambio pendiente' : 'Activo'}
                                                </span>
                                            </td>

                                            {/* Eliminar */}
                                            <td className="text-right pr-6">
                                                <motion.button
                                                    whileHover={{ scale: 1.1 }}
                                                    whileTap={{ scale: 0.9 }}
                                                    onClick={() => setToDelete(doc)}
                                                    title={`Eliminar a ${doc.name}`}
                                                    className="p-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                                                >
                                                    <Trash2 size={15} />
                                                </motion.button>
                                            </td>
                                        </motion.tr>
                                    ))}
                                </AnimatePresence>
                            </tbody>
                        </table>
                    </div>
                )}
            </motion.div>
        </div>
    )
}
