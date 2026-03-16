# 🐉 MONSTER ARENA

> Design your monster. Press RENDER. Watch it fight.

Live at: **bennis.click/monsterdesigner**

---

## Quick Start (local dev)

```bash
npm install
cp .env.local.example .env.local
# Add your GROQ_API_KEY
npm run dev
# → http://localhost:3000/monsterdesigner
```

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `GROQ_API_KEY` | ✅ YES | Monster parser AI (get from console.groq.com — free tier is generous) |
| `REPLICATE_API_TOKEN` | ❌ Optional | AI-generated monster images via Stable Diffusion. Falls back to procedural pixel art if absent. |

---

## Deploying to Hostinger (bennis.click/monsterdesigner)

Hostinger supports Node.js apps. Here's the exact flow:

### 1. Build the standalone output
```bash
npm run build
# Produces .next/standalone/ — this is what you deploy
```

### 2. Copy static assets into standalone
```bash
cp -r .next/static .next/standalone/.next/static
cp -r public .next/standalone/public
```

### 3. Upload to Hostinger
- In hPanel → **Node.js** → Create app
- Set **Entry point**: `server.js`
- Set **Node version**: 18+
- Upload the contents of `.next/standalone/` to your app root
- (Or push to Git and use Hostinger's Git deploy)

### 4. Set environment variables in hPanel
- `GROQ_API_KEY` = your key
- `PORT` = whatever Hostinger assigns (usually auto-handled)
- `NODE_ENV` = production

### 5. Nginx reverse proxy (if needed)
If bennis.click is already serving another site, add this to your Nginx config:

```nginx
location /monsterdesigner {
    proxy_pass http://localhost:YOUR_NODE_PORT;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection 'upgrade';
    proxy_set_header Host $host;
    proxy_cache_bypass $http_upgrade;
}
```

---

## Project Structure

```
app/
  page.tsx              ← Monster creation (draw + describe + size)
  arena/page.tsx        ← Battle arena with animations
  api/parse-monster/    ← Groq API route (description → stats)
  globals.css           ← Arcade aesthetic (scanlines, neon, pixel fonts)

lib/
  rules.ts              ← ⚔️ BATTLE ENGINE — edit this to add rules
  npc-monsters.ts       ← NPC roster — add opponents here
  types.ts              ← TypeScript types
  monster-art.ts        ← Procedural pixel art (no API needed)

components/
  MonsterCanvas.tsx     ← Drawing tool
  LifeBar.tsx           ← Animated HP bar

public/npc/             ← NPC SVG sprites
```

---

## Adding Rules

Open `lib/rules.ts`. The `ELEMENT_MATRIX` is a plain object:

```typescript
acid: { metal: 1.8, crystal: 1.6, organic: 1.2 }
//     ↑ multipliers when acid hits these defense types
```

`>1.5` = super effective · `0.5–0.7` = weak · `<0.3` = immune

---

Built with Next.js 14 · TypeScript · Groq (llama-3.3-70b)
