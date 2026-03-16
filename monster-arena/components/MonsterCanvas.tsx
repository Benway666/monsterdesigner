'use client'
import { useRef, useEffect, useState, useCallback } from 'react'

interface Props {
  onDrawingChange: (dataUrl: string) => void
}

const COLORS = [
  '#39ff14', '#ff2d55', '#ffb800', '#00d4ff', '#bf5fff',
  '#ffffff', '#888888', '#ff6b35', '#00ffcc', '#ff41b4',
  '#0a0a0f', '#1a1a28',
]

export default function MonsterCanvas({ onDrawingChange }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [drawing, setDrawing] = useState(false)
  const [color, setColor] = useState('#39ff14')
  const [brushSize, setBrushSize] = useState(6)
  const [tool, setTool] = useState<'pen' | 'eraser'>('pen')

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = '#0a0a0f'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    // Subtle grid
    ctx.strokeStyle = '#1a1a28'
    ctx.lineWidth = 0.5
    for (let x = 0; x <= canvas.width; x += 20) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke()
    }
    for (let y = 0; y <= canvas.height; y += 20) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke()
    }
  }, [])

  const getPos = (e: React.MouseEvent | React.TouchEvent, canvas: HTMLCanvasElement) => {
    const rect = canvas.getBoundingClientRect()
    const scaleX = canvas.width / rect.width
    const scaleY = canvas.height / rect.height
    if ('touches' in e) {
      return {
        x: (e.touches[0].clientX - rect.left) * scaleX,
        y: (e.touches[0].clientY - rect.top) * scaleY,
      }
    }
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    }
  }

  const draw = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    if (!drawing) return
    const canvas = canvasRef.current!
    const ctx = canvas.getContext('2d')!
    const pos = getPos(e, canvas)
    ctx.globalCompositeOperation = tool === 'eraser' ? 'destination-out' : 'source-over'
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.arc(pos.x, pos.y, brushSize, 0, Math.PI * 2)
    ctx.fill()
    onDrawingChange(canvas.toDataURL())
  }, [drawing, color, brushSize, tool, onDrawingChange])

  const startDraw = (e: React.MouseEvent | React.TouchEvent) => {
    setDrawing(true)
    draw(e)
  }

  const clearCanvas = () => {
    const canvas = canvasRef.current!
    const ctx = canvas.getContext('2d')!
    ctx.globalCompositeOperation = 'source-over'
    ctx.fillStyle = '#0a0a0f'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.strokeStyle = '#1a1a28'
    ctx.lineWidth = 0.5
    for (let x = 0; x <= canvas.width; x += 20) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke()
    }
    for (let y = 0; y <= canvas.height; y += 20) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke()
    }
    onDrawingChange(canvas.toDataURL())
  }

  return (
    <div className="flex flex-col gap-3">
      {/* Toolbar */}
      <div className="flex items-center gap-3 flex-wrap">
        {/* Colors */}
        <div className="flex gap-1 flex-wrap">
          {COLORS.map(c => (
            <button
              key={c}
              onClick={() => { setColor(c); setTool('pen') }}
              style={{
                background: c,
                width: 22, height: 22,
                border: color === c && tool === 'pen' ? '2px solid white' : '2px solid #333',
                borderRadius: 2,
                cursor: 'pointer',
                boxShadow: color === c && tool === 'pen' ? `0 0 8px ${c}` : 'none',
              }}
            />
          ))}
        </div>
        {/* Brush sizes */}
        <div className="flex gap-1 items-center">
          {[3, 6, 12, 20].map(s => (
            <button
              key={s}
              onClick={() => setBrushSize(s)}
              style={{
                width: 28, height: 28,
                background: brushSize === s ? 'rgba(255,184,0,0.2)' : 'transparent',
                border: `1px solid ${brushSize === s ? '#ffb800' : '#333'}`,
                borderRadius: 2,
                cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}
            >
              <div style={{
                width: s * 0.8 + 4, height: s * 0.8 + 4,
                borderRadius: '50%',
                background: brushSize === s ? '#ffb800' : '#666',
              }} />
            </button>
          ))}
        </div>
        {/* Eraser */}
        <button
          onClick={() => setTool(tool === 'eraser' ? 'pen' : 'eraser')}
          className={`btn-arena ${tool === 'eraser' ? 'btn-arena-red' : ''}`}
          style={{ padding: '6px 12px', fontSize: 8 }}
        >
          {tool === 'eraser' ? '✏️ PEN' : '⌫ ERASE'}
        </button>
        <button onClick={clearCanvas} className="btn-arena" style={{ padding: '6px 12px', fontSize: 8 }}>
          🗑 CLEAR
        </button>
      </div>

      {/* Canvas */}
      <canvas
        ref={canvasRef}
        width={320}
        height={320}
        className="drawing-canvas"
        style={{ width: '100%', maxWidth: 320, touchAction: 'none', imageRendering: 'pixelated' }}
        onMouseDown={startDraw}
        onMouseMove={draw}
        onMouseUp={() => setDrawing(false)}
        onMouseLeave={() => setDrawing(false)}
        onTouchStart={startDraw}
        onTouchMove={draw}
        onTouchEnd={() => setDrawing(false)}
      />
      <p style={{ fontSize: 12, color: 'var(--text-dim)', fontFamily: 'Share Tech Mono' }}>
        Draw your monster. It doesn't need to be pretty. It needs to be deadly.
      </p>
    </div>
  )
}
