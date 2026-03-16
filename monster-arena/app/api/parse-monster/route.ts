import { NextRequest, NextResponse } from 'next/server'
import Groq from 'groq-sdk'
import { SIZE_STATS } from '@/lib/rules'
import { SizeClass, Monster } from '@/lib/types'
import { generateMonsterSvg, svgToDataUrl } from '@/lib/monster-art'

// Lazy client — avoids crashing the build when key isn't present
let _groq: Groq | null = null
function groq() {
  if (!_groq) _groq = new Groq({ apiKey: process.env.GROQ_API_KEY })
  return _groq
}

export async function POST(req: NextRequest) {
  const { description, size, drawingDataUrl } = await req.json()

  // ─── Parse monster with Groq ─────────────────────────────────────────────
  const parseResponse = await groq().chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    max_tokens: 800,
    response_format: { type: 'json_object' },
    messages: [
      {
        role: 'system',
        content: `You are a monster stats parser for a battle arena game. 
Parse monster descriptions into JSON. Return ONLY valid JSON matching the exact schema — no markdown, no explanation.`,
      },
      {
        role: 'user',
        content: `Parse this monster description:

"${description}"

Return this exact JSON shape:
{
  "name": "creative monster name (2-4 words, evocative)",
  "flavorText": "one dark/funny/dramatic sentence about this creature's origin or nature",
  "abilities": [
    {
      "name": "ability name",
      "attackElement": "ONE of: acid|fire|water|electric|physical|ice|poison|metal|organic|crystal",
      "description": "brief description"
    }
  ],
  "defenses": [
    {
      "name": "defense name",
      "protects": ["list of elements this protects against"],
      "vulnerable": ["list of elements this is weak to"]
    }
  ]
}

Rules:
- Extract 1-3 abilities from the description
- Extract 0-2 defenses (only if the player described them)
- Be creative with the name
- Abilities MUST use the exact element strings listed
- If defenses protect against fire, they're automatically weak to water/ice
- If defenses are metallic, they're weak to acid and electric`,
      },
    ],
  })

  const rawText = parseResponse.choices[0]?.message?.content ?? '{}'

  let parsed
  try {
    parsed = JSON.parse(rawText)
  } catch {
    parsed = {
      name: 'Mystery Beast',
      flavorText: '"Nobody knows where it came from. Nobody wants to find out."',
      abilities: [{ name: 'Wild Attack', attackElement: 'physical', description: 'A chaotic strike' }],
      defenses: [],
    }
  }

  // ─── Build monster object ─────────────────────────────────────────────────
  const sizeClass = (size || 'medium') as SizeClass
  const baseStats = SIZE_STATS[sizeClass]
  const id = `player-${Date.now()}`

  // ─── Generate procedural pixel art ───────────────────────────────────────
  const idleUrl   = svgToDataUrl(generateMonsterSvg(id + '-idle'))
  const attackUrl = svgToDataUrl(generateMonsterSvg(id + '-attack'))
  const hurtUrl   = svgToDataUrl(generateMonsterSvg(id + '-hurt'))
  const deathUrl  = svgToDataUrl(generateMonsterSvg(id + '-death'))

  const monster: Monster = {
    id,
    name: parsed.name || 'Mystery Beast',
    description,
    flavorText: parsed.flavorText || '',
    size: sizeClass,
    abilities: parsed.abilities || [],
    defenses: parsed.defenses || [],
    stats: { ...baseStats },
    imageUrl: idleUrl,
    poseUrls: { idle: idleUrl, attack: attackUrl, hurt: hurtUrl, death: deathUrl },
    drawingDataUrl,
    xp: 0,
  }

  // ─── Optional: Replicate image generation ────────────────────────────────
  const replicateToken = process.env.REPLICATE_API_TOKEN
  if (replicateToken) {
    try {
      const prompt = `pixel art, 8-bit style, ${description}, sprite, black background, 16 colors, retro game monster, front view, idle pose`
      const replicateRes = await fetch('https://api.replicate.com/v1/models/stability-ai/sdxl/predictions', {
        method: 'POST',
        headers: {
          Authorization: `Token ${replicateToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          input: { prompt, negative_prompt: 'realistic, photo, blurry, 3d render', width: 512, height: 512 },
        }),
      })
      if (replicateRes.ok) {
        const pred = await replicateRes.json()
        if (pred.output?.[0]) {
          monster.imageUrl = pred.output[0]
          monster.poseUrls.idle = pred.output[0]
        }
      }
    } catch {
      // Silently fall back to procedural art
    }
  }

  return NextResponse.json({ monster })
}
