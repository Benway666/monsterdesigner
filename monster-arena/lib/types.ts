export type ElementType =
  | 'acid' | 'fire' | 'water' | 'electric' | 'physical'
  | 'ice' | 'poison' | 'metal' | 'organic' | 'crystal'

export type SizeClass = 'tiny' | 'small' | 'medium' | 'large' | 'massive'

export type AnimationState = 'idle' | 'attack' | 'hurt' | 'death' | 'victory'

export interface MonsterAbility {
  name: string
  attackElement: ElementType
  description: string
}

export interface MonsterDefense {
  name: string
  protects: ElementType[]
  vulnerable: ElementType[]
}

export interface MonsterStats {
  hp: number
  maxHp: number
  damage: number
  mobility: number
  dodge: number
}

export interface Monster {
  id: string
  name: string
  description: string
  flavorText: string
  size: SizeClass
  abilities: MonsterAbility[]
  defenses: MonsterDefense[]
  stats: MonsterStats
  imageUrl: string        // AI-generated or SVG placeholder
  poseUrls: {
    idle: string
    attack: string
    hurt: string
    death: string
  }
  drawingDataUrl?: string
  xp: number
  isNpc?: boolean
}

export interface BattleTick {
  tick: number
  attackerId: string
  defenderId: string
  damage: number
  effectiveness: 'super' | 'normal' | 'weak' | 'immune'
  elementUsed: ElementType
  abilityName: string
  attackerHpAfter: number
  defenderHpAfter: number
  message: string
  attackerAnimation: AnimationState
  defenderAnimation: AnimationState
}

export interface BattleResult {
  winnerId: string
  ticks: BattleTick[]
  xpGained: number
}
