'use client'

interface Props {
  hp: number
  maxHp: number
  name: string
  align?: 'left' | 'right'
}

export default function LifeBar({ hp, maxHp, name, align = 'left' }: Props) {
  const pct = Math.max(0, (hp / maxHp) * 100)
  const cls = pct > 50 ? '' : pct > 25 ? 'yellow' : 'red'

  return (
    <div style={{ width: '100%' }}>
      <div style={{
        display: 'flex',
        justifyContent: align === 'right' ? 'flex-end' : 'flex-start',
        marginBottom: 4,
        fontFamily: 'Press Start 2P',
        fontSize: 9,
        color: 'var(--text-main)',
      }}>
        <span>{name}</span>
      </div>
      <div className="lifebar-outer">
        <div
          className={`lifebar-inner ${cls}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <div style={{
        fontFamily: 'Share Tech Mono',
        fontSize: 13,
        color: 'var(--text-dim)',
        textAlign: align,
        marginTop: 2,
      }}>
        {hp} / {maxHp} HP
      </div>
    </div>
  )
}
