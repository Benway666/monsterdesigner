'use client'
import { useEffect, useState, useRef, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { Monster, BattleTick, AnimationState } from '@/lib/types'
import { simulateBattle } from '@/lib/rules'
import { NPC_MONSTERS } from '@/lib/npc-monsters'
import LifeBar from '@/components/LifeBar'

const TICK_DURATION = 1600 // ms per battle tick

function BattleArenaInner() {
  const searchParams = useSearchParams()
  const router = useRouter()

  const [playerMonster, setPlayerMonster] = useState<Monster | null>(null)
  const [npcMonster, setNpcMonster] = useState<Monster | null>(null)
  const [phase, setPhase] = useState<'loading' | 'intro' | 'fighting' | 'result'>('loading')

  const [playerHp, setPlayerHp] = useState(0)
  const [npcHp, setNpcHp] = useState(0)
  const [playerAnim, setPlayerAnim] = useState<AnimationState>('idle')
  const [npcAnim, setNpcAnim] = useState<AnimationState>('idle')
  const [battleLog, setBattleLog] = useState<string[]>([])
  const [currentTick, setCurrentTick] = useState<BattleTick | null>(null)
  const [winner, setWinner] = useState<string | null>(null)
  const [xpGained, setXpGained] = useState(0)
  const [dmgFloats, setDmgFloats] = useState<{id:number,x:number,y:number,val:number,side:'player'|'npc'}[]>([])

  const tickRef = useRef(0)
  const logRef = useRef<HTMLDivElement>(null)
  const dmgIdRef = useRef(0)

  useEffect(() => {
    const monsterKey = searchParams.get('monsterKey')
    const npcId = searchParams.get('npcId') || 'npc-snapping-turtle'
    if (!monsterKey) { router.push('/'); return }

    const raw = sessionStorage.getItem(monsterKey)
    if (!raw) { router.push('/'); return }

    const player = JSON.parse(raw) as Monster
    const npc = NPC_MONSTERS.find(n => n.id === npcId) || NPC_MONSTERS[0]

    setPlayerMonster(player)
    setNpcMonster(npc)
    setPlayerHp(player.stats.maxHp)
    setNpcHp(npc.stats.maxHp)
    setPhase('intro')
  }, [])

  // Start fight after intro
  useEffect(() => {
    if (phase !== 'intro') return
    const t = setTimeout(() => setPhase('fighting'), 2500)
    return () => clearTimeout(t)
  }, [phase])

  // Run battle ticks
  useEffect(() => {
    if (phase !== 'fighting' || !playerMonster || !npcMonster) return

    const result = simulateBattle(
      { ...playerMonster, stats: { ...playerMonster.stats } },
      { ...npcMonster,    stats: { ...npcMonster.stats    } }
    )

    let currentPlayerHp = playerMonster.stats.maxHp
    let currentNpcHp    = npcMonster.stats.maxHp

    const runTick = (index: number) => {
      if (index >= result.ticks.length) {
        setWinner(result.winnerId)
        setXpGained(result.xpGained)
        setPlayerAnim(result.winnerId === playerMonster.id ? 'victory' : 'death')
        setNpcAnim(result.winnerId === npcMonster.id ? 'victory' : 'death')
        setTimeout(() => setPhase('result'), 1500)
        return
      }

      const tick = result.ticks[index]
      setCurrentTick(tick)
      setBattleLog(prev => [...prev, tick.message])

      const isPlayerAttacking = tick.attackerId === playerMonster.id
      setPlayerAnim(isPlayerAttacking ? 'attack' : tick.defenderAnimation === 'death' ? 'death' : tick.defenderAnimation === 'hurt' && !isPlayerAttacking ? 'hurt' : 'idle')
      setNpcAnim(!isPlayerAttacking ? 'attack' : tick.defenderAnimation === 'death' ? 'death' : tick.defenderAnimation === 'hurt' && isPlayerAttacking ? 'hurt' : 'idle')

      // Update HPs
      if (isPlayerAttacking) {
        currentNpcHp = tick.defenderHpAfter
        setNpcHp(tick.defenderHpAfter)
        // Damage float on NPC side
        if (tick.damage > 0) {
          const id = dmgIdRef.current++
          setDmgFloats(prev => [...prev, { id, x: 70 + Math.random()*30, y: 40 + Math.random()*20, val: tick.damage, side: 'npc' }])
          setTimeout(() => setDmgFloats(prev => prev.filter(f => f.id !== id)), 1200)
        }
      } else {
        currentPlayerHp = tick.defenderHpAfter
        setPlayerHp(tick.defenderHpAfter)
        if (tick.damage > 0) {
          const id = dmgIdRef.current++
          setDmgFloats(prev => [...prev, { id, x: 70 + Math.random()*30, y: 40 + Math.random()*20, val: tick.damage, side: 'player' }])
          setTimeout(() => setDmgFloats(prev => prev.filter(f => f.id !== id)), 1200)
        }
      }

      // Reset to idle after animation
      setTimeout(() => {
        setPlayerAnim('idle')
        setNpcAnim('idle')
      }, TICK_DURATION * 0.6)

      tickRef.current = window.setTimeout(() => runTick(index + 1), TICK_DURATION)
    }

    const startTimeout = setTimeout(() => runTick(0), 500)
    return () => {
      clearTimeout(startTimeout)
      clearTimeout(tickRef.current)
    }
  }, [phase])

  // Auto-scroll log
  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight
    }
  }, [battleLog])

  const getAnimClass = (state: AnimationState, side: 'player' | 'npc') => {
    if (state === 'idle')    return 'anim-idle'
    if (state === 'attack')  return side === 'player' ? 'anim-attack-r' : 'anim-attack-l'
    if (state === 'hurt')    return 'anim-hurt'
    if (state === 'death')   return 'anim-death'
    if (state === 'victory') return 'anim-victory'
    return 'anim-idle'
  }

  if (phase === 'loading') {
    return (
      <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <span className="font-pixel neon-amber" style={{ fontSize: 12 }}>LOADING...</span>
      </div>
    )
  }

  const isPlayerWinner = winner === playerMonster?.id

  return (
    <div style={{ minHeight: '100vh', background: 'var(--arena-black)', padding: '24px 16px' }}>
      {/* Title */}
      {phase === 'intro' && (
        <div style={{
          position: 'fixed', inset: 0, background: 'var(--arena-black)',
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          zIndex: 100,
        }}>
          <div className="font-pixel neon-red" style={{ fontSize: 28, letterSpacing: 8, animation: 'lifebar-pulse 0.5s infinite alternate' }}>
            FIGHT!
          </div>
          <div style={{ marginTop: 24, fontFamily: 'Share Tech Mono', color: 'var(--text-dim)', fontSize: 16 }}>
            {playerMonster?.name} vs {npcMonster?.name}
          </div>
        </div>
      )}

      {/* Arena */}
      <div style={{ maxWidth: 900, margin: '0 auto' }}>
        {/* Life bars */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: 16, alignItems: 'center', marginBottom: 24 }}>
          <LifeBar hp={playerHp} maxHp={playerMonster?.stats.maxHp || 1} name={playerMonster?.name || ''} />
          <div className="font-pixel" style={{ fontSize: 10, color: 'var(--text-dim)', padding: '0 8px' }}>VS</div>
          <LifeBar hp={npcHp} maxHp={npcMonster?.stats.maxHp || 1} name={npcMonster?.name || ''} align="right" />
        </div>

        {/* Monster display area */}
        <div style={{
          position: 'relative',
          background: 'linear-gradient(180deg, #0d0d1a 0%, #0a0a12 60%, #111122 100%)',
          border: '1px solid #2a2a40',
          borderRadius: 4,
          height: 280,
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          padding: '0 40px 24px',
          overflow: 'hidden',
          marginBottom: 16,
        }}>
          {/* Arena floor line */}
          <div style={{
            position: 'absolute', bottom: 60, left: 0, right: 0, height: 1,
            background: 'linear-gradient(90deg, transparent, var(--neon-amber), transparent)',
            opacity: 0.3,
          }} />
          {/* Arena glow ground */}
          <div style={{
            position: 'absolute', bottom: 0, left: 0, right: 0, height: 80,
            background: 'radial-gradient(ellipse at 50% 100%, rgba(255,184,0,0.08) 0%, transparent 70%)',
          }} />

          {/* Player monster */}
          <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            {dmgFloats.filter(f => f.side === 'player').map(f => (
              <div key={f.id} className="dmg-float font-pixel neon-red" style={{
                position: 'absolute', top: `${f.y}px`, left: '50%', transform: 'translateX(-50%)',
                fontSize: 10, zIndex: 10,
              }}>
                -{f.val}
              </div>
            ))}
            <img
              src={playerMonster?.imageUrl}
              alt={playerMonster?.name}
              className={getAnimClass(playerAnim, 'player')}
              style={{ width: 160, height: 160, imageRendering: 'pixelated', objectFit: 'contain' }}
            />
            <div className="font-pixel" style={{ fontSize: 7, color: 'var(--neon-green)', marginTop: 8 }}>
              YOU
            </div>
          </div>

          {/* vs center glow */}
          <div style={{ color: 'var(--text-dim)', fontFamily: 'Press Start 2P', fontSize: 9, opacity: 0.4 }}>⚡</div>

          {/* NPC monster (flipped) */}
          <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            {dmgFloats.filter(f => f.side === 'npc').map(f => (
              <div key={f.id} className="dmg-float font-pixel neon-amber" style={{
                position: 'absolute', top: `${f.y}px`, left: '50%', transform: 'translateX(-50%)',
                fontSize: 10, zIndex: 10,
              }}>
                -{f.val}
              </div>
            ))}
            <img
              src={npcMonster?.imageUrl}
              alt={npcMonster?.name}
              className={getAnimClass(npcAnim, 'npc')}
              style={{ width: 160, height: 160, imageRendering: 'pixelated', objectFit: 'contain', transform: 'scaleX(-1)' }}
            />
            <div className="font-pixel" style={{ fontSize: 7, color: 'var(--neon-red)', marginTop: 8 }}>
              ENEMY
            </div>
          </div>
        </div>

        {/* Current action */}
        {currentTick && phase === 'fighting' && (
          <div className="arena-panel" style={{ padding: '10px 16px', marginBottom: 12, textAlign: 'center' }}>
            <span style={{
              fontFamily: 'Share Tech Mono', fontSize: 15,
              color: currentTick.effectiveness === 'super' ? 'var(--neon-green)'
                   : currentTick.effectiveness === 'immune' ? 'var(--text-dim)'
                   : currentTick.effectiveness === 'weak' ? 'var(--neon-blue)'
                   : 'var(--text-main)',
            }}>
              {currentTick.message}
            </span>
          </div>
        )}

        {/* Battle log */}
        <div className="arena-panel" style={{ padding: 16 }}>
          <div className="font-pixel" style={{ fontSize: 7, color: 'var(--text-dim)', marginBottom: 8, letterSpacing: 1 }}>
            BATTLE LOG
          </div>
          <div className="battle-log" ref={logRef}>
            {battleLog.map((msg, i) => (
              <div key={i} style={{ color: i === battleLog.length - 1 ? 'var(--text-main)' : 'var(--text-dim)', marginBottom: 2 }}>
                {msg}
              </div>
            ))}
            {battleLog.length === 0 && (
              <div style={{ color: 'var(--text-dim)' }}>Preparing for battle...</div>
            )}
          </div>
        </div>

        {/* Result overlay */}
        {phase === 'result' && (
          <div style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)',
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            zIndex: 200,
          }}>
            <div className={`font-pixel ${isPlayerWinner ? 'neon-green' : 'neon-red'}`}
              style={{ fontSize: 28, letterSpacing: 6, marginBottom: 24,
                animation: 'lifebar-pulse 0.6s infinite alternate' }}>
              {isPlayerWinner ? 'VICTORY!' : 'DEFEATED'}
            </div>

            {isPlayerWinner && (
              <div className="font-pixel neon-amber" style={{ fontSize: 11, marginBottom: 32 }}>
                +{xpGained} XP
              </div>
            )}

            <div style={{ fontFamily: 'Share Tech Mono', color: 'var(--text-dim)', fontSize: 14, marginBottom: 40, textAlign: 'center', maxWidth: 400 }}>
              {isPlayerWinner
                ? `${playerMonster?.name} stands victorious over the smoking ruins of ${npcMonster?.name}.`
                : `${npcMonster?.name} has reduced ${playerMonster?.name} to a cautionary tale.`
              }
            </div>

            <div style={{ display: 'flex', gap: 16 }}>
              <button className="btn-arena btn-arena-green" onClick={() => router.push('/')} style={{ fontSize: 9 }}>
                ← NEW MONSTER
              </button>
              <button className="btn-arena" onClick={() => {
                const monsterKey = searchParams.get('monsterKey')
                const npcId = searchParams.get('npcId')
                // Reset and rematch
                if (playerMonster && npcMonster) {
                  setPlayerHp(playerMonster.stats.maxHp)
                  setNpcHp(npcMonster.stats.maxHp)
                  setPlayerAnim('idle')
                  setNpcAnim('idle')
                  setBattleLog([])
                  setCurrentTick(null)
                  setWinner(null)
                  setPhase('intro')
                }
              }} style={{ fontSize: 9 }}>
                ⟳ REMATCH
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default function ArenaPage() {
  return (
    <Suspense fallback={
      <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <span className="font-pixel neon-amber" style={{ fontSize: 12 }}>LOADING ARENA...</span>
      </div>
    }>
      <BattleArenaInner />
    </Suspense>
  )
}
