export function Logo({ size = 32, isDark = false }: { size?: number; isDark?: boolean }) {
    const fill = isDark ? '#ffffff' : '#030213'
    const accent = isDark ? 'oklch(0.6 0.118 184.704)' : 'oklch(0.398 0.07 227.392)'
    return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="32" cy="32" r="28" stroke={fill} strokeWidth="1.5" opacity="0.15" strokeDasharray="4 2" />
            <circle cx="32" cy="32" r="18" stroke={accent} strokeWidth="2" opacity="0.6" />
            <circle cx="32" cy="32" r="9" fill={fill} opacity="0.9" />
            <circle cx="32" cy="32" r="3.5" fill={isDark ? '#030213' : '#ffffff'} />
            <line x1="32" y1="4" x2="32" y2="14" stroke={fill} strokeWidth="2" strokeLinecap="round" opacity="0.5" />
            <line x1="32" y1="50" x2="32" y2="60" stroke={fill} strokeWidth="2" strokeLinecap="round" opacity="0.5" />
            <line x1="4" y1="32" x2="14" y2="32" stroke={fill} strokeWidth="2" strokeLinecap="round" opacity="0.5" />
            <line x1="50" y1="32" x2="60" y2="32" stroke={fill} strokeWidth="2" strokeLinecap="round" opacity="0.5" />
        </svg>
    )
}

export function LogoText({ compact = false, className = '' }: { compact?: boolean; className?: string }) {
    return (
        <span className={`font-black tracking-tight text-foreground leading-none ${compact ? 'text-lg' : 'text-2xl'} ${className}`}>
            Reti<span style={{ color: 'oklch(0.398 0.07 227.392)' }}>Scan</span>
        </span>
    )
}
