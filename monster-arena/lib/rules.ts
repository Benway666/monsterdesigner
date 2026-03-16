import { ElementType, SizeClass, Monster, MonsterStats, BattleTick, BattleResult } from './types'

// ─── ELEMENTAL EFFECTIVENESS MATRIX ────────────────────────────────────────
// attack type → defense type → multiplier
export const ELEMENT_MATRIX: Record<ElementType, Partial<Record<ElementType, number>>> = {
  acid:     { metal: 1.8, crystal: 1.6, organic: 1.2, ice: 1.4, poison: 0.5, acid: 0.3 },
  fire:     { organic: 1.5, ice: 2.2, physical: 0.8, metal: 0.7, water: 0.2, fire: 0.2 },
  water:    { fire: 2.0, electric: 0.2, acid: 0.7, ice: 0.5, poison: 1.3, water: 0.4 },
  electric: { water: 2.0, metal: 1.8, organic: 1.2, ice: 1.3, electric: 0.2, crystal: 0.6 },
  physical: { crystal: 0.5, metal: 0.7, organic: 1.2, ice: 1.5, physical: 1.0 },
  ice:      { fire: 0.3, water: 1.4, organic: 1.3, electric: 0.8, ice: 0.3 },
  poison:   { organic: 1.8, crystal: 0.5, metal: 0.6, poison: 0.2, water: 0.9 },
  metal:    { physical: 1.5, fire: 0.6, acid: 0.4, electric: 1.2, metal: 0.7 },
  organic:  { poison: 0.4, water: 1.1, physical: 1.2, organic: 1.0 },
  crystal:  { physical: 1.8, fire: 0.9, acid: 0.4, electric: 0.7, crystal: 0.5 },
}

// ─── SIZE → BASE STATS ──────────────────────────────────────────────────────
export const SIZE_STATS: Record<SizeClass, MonsterStats> = {
  tiny:    { hp: 55,  maxHp: 55,  damage: 35,  mobility: 95, dodge: 75 },
  small:   { hp: 75,  maxHp: 75,  damage: 55,  mobility: 75, dodge: 55 },
  medium:  { hp: 100, maxHp: 100, damage: 75,  mobility: 55, dodge: 40 },
  large:   { hp: 140, maxHp: 140, damage: 105, mobility: 35, dodge: 20 },
  massive: { hp: 200, maxHp: 200, damage: 145, mobility: 15, dodge: 8  },
}

// ─── EFFECTIVENESS LABEL ────────────────────────────────────────────────────
export function getEffectiveness(
  attackElement: ElementType,
  defenseElements: ElementType[]
): { multiplier: number; label: 'super' | 'normal' | 'weak' | 'immune' } {
  let multiplier = 1.0
  for (const def of defenseElements) {
    const m = ELEMENT_MATRIX[attackElement]?.[def]
    if (m !== undefined) multiplier *= m
  }
  multiplier = Math.max(0.1, multiplier)
  const label =
    multiplier >= 1.5 ? 'super'
    : multiplier <= 0.3 ? 'immune'
    : multiplier <= 0.7 ? 'weak'
    : 'normal'
  return { multiplier, label }
}

// ─── BATTLE ENGINE ──────────────────────────────────────────────────────────
export function simulateBattle(monsterA: Monster, monsterB: Monster): BattleResult {
  // Deep clone stats so we mutate freely
  const a = { ...monsterA, stats: { ...monsterA.stats } }
  const b = { ...monsterB, stats: { ...monsterB.stats } }

  const ticks: BattleTick[] = []
  let tickNum = 0
  const MAX_TICKS = 40

  // Collect all defense elements
  const getDefenseElements = (m: typeof a): ElementType[] =>
    m.defenses.flatMap(d => d.protects)

  while (a.stats.hp > 0 && b.stats.hp > 0 && tickNum < MAX_TICKS) {
    tickNum++

    // Initiative: higher mobility goes first, with some randomness
    const aRoll = a.stats.mobility + Math.random() * 30
    const bRoll = b.stats.mobility + Math.random() * 30
    const [attacker, defender] = aRoll >= bRoll ? [a, b] : [b, a]

    // Pick a random ability from attacker
    if (attacker.abilities.length === 0) continue
    const ability = attacker.abilities[Math.floor(Math.random() * attacker.abilities.length)]

    // Dodge check
    const dodgeRoll = Math.random() * 100
    if (dodgeRoll < defender.stats.dodge) {
      ticks.push({
        tick: tickNum,
        attackerId: attacker.id,
        defenderId: defender.id,
        damage: 0,
        effectiveness: 'normal',
        elementUsed: ability.attackElement,
        abilityName: ability.name,
        attackerHpAfter: attacker.stats.hp,
        defenderHpAfter: defender.stats.hp,
        message: `${defender.name} dodges ${attacker.name}'s ${ability.name}!`,
        attackerAnimation: 'attack',
        defenderAnimation: 'idle',
      })
      continue
    }

    // Effectiveness
    const defElements = getDefenseElements(defender)
    const { multiplier, label } = getEffectiveness(ability.attackElement, defElements)

    // Damage calculation
    const baseDamage = attacker.stats.damage * (0.8 + Math.random() * 0.4) // ±20% variance
    const finalDamage = Math.round(baseDamage * multiplier)
    defender.stats.hp = Math.max(0, defender.stats.hp - finalDamage)

    // Message
    const effectMsg =
      label === 'super' ? '⚡ SUPER EFFECTIVE!' :
      label === 'immune' ? '🛡️ barely does anything...' :
      label === 'weak' ? '💨 not very effective...' : ''

    ticks.push({
      tick: tickNum,
      attackerId: attacker.id,
      defenderId: defender.id,
      damage: finalDamage,
      effectiveness: label,
      elementUsed: ability.attackElement,
      abilityName: ability.name,
      attackerHpAfter: attacker.stats.hp,
      defenderHpAfter: defender.stats.hp,
      message: `${attacker.name} uses ${ability.name} → ${finalDamage} dmg! ${effectMsg}`,
      attackerAnimation: 'attack',
      defenderAnimation: defender.stats.hp <= 0 ? 'death' : 'hurt',
    })
  }

  const winnerId = a.stats.hp > 0 ? a.id : b.id
  const loserMaxHp = a.stats.hp > 0 ? b.stats.maxHp : a.stats.maxHp
  const xpGained = Math.round(loserMaxHp * 0.4)

  return { winnerId, ticks, xpGained }
}
