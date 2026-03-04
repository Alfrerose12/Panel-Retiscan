import React, { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Trash2, Search, User, X, Edit2, Save, XCircle, Activity, Calendar, Phone, AlertTriangle } from 'lucide-react'
import api from '../api/axios'
import { PageHeader, ActionButton, Spinner } from './shared'

// ─── Types ────────────────────────────────────────────────────────────────────

interface Patient {
    _id: string
    fullName: string
    age?: number
    phone?: string
    createdAt?: string
    totalAnalyses?: number
    lastVisit?: string
}

interface Analysis {
    _id: string
    result?: string
    diagnosis?: string
    status?: string
    createdAt?: string
    imagePath?: string
}

// ─── Confirm Modal ────────────────────────────────────────────────────────────

function ConfirmModal({
    message,
    onConfirm,
    onCancel,
}: {
    message: string
    onConfirm: () => void
    onCancel: () => void
}) {
    return (
        <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="modal-overlay" onClick={onCancel}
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
                    <p className="text-sm font-medium leading-relaxed">{message}</p>
                </div>
                <div className="flex gap-3">
                    <ActionButton variant="secondary" onClick={onCancel} className="flex-1 justify-center">Cancelar</ActionButton>
                    <button
                        onClick={onConfirm}
                        className="btn-destructive flex-1 justify-center"
                    >
                        Eliminar
                    </button>
                </div>
            </motion.div>
        </motion.div>
    )
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function PatientsBoard() {
    const [patients, setPatients] = useState<Patient[]>([])
    const [loading, setLoading] = useState(true)
    const [query, setQuery] = useState('')
    const [showForm, setShowForm] = useState(false)
    const [selected, setSelected] = useState<Patient | null>(null)
    const [activeTab, setActiveTab] = useState<'detail' | 'analyses'>('detail')
    const [creating, setCreating] = useState(false)
    const [error, setError] = useState('')
    const [form, setForm] = useState({ fullName: '', age: '', phone: '' })

    // Edit state
    const [editing, setEditing] = useState(false)
    const [editForm, setEditForm] = useState({ fullName: '', age: '', phone: '' })
    const [saving, setSaving] = useState(false)
    const [editError, setEditError] = useState('')

    // Delete confirm
    const [confirmDelete, setConfirmDelete] = useState<Patient | null>(null)
    const [deleting, setDeleting] = useState(false)

    // Analyses
    const [analyses, setAnalyses] = useState<Analysis[]>([])
    const [analysesLoading, setAnalysesLoading] = useState(false)

    // ── Load patients ────────────────────────────────────────────────────────

    const load = () => {
        setLoading(true)
        api.get('/patients')
            .then(r => setPatients(r.data.patients || r.data || []))
            .catch(() => setPatients([]))
            .finally(() => setLoading(false))
    }
    useEffect(() => { load() }, [])

    // ── Load analyses for selected patient ────────────────────────────────────

    const loadAnalyses = async (patientId: string) => {
        setAnalysesLoading(true)
        setAnalyses([])
        try {
            const r = await api.get(`/patients/${patientId}/analyses`)
            const data = r.data
            setAnalyses(Array.isArray(data) ? data : data.analyses || data.data || [])
        } catch {
            setAnalyses([])
        } finally {
            setAnalysesLoading(false)
        }
    }

    // ── Derived ──────────────────────────────────────────────────────────────

    const filtered = patients.filter(p =>
        p.fullName?.toLowerCase().includes(query.toLowerCase()) ||
        p.phone?.includes(query)
    )

    // ── Create patient ───────────────────────────────────────────────────────

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault()
        setCreating(true); setError('')
        try {
            await api.post('/patients', {
                fullName: form.fullName,
                age: form.age ? Number(form.age) : undefined,
                phone: form.phone || undefined,
            })
            setForm({ fullName: '', age: '', phone: '' })
            setShowForm(false)
            load()
        } catch (err: any) {
            setError(err.response?.data?.message || 'Error al crear paciente')
        } finally { setCreating(false) }
    }

    // ── Delete patient ───────────────────────────────────────────────────────

    const handleDelete = async () => {
        if (!confirmDelete) return
        setDeleting(true)
        try {
            await api.delete(`/patients/${confirmDelete._id}`)
            if (selected?._id === confirmDelete._id) setSelected(null)
            setConfirmDelete(null)
            load()
        } catch {
            // keep modal open — nothing to do here
        } finally { setDeleting(false) }
    }

    // ── Edit patient ─────────────────────────────────────────────────────────

    const startEdit = () => {
        if (!selected) return
        setEditForm({
            fullName: selected.fullName,
            age: selected.age?.toString() ?? '',
            phone: selected.phone ?? '',
        })
        setEditError('')
        setEditing(true)
    }

    const cancelEdit = () => { setEditing(false); setEditError('') }

    const handleSave = async () => {
        if (!selected) return
        if (!editForm.fullName.trim()) { setEditError('El nombre es requerido'); return }
        const age = editForm.age ? Number(editForm.age) : undefined
        if (editForm.age && (isNaN(age!) || age! < 0 || age! > 120)) {
            setEditError('Edad inválida'); return
        }
        setSaving(true); setEditError('')
        try {
            const res = await api.put(`/patients/${selected._id}`, {
                fullName: editForm.fullName.trim(),
                ...(age !== undefined ? { age } : {}),
                ...(editForm.phone.trim() ? { phone: editForm.phone.trim() } : {}),
            })
            const updated: Patient = res.data.patient ?? res.data
            setSelected(updated)
            setPatients(prev => prev.map(p => p._id === updated._id ? updated : p))
            setEditing(false)
        } catch (err: any) {
            setEditError(err.response?.data?.message || 'Error al guardar')
        } finally { setSaving(false) }
    }

    // ── Select patient ────────────────────────────────────────────────────────

    const selectPatient = (p: Patient) => {
        const isSame = selected?._id === p._id
        setSelected(isSame ? null : p)
        setEditing(false)
        setActiveTab('detail')
        if (!isSame) loadAnalyses(p._id)
    }

    const switchTab = (tab: 'detail' | 'analyses') => {
        setActiveTab(tab)
        if (tab === 'analyses' && selected) loadAnalyses(selected._id)
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    const fmtDate = (iso?: string) => {
        if (!iso) return '—'
        return new Date(iso).toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' })
    }

    const diagnosisClass = (status?: string) => {
        switch (status?.toLowerCase()) {
            case 'normal': return 'badge-success'
            case 'leve': return 'badge-warning'
            case 'moderado': return 'badge-warning'
            case 'severo': return 'badge-danger'
            default: return 'badge-neutral'
        }
    }

    // ─── Render ───────────────────────────────────────────────────────────────

    return (
        <div className="p-8 space-y-8">
            <PageHeader title="DIRECTORIO DE" highlight="PACIENTES" subtitle="Gestión de pacientes del sistema" />

            <AnimatePresence>
                {confirmDelete && (
                    <ConfirmModal
                        message={`¿Eliminar a "${confirmDelete.fullName}"? También se eliminarán todos sus análisis.`}
                        onConfirm={handleDelete}
                        onCancel={() => !deleting && setConfirmDelete(null)}
                    />
                )}
            </AnimatePresence>

            <motion.div
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="glass-card overflow-hidden"
            >
                {/* Toolbar */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 px-7 py-5 border-b" style={{ borderColor: 'var(--border)' }}>
                    <div className="relative flex-1 w-full">
                        <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                        <input
                            type="text" value={query} onChange={e => setQuery(e.target.value)}
                            placeholder="Buscar por nombre o teléfono…"
                            className="input-field pl-10 text-sm w-full"
                        />
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                        <span className="status-badge badge-neutral">{loading ? '...' : `${patients.length} total`}</span>
                        <ActionButton onClick={() => setShowForm(!showForm)} variant="primary">
                            <Plus size={14} /><span>Nuevo</span>
                        </ActionButton>
                    </div>
                </div>

                {/* Create form */}
                <AnimatePresence>
                    {showForm && (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden border-b"
                            style={{ background: 'var(--muted)', borderColor: 'var(--border)' }}
                        >
                            <form onSubmit={handleCreate} className="px-7 py-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <input type="text" value={form.fullName} onChange={e => setForm(f => ({ ...f, fullName: e.target.value }))}
                                    required placeholder="Nombre completo *" className="input-field text-sm" />
                                <input type="number" value={form.age} onChange={e => setForm(f => ({ ...f, age: e.target.value }))}
                                    placeholder="Edad" className="input-field text-sm" min="0" max="120" />
                                <input type="text" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                                    placeholder="Teléfono" className="input-field text-sm" />
                                <div className="sm:col-span-3 flex gap-2">
                                    <ActionButton variant="primary" disabled={creating}>
                                        {creating ? <Spinner size={14} /> : null}<span>Registrar</span>
                                    </ActionButton>
                                    <ActionButton variant="secondary" onClick={() => { setShowForm(false); setError('') }}>Cancelar</ActionButton>
                                </div>
                                {error && <p className="sm:col-span-3 text-xs text-destructive font-bold">{error}</p>}
                            </form>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Content */}
                <div className="flex">
                    {/* Table */}
                    <div className={`flex-1 overflow-x-auto ${selected ? 'border-r' : ''}`} style={{ borderColor: 'var(--border)' }}>
                        {loading ? (
                            <div className="flex justify-center py-16"><Spinner size={28} /></div>
                        ) : filtered.length === 0 ? (
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20">
                                <User size={40} className="mx-auto mb-4 text-muted-foreground opacity-40" />
                                <p className="text-sm text-muted-foreground font-medium">
                                    {query ? 'Sin resultados' : 'No hay pacientes registrados'}
                                </p>
                            </motion.div>
                        ) : (
                            <table className="w-full data-table">
                                <thead>
                                    <tr style={{ background: 'var(--muted)' }}>
                                        <th className="text-left">Paciente</th>
                                        <th className="text-left">Edad</th>
                                        <th className="text-left">Teléfono</th>
                                        <th className="text-left">Análisis</th>
                                        <th className="text-left">Última visita</th>
                                        <th />
                                    </tr>
                                </thead>
                                <tbody>
                                    <AnimatePresence>
                                        {filtered.map((p, i) => (
                                            <motion.tr
                                                key={p._id}
                                                initial={{ opacity: 0, y: 8 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, x: -16 }}
                                                transition={{ delay: i * 0.04 }}
                                                onClick={() => selectPatient(p)}
                                                className="cursor-pointer"
                                                style={selected?._id === p._id ? { background: 'var(--accent)' } : {}}
                                            >
                                                <td>
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-8 h-8 rounded-full bg-accent border flex items-center justify-center text-xs font-black flex-shrink-0" style={{ borderColor: 'var(--border)' }}>
                                                            {p.fullName?.[0]?.toUpperCase()}
                                                        </div>
                                                        <span className="text-sm font-semibold">{p.fullName}</span>
                                                    </div>
                                                </td>
                                                <td className="text-sm text-muted-foreground">{p.age ?? '—'}</td>
                                                <td className="font-mono text-xs text-muted-foreground">{p.phone || '—'}</td>
                                                <td>
                                                    <span className="status-badge badge-neutral">
                                                        <Activity size={10} />
                                                        {p.totalAnalyses ?? 0}
                                                    </span>
                                                </td>
                                                <td className="text-xs text-muted-foreground">{fmtDate(p.lastVisit)}</td>
                                                <td className="text-right pr-6">
                                                    <motion.button
                                                        whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                                                        onClick={e => { e.stopPropagation(); setConfirmDelete(p) }}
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
                        )}
                    </div>

                    {/* Detail panel */}
                    <AnimatePresence>
                        {selected && (
                            <motion.div
                                initial={{ width: 0, opacity: 0 }} animate={{ width: 300, opacity: 1 }}
                                exit={{ width: 0, opacity: 0 }}
                                transition={{ type: 'spring', stiffness: 260, damping: 28 }}
                                className="flex-shrink-0 overflow-hidden"
                            >
                                <div className="w-[300px] flex flex-col h-full">

                                    {/* Header */}
                                    <div className="flex items-center justify-between px-5 pt-5 mb-4">
                                        <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Detalle</p>
                                        <button onClick={() => { setSelected(null); setEditing(false) }} className="p-1 rounded-lg hover:bg-accent text-muted-foreground hover:text-foreground transition-colors">
                                            <X size={14} />
                                        </button>
                                    </div>

                                    {/* Avatar + name */}
                                    <div className="px-5 mb-4">
                                        <div className="w-14 h-14 rounded-2xl bg-accent border flex items-center justify-center text-xl font-black mb-3" style={{ borderColor: 'var(--border)' }}>
                                            {selected.fullName?.[0]?.toUpperCase()}
                                        </div>
                                        {editing ? (
                                            <input
                                                className="input-field text-sm font-bold w-full mb-1"
                                                value={editForm.fullName}
                                                onChange={e => setEditForm(f => ({ ...f, fullName: e.target.value }))}
                                                placeholder="Nombre completo"
                                            />
                                        ) : (
                                            <h4 className="font-bold text-base">{selected.fullName}</h4>
                                        )}
                                    </div>

                                    {/* Tabs */}
                                    <div className="flex border-b px-5" style={{ borderColor: 'var(--border)' }}>
                                        {(['detail', 'analyses'] as const).map(tab => (
                                            <button
                                                key={tab}
                                                onClick={() => { setEditing(false); switchTab(tab) }}
                                                className={`text-[10px] font-black uppercase tracking-widest pb-2 mr-4 border-b-2 transition-colors ${activeTab === tab
                                                    ? 'border-current text-foreground'
                                                    : 'border-transparent text-muted-foreground hover:text-foreground'
                                                    }`}
                                            >
                                                {tab === 'detail' ? 'Info' : 'Análisis'}
                                            </button>
                                        ))}
                                    </div>

                                    {/* Tab content */}
                                    <div className="flex-1 overflow-y-auto px-5 py-4">
                                        {activeTab === 'detail' && (
                                            <div className="space-y-3">
                                                {editing ? (
                                                    <>
                                                        <div>
                                                            <p className="text-[9px] uppercase font-black tracking-widest text-muted-foreground mb-1">Edad</p>
                                                            <input
                                                                type="number" min="0" max="120"
                                                                className="input-field text-sm w-full"
                                                                value={editForm.age}
                                                                onChange={e => setEditForm(f => ({ ...f, age: e.target.value }))}
                                                                placeholder="Edad"
                                                            />
                                                        </div>
                                                        <div>
                                                            <p className="text-[9px] uppercase font-black tracking-widest text-muted-foreground mb-1">Teléfono</p>
                                                            <input
                                                                type="text"
                                                                className="input-field text-sm w-full"
                                                                value={editForm.phone}
                                                                onChange={e => setEditForm(f => ({ ...f, phone: e.target.value }))}
                                                                placeholder="Teléfono"
                                                            />
                                                        </div>
                                                        {editError && <p className="text-xs text-destructive font-bold">{editError}</p>}
                                                        <div className="flex gap-2 pt-1">
                                                            <button onClick={handleSave} disabled={saving} className="btn-primary flex items-center gap-1.5 text-xs flex-1 justify-center">
                                                                {saving ? <Spinner size={12} /> : <Save size={12} />}
                                                                {saving ? 'Guardando…' : 'Guardar'}
                                                            </button>
                                                            <button onClick={cancelEdit} className="btn-secondary text-xs flex items-center gap-1.5 flex-1 justify-center">
                                                                <XCircle size={12} />Cancelar
                                                            </button>
                                                        </div>
                                                    </>
                                                ) : (
                                                    <>
                                                        {[
                                                            { icon: <User size={13} />, l: 'Edad', v: selected.age ? `${selected.age} años` : '—' },
                                                            { icon: <Phone size={13} />, l: 'Teléfono', v: selected.phone || '—' },
                                                            { icon: <Activity size={13} />, l: 'Análisis totales', v: String(selected.totalAnalyses ?? 0) },
                                                            { icon: <Calendar size={13} />, l: 'Última visita', v: fmtDate(selected.lastVisit) },
                                                            { icon: <Calendar size={13} />, l: 'Alta', v: fmtDate(selected.createdAt) },
                                                        ].map(row => (
                                                            <div key={row.l} className="flex items-start gap-2.5 py-2 border-b last:border-0" style={{ borderColor: 'var(--border)' }}>
                                                                <span className="mt-0.5 text-muted-foreground">{row.icon}</span>
                                                                <div>
                                                                    <p className="text-[9px] uppercase font-black tracking-widest text-muted-foreground">{row.l}</p>
                                                                    <p className="text-sm font-medium">{row.v}</p>
                                                                </div>
                                                            </div>
                                                        ))}
                                                        <button onClick={startEdit} className="btn-secondary w-full justify-center mt-3 text-xs">
                                                            <Edit2 size={12} /><span>Editar datos</span>
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        )}

                                        {activeTab === 'analyses' && (
                                            <div>
                                                {analysesLoading ? (
                                                    <div className="flex justify-center py-10"><Spinner size={24} /></div>
                                                ) : analyses.length === 0 ? (
                                                    <div className="text-center py-10">
                                                        <Activity size={32} className="mx-auto mb-3 text-muted-foreground opacity-40" />
                                                        <p className="text-xs text-muted-foreground font-medium">Sin análisis registrados</p>
                                                    </div>
                                                ) : (
                                                    <div className="space-y-3">
                                                        {analyses.map((a, i) => (
                                                            <motion.div
                                                                key={a._id}
                                                                initial={{ opacity: 0, y: 6 }}
                                                                animate={{ opacity: 1, y: 0 }}
                                                                transition={{ delay: i * 0.05 }}
                                                                className="p-3 rounded-xl border"
                                                                style={{ background: 'var(--muted)', borderColor: 'var(--border)' }}
                                                            >
                                                                <div className="flex items-center justify-between mb-2">
                                                                    <p className="text-[9px] uppercase font-black tracking-widest text-muted-foreground">
                                                                        {fmtDate(a.createdAt)}
                                                                    </p>
                                                                    {(a.status || a.diagnosis) && (
                                                                        <span className={`status-badge ${diagnosisClass(a.status || a.diagnosis)}`}>
                                                                            <span className="w-1.5 h-1.5 rounded-full bg-current" />
                                                                            {a.status || a.diagnosis}
                                                                        </span>
                                                                    )}
                                                                </div>
                                                                {a.result && (
                                                                    <p className="text-xs text-muted-foreground">{a.result}</p>
                                                                )}
                                                            </motion.div>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </motion.div>
        </div>
    )
}
