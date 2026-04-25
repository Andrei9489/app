import { useRef, useEffect } from 'react'

const PARTICLE_COUNT = 2500
const MOUSE_INFLUENCE = 150

const BASE_COLORS = ['#22d3ee', '#0ea5e9', '#f59e0b']

function rnd(m: number) {
  return Math.random() * m
}

function noise(x: number, y: number, t: number) {
  return Math.sin(x * 0.01 + t) * Math.cos(y * 0.01 + t) + Math.sin(x * 0.02 - t) * 0.5
}

class Color {
  r: number
  g: number
  b: number
  base: string

  constructor() {
    this.r = 0
    this.g = 0
    this.b = 0
    this.base = BASE_COLORS[0]
    this.randomize()
  }

  randomize() {
    this.base = BASE_COLORS[Math.floor(Math.random() * BASE_COLORS.length)]
    const hex = this.base.replace('#', '')
    this.r = parseInt(hex.substring(0, 2), 16)
    this.g = parseInt(hex.substring(2, 4), 16)
    this.b = parseInt(hex.substring(4, 6), 16)
  }

  toString() {
    return `rgba(${this.r},${this.g},${this.b},`
  }
}

class Particle {
  x = 0
  y = 0
  vx = 0
  vy = 0
  angle = 0
  radius = 0
  life = 1
  decay = 0.01
  size = 1
  color: Color
  trail: { x: number; y: number }[] = []
  maxTrail = 5
  w: number
  h: number

  constructor(w: number, h: number) {
    this.w = w
    this.h = h
    this.color = new Color()
    this.init(true)
  }

  init(randomPos: boolean) {
    this.angle = rnd(Math.PI * 2)
    if (randomPos) {
      this.radius = rnd(Math.min(this.w, this.h) * 0.4)
      this.x = this.w / 2 + Math.cos(this.angle) * this.radius
      this.y = this.h / 2 + Math.sin(this.angle) * this.radius
    } else {
      this.x = this.w / 2
      this.y = this.h / 2
      this.radius = 0
    }
    this.vx = 0
    this.vy = 0
    this.life = 1
    this.decay = 0.002 + rnd(0.008)
    this.size = 0.5 + rnd(1.5)
    this.color.randomize()
    this.maxTrail = 5 + Math.floor(rnd(5))
  }

  update(time: number, ax: number, ay: number, mouse: { x: number; y: number }) {
    const nx = noise(this.x, this.y, time) * 2
    const ny = noise(this.y, this.x, time) * 2

    const dx = ax - this.x
    const dy = ay - this.y
    const d = Math.sqrt(dx * dx + dy * dy)
    const g = d > 0 ? 500 / d : 0

    if (d > 0) {
      this.vx += (dx / d) * g * 0.01 + nx * 0.1
      this.vy += (dy / d) * g * 0.01 + ny * 0.1
    } else {
      this.vx += nx * 0.1
      this.vy += ny * 0.1
    }

    this.vx *= 0.95
    this.vy *= 0.95

    const mdx = mouse.x - this.x
    const mdy = mouse.y - this.y
    const md = Math.sqrt(mdx * mdx + mdy * mdy)

    if (md < MOUSE_INFLUENCE && md > 0) {
      const mf = (1 - md / MOUSE_INFLUENCE) * 2
      this.vx += (-mdx / md) * mf
      this.vy += (-mdy / md) * mf
    }

    const speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy)
    const maxSpeed = 8
    if (speed > maxSpeed) {
      this.vx = (this.vx / speed) * maxSpeed
      this.vy = (this.vy / speed) * maxSpeed
    }

    this.trail.push({ x: this.x, y: this.y })
    if (this.trail.length > this.maxTrail) {
      this.trail.shift()
    }

    this.x += this.vx
    this.y += this.vy
    this.life -= this.decay

    if (this.x < 0 || this.x > this.w || this.y < 0 || this.y > this.h || this.life <= 0) {
      this.init(false)
    }
  }

  draw(ctx: CanvasRenderingContext2D) {
    if (this.life <= 0) return

    const alpha = this.life * 0.6

    if (this.trail.length >= 2) {
      ctx.beginPath()
      ctx.moveTo(this.trail[0].x, this.trail[0].y)
      for (let i = 1; i < this.trail.length; i++) {
        ctx.lineTo(this.trail[i].x, this.trail[i].y)
      }
      ctx.strokeStyle = this.color.toString() + Math.floor(alpha * 0.5 * 255).toString(16).padStart(2, '0') + ')'
      ctx.lineWidth = this.size * 0.5
      ctx.stroke()
    }

    ctx.beginPath()
    ctx.fillStyle = this.color.toString() + Math.floor(alpha * 255).toString(16).padStart(2, '0') + ')'
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2)
    ctx.fill()
  }
}

export default function VortexCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = 0
    let height = 0
    let particles: Particle[] = []
    let attractor = { x: 0, y: 0 }
    let mouse = { x: -9999, y: -9999 }
    let animationId = 0

    function resize() {
      const rect = canvas!.parentElement?.getBoundingClientRect()
      if (!rect) return
      width = rect.width
      height = rect.height
      canvas!.width = width
      canvas!.height = height
      attractor = { x: width / 2, y: height / 2 }
    }

    resize()
    window.addEventListener('resize', resize)

    particles = Array.from({ length: PARTICLE_COUNT }, () => new Particle(width, height))
    particles[0] = new Particle(width, height)
    particles[0].init(true)
    particles[0].size = 6

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas!.getBoundingClientRect()
      mouse.x = e.clientX - rect.left
      mouse.y = e.clientY - rect.top
    }

    const handleTouchMove = (e: TouchEvent) => {
      e.preventDefault()
      const rect = canvas!.getBoundingClientRect()
      const touch = e.touches[0]
      if (touch) {
        mouse.x = touch.clientX - rect.left
        mouse.y = touch.clientY - rect.top
      }
    }

    const handleMouseLeave = () => {
      mouse = { x: -9999, y: -9999 }
    }

    const handleTouchEnd = () => {
      mouse = { x: -9999, y: -9999 }
    }

    canvas.addEventListener('mousemove', handleMouseMove)
    canvas.addEventListener('touchmove', handleTouchMove, { passive: true })
    canvas.addEventListener('mouseleave', handleMouseLeave)
    canvas.addEventListener('touchend', handleTouchEnd)

    function animate() {
      cancelAnimationFrame(animationId)
      animationId = requestAnimationFrame(animate)

      const time = Date.now() * 0.001

      ctx!.fillStyle = 'rgba(5, 10, 20, 0.2)'
      ctx!.fillRect(0, 0, width, height)

      attractor.x = width / 2 + Math.sin(time * 0.5) * width * 0.1
      attractor.y = height / 2 + Math.cos(time * 0.3) * height * 0.1

      for (let i = 0; i < particles.length; i++) {
        particles[i].update(time, attractor.x, attractor.y, mouse)
      }
      for (let i = 0; i < particles.length; i++) {
        particles[i].draw(ctx!)
      }
    }

    animate()

    return () => {
      cancelAnimationFrame(animationId)
      window.removeEventListener('resize', resize)
      canvas.removeEventListener('mousemove', handleMouseMove)
      canvas.removeEventListener('touchmove', handleTouchMove)
      canvas.removeEventListener('mouseleave', handleMouseLeave)
      canvas.removeEventListener('touchend', handleTouchEnd)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: 0,
      }}
    />
  )
}
