'use client'
import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import MonsterCanvas from '@/components/MonsterCanvas'
import { Monster, SizeClass } from '@/lib/types'
import { SIZE_STATS } from '@/lib/rules'

const SIZES: { id: SizeClass; label: string; desc: string }[] = [
  { id: 'tiny',    label: 'TINY',    desc: '55HP · 35DMG · 95SPD' },
  { id: 'small',   label: 'SMALL',   desc: '75HP · 55DMG · 75SPD' },
  { id: 'medium',  label: 'MEDIUM',  desc: '100HP · 75DMG · 55SPD' },
  { id: 'large',   label: 'LARGE',   desc: '140HP · 105DMG · 35SPD' },
  { id: 'massive', label: 'MASSIVE', desc: '200HP · 145DMG · 15SPD' },
]

export default function Home() {
  const router = useRouter()
  const [drawingDataUrl, setDrawingDataUrl] = useState('')
  const [description, setDescription] = useState('')
  const [size, setSize] = useState<SizeClass>('medium')
  const [phase, setPhase] = useState<'create' | 'rendering' | 'ready'>('create')
  const [monster, setMonster] = useState<Monster | null>(null)
  const [error, setError] = useState('')

  const handleDrawingChange = useCallback((dataUrl: string) => {
    setDrawingDataUrl(dataUrl)
  }, [])

  const handleRender = async () => {
    if (!description.trim()) {
      setError('Describe your monster first.')
      return
    }
    setError('')
    setPhase('rendering')
    try {
      const res = await fetch('/api/parse-monster', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description, size, drawingDataUrl }),
      })
      const data = await res.json()
      setMonster(data.monster)
      setPhase('ready')
    } catch (e) {
      setError('Something went wrong. Try again.')
      setPhase('create')
    }
  }

  const handleFight = (npcId?: string) => {
    if (!monster) return
    const key = `monster_${Date.now()}`
    sessionStorage.setItem(key, JSON.stringify(monster))
    const params = new URLSearchParams({ monsterKey: key })
    if (npcId) params.set('npcId', npcId)
    router.push(`/arena?${params}`)
  }

  return (
    <main style={{ minHeight: '100vh', background: 'var(--arena-black)', padding: '24px 16px' }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: 40 }}>
        <h1 className="font-pixel neon-amber" style={{ fontSize: 20, letterSpacing: 4, marginBottom: 8 }}>
          MONSTER ARENA
        </h1>
        <p style={{ color: 'var(--text-dim)', fontFamily: 'Share Tech Mono', fontSize: 14 }}>
          Design. Render. Destroy.
        </p>
      </div>

      {phase === 'create' && (
        <div style={{ maxWidth: 900, margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32 }}>
          {/* Left: Canvas */}
          <div>
            <h2 className="font-pixel" style={{ fontSize: 9, color: 'var(--text-dim)', marginBottom: 16, letterSpacing: 2 }}>
              01 · DRAW YOUR MONSTER
            </h2>
            <div className="arena-panel" style={{ padding: 16 }}>
              <MonsterCanvas onDrawingChange={handleDrawingChange} />
            </div>
          </div>

          {/* Right: Description + Size */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <div>
              <h2 className="font-pixel" style={{ fontSize: 9, color: 'var(--text-dim)', marginBottom: 16, letterSpacing: 2 }}>
                02 · DESCRIBE IT
              </h2>
              <div className="arena-panel" style={{ padding: 16 }}>
                <textarea
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder={"A dragon with chainsaw tail segments, acid breath that melts metal, and wings it uses as heat shields against fire attacks..."}
                  style={{
                    width: '100%',
                    height: 140,
                    background: 'var(--arena-dark)',
                    border: '1px solid #2a2a40',
                    borderRadius: 2,
                    color: 'var(--text-main)',
                    fontFamily: 'Share Tech Mono',
                    fontSize: 14,
                    padding: 12,
                    resize: 'vertical',
                    outline: 'none',
                  }}
                  onFocus={e => { e.target.style.borderColor = 'var(--neon-purple)' }}
                  onBlur={e => { e.target.style.borderColor = '#2a2a40' }}
                />
                <p style={{ fontSize: 12, color: 'var(--text-dim)', fontFamily: 'Share Tech Mono', marginTop: 8 }}>
                  Describe attacks, defenses, materials. The more specific, the better the matchups.
                </p>
              </div>
            </div>

            <div>
              <h2 className="font-pixel" style={{ fontSize: 9, color: 'var(--text-dim)', marginBottom: 16, letterSpacing: 2 }}>
                03 · CHOOSE SIZE
              </h2>
              <div className="arena-panel" style={{ padding: 16 }}>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {SIZES.map(s => (
                    <button
                      key={s.id}
                      className={`size-option ${size === s.id ? 'selected' : ''}`}
                      onClick={() => setSize(s.id)}
                    >
                      <div>{s.label}</div>
                      <div style={{ fontSize: 6, marginTop: 4, color: 'var(--text-dim)' }}>{s.desc}</div>
                    </button>
                  ))}
                </div>
                <div style={{ marginTop: 12, fontFamily: 'Share Tech Mono', fontSize: 13, color: 'var(--text-dim)' }}>
                  {size === 'tiny'    && '⚡ Lightning fast. Dies in two hits. Impossible to catch.'}
                  {size === 'small'   && '🐍 Quick and clever. Hit and run. The predator\'s build.'}
                  {size === 'medium'  && '⚖️ Balanced. The reliable choice. The boring choice.'}
                  {size === 'large'   && '🔥 Hits like a freight train. Moves like one too.'}
                  {size === 'massive' && '🏔️ Walking apocalypse. Cannot be dodged. Cannot dodge.'}
                </div>
              </div>
            </div>

            {error && (
              <p style={{ color: 'var(--neon-red)', fontFamily: 'Share Tech Mono', fontSize: 13 }}>
                ⚠ {error}
              </p>
            )}

            <button className="btn-arena btn-arena-green" onClick={handleRender} style={{ width: '100%', padding: 16, fontSize: 11 }}>
              ⚡ RENDER MONSTER
            </button>
          </div>
        </div>
      )}

      {phase === 'rendering' && (
        <div style={{ textAlign: 'center', marginTop: 80 }}>
          <div className="font-pixel neon-purple" style={{ fontSize: 14, letterSpacing: 4, marginBottom: 24 }}>
            RENDERING...
          </div>
          <div style={{ fontFamily: 'Share Tech Mono', color: 'var(--text-dim)', fontSize: 14 }}>
            AI is interpreting your monster&apos;s DNA<br />
            calculating elemental weaknesses<br />
            preparing it for battle...
          </div>
          {/* Spinner */}
          <div style={{ marginTop: 32, display: 'inline-block' }}>
            {['▖','▗','▘','▝'].map((c, i) => (
              <span key={i} className="neon-amber font-pixel" style={{
                fontSize: 24, margin: '0 4px',
                animation: `lifebar-pulse ${0.4 + i * 0.1}s ${i * 0.2}s infinite alternate`,
              }}>{c}</span>
            ))}
          </div>
        </div>
      )}

      {phase === 'ready' && monster && (
        <div style={{ maxWidth: 700, margin: '0 auto' }}>
          <div className="arena-panel-glow" style={{ padding: 32 }}>
            {/* Monster card */}
            <div style={{ display: 'flex', gap: 32, alignItems: 'flex-start' }}>
              {/* Portrait */}
              <div style={{ flexShrink: 0 }}>
                <img
                  src={monster.imageUrl}
                  alt={monster.name}
                  style={{ width: 160, height: 160, imageRendering: 'pixelated', border: '2px solid var(--neon-amber)' }}
                  className="anim-idle"
                />
              </div>

              {/* Info */}
              <div style={{ flex: 1 }}>
                <h2 className="font-pixel neon-amber" style={{ fontSize: 13, marginBottom: 8, lineHeight: 1.4 }}>
                  {monster.name.toUpperCase()}
                </h2>
                <p style={{ fontFamily: 'Share Tech Mono', fontSize: 13, color: 'var(--text-dim)', marginBottom: 16, fontStyle: 'italic' }}>
                  {monster.flavorText}
                </p>

                {/* Stats */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 16 }}>
                  {[
                    ['SIZE', monster.size.toUpperCase()],
                    ['HP', monster.stats.maxHp],
                    ['DAMAGE', monster.stats.damage],
                    ['SPEED', monster.stats.mobility],
                    ['DODGE', `${monster.stats.dodge}%`],
                  ].map(([label, val]) => (
                    <div key={label as string} style={{ fontFamily: 'Share Tech Mono', fontSize: 13 }}>
                      <span style={{ color: 'var(--text-dim)' }}>{label}: </span>
                      <span style={{ color: 'var(--text-main)' }}>{val}</span>
                    </div>
                  ))}
                </div>

                {/* Abilities */}
                <div style={{ marginBottom: 12 }}>
                  <div className="font-pixel" style={{ fontSize: 7, color: 'var(--text-dim)', marginBottom: 6, letterSpacing: 1 }}>ABILITIES</div>
                  {monster.abilities.map((a, i) => (
                    <div key={i} style={{ fontFamily: 'Share Tech Mono', fontSize: 13, color: 'var(--text-main)', marginBottom: 3 }}>
                      ⚔ <span style={{ color: 'var(--neon-amber)' }}>{a.name}</span>
                      <span style={{ color: 'var(--text-dim)' }}> [{a.attackElement}]</span>
                    </div>
                  ))}
                </div>

                {/* Defenses */}
                {monster.defenses.length > 0 && (
                  <div>
                    <div className="font-pixel" style={{ fontSize: 7, color: 'var(--text-dim)', marginBottom: 6, letterSpacing: 1 }}>DEFENSES</div>
                    {monster.defenses.map((d, i) => (
                      <div key={i} style={{ fontFamily: 'Share Tech Mono', fontSize: 13, marginBottom: 3 }}>
                        🛡 <span style={{ color: 'var(--neon-blue)' }}>{d.name}</span>
                        <span style={{ color: 'var(--neon-green)', fontSize: 11 }}> ↑{d.protects.join(',')}</span>
                        <span style={{ color: 'var(--neon-red)', fontSize: 11 }}> ↓{d.vulnerable.join(',')}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Fight options */}
          <div style={{ marginTop: 32 }}>
            <h3 className="font-pixel" style={{ fontSize: 9, color: 'var(--text-dim)', textAlign: 'center', marginBottom: 20, letterSpacing: 2 }}>
              CHOOSE YOUR OPPONENT
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
              {[
                { id: 'npc-snapping-turtle', label: 'PLATINUM SNAPPER', desc: 'Large · Physical+Metal', difficulty: 'MEDIUM' },
                { id: 'npc-spark-moth',      label: 'VOLTMOTH',          desc: 'Medium · Electric',    difficulty: 'MEDIUM' },
                { id: 'npc-cave-witch',      label: 'CRYSTALWITCH',      desc: 'Small · Crystal',      difficulty: 'EASY'   },
              ].map(opp => (
                <button
                  key={opp.id}
                  className="arena-panel"
                  onClick={() => handleFight(opp.id)}
                  style={{
                    padding: 16, cursor: 'pointer', textAlign: 'left',
                    border: '1px solid #2a2a40', transition: 'all 0.15s',
                  }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--neon-red)'; (e.currentTarget as HTMLElement).style.boxShadow = '0 0 12px rgba(255,45,85,0.2)' }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = '#2a2a40'; (e.currentTarget as HTMLElement).style.boxShadow = 'none' }}
                >
                  <div className="font-pixel neon-red" style={{ fontSize: 7, marginBottom: 6 }}>{opp.label}</div>
                  <div style={{ fontFamily: 'Share Tech Mono', fontSize: 12, color: 'var(--text-dim)', marginBottom: 4 }}>{opp.desc}</div>
                  <div style={{ fontFamily: 'Press Start 2P', fontSize: 6, color: opp.difficulty === 'EASY' ? 'var(--neon-green)' : 'var(--neon-amber)' }}>
                    {opp.difficulty}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div style={{ marginTop: 24, textAlign: 'center' }}>
            <button className="btn-arena" onClick={() => { setPhase('create'); setMonster(null) }} style={{ fontSize: 8 }}>
              ← REDESIGN
            </button>
          </div>
        </div>
      )}
    </main>
  )
}
