import { Monster } from './types'

export const NPC_MONSTERS: Monster[] = [
  {
    id: 'npc-snapping-turtle',
    name: 'Platinum Snapper',
    description: 'A snapping turtle encased in platinum armor with diamond teeth. Light-speed snap jaw. Water slides off it. Fire can boil it from inside if sustained long enough.',
    flavorText: '"It has been waiting in this lagoon since before your civilization had a word for waiting."',
    size: 'large',
    abilities: [
      { name: 'Diamond Snap', attackElement: 'physical', description: 'A blinding-fast bite from its diamond-hard jaws' },
      { name: 'Shell Slam', attackElement: 'metal', description: 'Charges and slams with its armored shell' },
    ],
    defenses: [
      { name: 'Platinum Shell', protects: ['physical', 'water', 'electric'], vulnerable: ['acid', 'fire'] },
    ],
    stats: { hp: 140, maxHp: 140, damage: 105, mobility: 35, dodge: 20 },
    imageUrl: '/npc/snapper.svg',
    poseUrls: { idle: '/npc/snapper.svg', attack: '/npc/snapper.svg', hurt: '/npc/snapper.svg', death: '/npc/snapper.svg' },
    xp: 120,
    isNpc: true,
  },
  {
    id: 'npc-spark-moth',
    name: 'Voltmoth',
    description: 'A massive moth made of living electricity. Wings discharge bolts. Touch it and you fry.',
    flavorText: '"It was born from a transformer explosion in 1987. Nobody told it to stop."',
    size: 'medium',
    abilities: [
      { name: 'Wing Discharge', attackElement: 'electric', description: 'Fires arcing electricity from wing-tips' },
      { name: 'Static Swarm', attackElement: 'electric', description: 'Surrounds opponent in crackling static' },
    ],
    defenses: [
      { name: 'Living Circuit', protects: ['electric', 'physical'], vulnerable: ['water', 'ice'] },
    ],
    stats: { hp: 100, maxHp: 100, damage: 75, mobility: 55, dodge: 40 },
    imageUrl: '/npc/voltmoth.svg',
    poseUrls: { idle: '/npc/voltmoth.svg', attack: '/npc/voltmoth.svg', hurt: '/npc/voltmoth.svg', death: '/npc/voltmoth.svg' },
    xp: 80,
    isNpc: true,
  },
  {
    id: 'npc-cave-witch',
    name: 'Crystalwitch',
    description: 'A humanoid wrapped in razor crystal growth. Every strike leaves shards embedded. Shatters under acid.',
    flavorText: '"She grew the crystals herself, one molecule per year. She is very patient."',
    size: 'small',
    abilities: [
      { name: 'Shard Volley', attackElement: 'crystal', description: 'Fires razor shards in a spread' },
      { name: 'Crystal Cage', attackElement: 'physical', description: 'Entombs the foe in growing crystal' },
    ],
    defenses: [
      { name: 'Crystal Skin', protects: ['physical', 'fire'], vulnerable: ['acid', 'electric'] },
    ],
    stats: { hp: 75, maxHp: 75, damage: 55, mobility: 75, dodge: 55 },
    imageUrl: '/npc/crystalwitch.svg',
    poseUrls: { idle: '/npc/crystalwitch.svg', attack: '/npc/crystalwitch.svg', hurt: '/npc/crystalwitch.svg', death: '/npc/crystalwitch.svg' },
    xp: 60,
    isNpc: true,
  },
]
