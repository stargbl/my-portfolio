<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { Gamepad2, Play, RotateCcw, Trophy } from 'lucide-vue-next'
import type { Lang } from '../data/translations'

const props = defineProps<{
  lang: Lang
}>()

type GameMode = 'catch' | 'runner'

const activeGame = ref<GameMode>('runner')
const canvasRef = ref<HTMLCanvasElement | null>(null)
const gameState = ref<'idle' | 'playing' | 'gameover'>('idle')
const score = ref(0)
const lives = ref(3)
const catchHigh = ref(Number(localStorage.getItem('porto_game_highscore') || '0'))
const runnerHigh = ref(Number(localStorage.getItem('porto_runner_highscore') || '0'))
const isNewHigh = ref(false)

const currentHigh = computed(() =>
  activeGame.value === 'catch' ? catchHigh.value : runnerHigh.value
)

const canvasW = ref(820)
const canvasH = ref(340)

const updateCanvasDimensions = () => {
  if (window.innerWidth < 640) {
    canvasW.value = 420
    canvasH.value = 300
  } else {
    canvasW.value = 820
    canvasH.value = 340
  }
  paddle.y = canvasH.value - 28
  paddle.x = Math.max(8, Math.min(canvasW.value - paddle.w - 8, paddle.x))
}

type FallingItem = {
  x: number
  y: number
  vy: number
  radius: number
  label: string
  color: string
  isBug: boolean
}

type Obstacle = {
  x: number
  w: number
  h: number
  y: number
  label: string
  color: string
}

type Particle = {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  color: string
}

const techPool = [
  { label: 'Vue', color: '#4FC08D' },
  { label: 'Laravel', color: '#FF2D20' },
  { label: 'React', color: '#38BDF8' },
  { label: 'Next', color: '#A855F7' },
  { label: 'Figma', color: '#F24E1E' },
  { label: 'Python', color: '#FACC15' },
]

let rafId: number | null = null
let spawnTimer = 0
let frameCount = 0
let particles: Particle[] = []

// Catch game state
let items: FallingItem[] = []
const paddle = { x: 420 / 2 - 58, w: 108, h: 14, y: 300 - 28 }
const keys = { left: false, right: false }

// Runner game state
const getGroundY = () => canvasH.value - 52
const player = { x: 56, y: 300 - 52 - 40, w: 34, h: 40, vy: 0, onGround: true }
let obstacles: Obstacle[] = []
let runnerSpeed = 5.4
let runnerTickCount = 0

const burst = (x: number, y: number, color: string, count = 10) => {
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.3
    const spd = 1.5 + Math.random() * 2.8
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * spd,
      vy: Math.sin(angle) * spd,
      life: 1,
      color,
    })
  }
}

const stopLoop = () => {
  if (rafId !== null) {
    cancelAnimationFrame(rafId)
    rafId = null
  }
}

const endGame = () => {
  gameState.value = 'gameover'
  stopLoop()
  if (activeGame.value === 'catch') {
    if (score.value > catchHigh.value) {
      catchHigh.value = score.value
      localStorage.setItem('porto_game_highscore', String(score.value))
      isNewHigh.value = true
    }
  } else {
    if (score.value > runnerHigh.value) {
      runnerHigh.value = score.value
      localStorage.setItem('porto_runner_highscore', String(score.value))
      isNewHigh.value = true
    }
  }
}

const drawBackground = (ctx: CanvasRenderingContext2D, isDark: boolean) => {
  const W = canvasW.value
  const H = canvasH.value
  ctx.clearRect(0, 0, W, H)
  ctx.fillStyle = isDark ? '#070E1E' : '#F8FAFC'
  ctx.fillRect(0, 0, W, H)

  ctx.strokeStyle = isDark ? 'rgba(148,163,184,0.06)' : 'rgba(100,116,139,0.08)'
  ctx.lineWidth = 1
  for (let gx = 0; gx < W; gx += 40) {
    ctx.beginPath()
    ctx.moveTo(gx, 0)
    ctx.lineTo(gx, H)
    ctx.stroke()
  }
  for (let gy = 0; gy < H; gy += 40) {
    ctx.beginPath()
    ctx.moveTo(0, gy)
    ctx.lineTo(W, gy)
    ctx.stroke()
  }
}

const drawParticles = (ctx: CanvasRenderingContext2D) => {
  particles = particles.filter((p) => p.life > 0.04)
  for (const p of particles) {
    p.x += p.vx
    p.y += p.vy
    p.life *= 0.9
    ctx.globalAlpha = p.life
    ctx.fillStyle = p.color
    ctx.beginPath()
    ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.globalAlpha = 1
}

const drawCatchFrame = () => {
  const canvas = canvasRef.value
  if (!canvas) return
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const isDark = document.documentElement.classList.contains('dark')

  drawBackground(ctx, isDark)
  drawParticles(ctx)

  for (const item of items) {
    ctx.save()
    ctx.shadowColor = item.color
    ctx.shadowBlur = 12
    ctx.fillStyle = item.isBug ? 'rgba(239,68,68,0.18)' : isDark ? 'rgba(15,23,42,0.9)' : '#FFFFFF'
    ctx.strokeStyle = item.color
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.arc(item.x, item.y, item.radius, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
    ctx.restore()

    ctx.fillStyle = item.isBug ? '#FCA5A5' : isDark ? '#F8FAFC' : '#0F172A'
    ctx.font = 'bold 11px system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(item.label, item.x, item.y)
  }

  const grad = ctx.createLinearGradient(paddle.x, paddle.y, paddle.x + paddle.w, paddle.y)
  grad.addColorStop(0, '#0EA5E9')
  grad.addColorStop(1, '#10B981')
  ctx.save()
  ctx.shadowColor = 'rgba(14,165,233,0.45)'
  ctx.shadowBlur = 14
  ctx.fillStyle = grad
  ctx.beginPath()
  ctx.roundRect(paddle.x, paddle.y, paddle.w, paddle.h, 8)
  ctx.fill()
  ctx.restore()
}

const drawRunnerFrame = () => {
  const canvas = canvasRef.value
  if (!canvas) return
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const isDark = document.documentElement.classList.contains('dark')
  const W = canvasW.value
  const groundY = getGroundY()

  drawBackground(ctx, isDark)

  // Ground line & scrolling dashes
  ctx.strokeStyle = isDark ? 'rgba(56,189,248,0.35)' : 'rgba(14,165,233,0.45)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(0, groundY)
  ctx.lineTo(W, groundY)
  ctx.stroke()

  const offset = (runnerTickCount * runnerSpeed) % 48
  ctx.fillStyle = isDark ? 'rgba(148,163,184,0.22)' : 'rgba(100,116,139,0.2)'
  for (let x = -offset; x < W; x += 48) {
    ctx.fillRect(x, groundY + 12, 22, 3)
  }

  drawParticles(ctx)

  // Obstacles (BUG / 404 / 500)
  for (const ob of obstacles) {
    ctx.save()
    ctx.shadowColor = ob.color
    ctx.shadowBlur = 12
    ctx.fillStyle = isDark ? 'rgba(30,41,59,0.95)' : '#FFFFFF'
    ctx.strokeStyle = ob.color
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.roundRect(ob.x, ob.y, ob.w, ob.h, 10)
    ctx.fill()
    ctx.stroke()
    ctx.restore()

    ctx.fillStyle = ob.color
    ctx.font = 'bold 12px system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(ob.label, ob.x + ob.w / 2, ob.y + ob.h / 2)
  }

  // Developer bot character
  ctx.save()
  ctx.shadowColor = 'rgba(14,165,233,0.45)'
  ctx.shadowBlur = 14
  const bodyGrad = ctx.createLinearGradient(player.x, player.y, player.x, player.y + player.h)
  bodyGrad.addColorStop(0, '#38BDF8')
  bodyGrad.addColorStop(1, '#10B981')
  ctx.fillStyle = bodyGrad
  ctx.beginPath()
  ctx.roundRect(player.x, player.y, player.w, player.h - 6, 10)
  ctx.fill()
  ctx.restore()

  // Visor
  ctx.fillStyle = '#0F172A'
  ctx.beginPath()
  ctx.roundRect(player.x + 7, player.y + 9, player.w - 10, 10, 4)
  ctx.fill()

  // Eyes
  ctx.fillStyle = '#67E8F9'
  ctx.beginPath()
  ctx.arc(player.x + 15, player.y + 14, 2, 0, Math.PI * 2)
  ctx.arc(player.x + 24, player.y + 14, 2, 0, Math.PI * 2)
  ctx.fill()

  // Animated legs
  const legOffset = player.onGround && gameState.value === 'playing' ? Math.sin(runnerTickCount * 0.35) * 4 : 0
  ctx.fillStyle = '#0EA5E9'
  ctx.fillRect(player.x + 7, player.y + player.h - 7 + legOffset * 0.4, 7, 7)
  ctx.fillRect(player.x + player.w - 14, player.y + player.h - 7 - legOffset * 0.4, 7, 7)
}

const spawnCatchItem = () => {
  const bugChance = Math.min(0.38, 0.2 + score.value / 600)
  const isBug = Math.random() < bugChance
  const tech = techPool[Math.floor(Math.random() * techPool.length)]!
  const speedBase = 2.2 + Math.min(3.0, score.value / 120)

  items.push({
    x: 34 + Math.random() * (canvasW.value - 68),
    y: -24,
    vy: speedBase + Math.random() * 1.4,
    radius: isBug ? 18 : 20,
    label: isBug ? 'BUG' : tech.label,
    color: isBug ? '#EF4444' : tech.color,
    isBug,
  })
}

const spawnObstacle = () => {
  const groundY = getGroundY()
  const variants = [
    { label: 'BUG', color: '#EF4444', w: 40, h: 38, air: false },
    { label: '404', color: '#F97316', w: 44, h: 46, air: false },
    { label: '500', color: '#EAB308', w: 42, h: 34, air: score.value > 150 && Math.random() > 0.6 },
  ]
  const pick = variants[Math.floor(Math.random() * variants.length)]!
  obstacles.push({
    x: canvasW.value + 20,
    w: pick.w,
    h: pick.h,
    y: pick.air ? groundY - pick.h - 42 : groundY - pick.h,
    label: pick.label,
    color: pick.color,
  })
}

const tickCatch = () => {
  const W = canvasW.value
  const H = canvasH.value
  frameCount++
  if (keys.left) paddle.x -= 8
  if (keys.right) paddle.x += 8
  paddle.x = Math.max(8, Math.min(W - paddle.w - 8, paddle.x))

  spawnTimer++
  const spawnInterval = Math.max(24, 52 - Math.floor(score.value / 25))
  if (spawnTimer >= spawnInterval) {
    spawnCatchItem()
    spawnTimer = 0
  }

  const nextItems: FallingItem[] = []
  for (const item of items) {
    item.y += item.vy
    const hitY = item.y + item.radius >= paddle.y && item.y - item.radius <= paddle.y + paddle.h
    const hitX = item.x + item.radius * 0.6 >= paddle.x && item.x - item.radius * 0.6 <= paddle.x + paddle.w

    if (hitY && hitX) {
      if (item.isBug) {
        lives.value--
        burst(item.x, item.y, '#EF4444')
        if (lives.value <= 0) {
          endGame()
          drawCatchFrame()
          return
        }
      } else {
        score.value += 10
        burst(item.x, item.y, item.color)
      }
      continue
    }

    if (item.y - item.radius <= H + 10) {
      nextItems.push(item)
    }
  }
  items = nextItems
  drawCatchFrame()
}

const tickRunner = () => {
  const groundY = getGroundY()
  runnerTickCount++
  runnerSpeed = (canvasW.value < 500 ? 4.4 : 5.4) + Math.min(4.8, score.value / 95)

  // Gravity & jump physics
  player.vy += 0.68
  player.y += player.vy
  if (player.y >= groundY - player.h) {
    if (!player.onGround) {
      burst(player.x + player.w / 2, groundY, '#38BDF8', 5)
    }
    player.y = groundY - player.h
    player.vy = 0
    player.onGround = true
  }

  if (runnerTickCount % 6 === 0) {
    score.value += 1
  }

  spawnTimer++
  const minGap = Math.max(48, 86 - Math.floor(score.value / 15))
  if (spawnTimer >= minGap && Math.random() < 0.08) {
    spawnObstacle()
    spawnTimer = 0
  }

  const nextObs: Obstacle[] = []
  for (const ob of obstacles) {
    ob.x -= runnerSpeed
    // Forgiving hitbox
    const pad = 6
    const overlapX = player.x + player.w - pad > ob.x + pad && player.x + pad < ob.x + ob.w - pad
    const overlapY = player.y + player.h - pad > ob.y + pad && player.y + pad < ob.y + ob.h - pad
    if (overlapX && overlapY) {
      burst(player.x + player.w / 2, player.y + player.h / 2, '#EF4444', 14)
      endGame()
      drawRunnerFrame()
      return
    }
    if (ob.x + ob.w > -20) {
      nextObs.push(ob)
    }
  }
  obstacles = nextObs
  drawRunnerFrame()
}

const tick = () => {
  if (gameState.value !== 'playing') return
  if (activeGame.value === 'catch') {
    tickCatch()
  } else {
    tickRunner()
  }
  if (gameState.value === 'playing') {
    rafId = requestAnimationFrame(tick)
  }
}

const startGame = () => {
  stopLoop()
  updateCanvasDimensions()
  const groundY = getGroundY()
  score.value = 0
  lives.value = 3
  isNewHigh.value = false
  items = []
  obstacles = []
  particles = []
  spawnTimer = 30
  frameCount = 0
  runnerTickCount = 0
  runnerSpeed = canvasW.value < 500 ? 4.4 : 5.4
  paddle.x = canvasW.value / 2 - paddle.w / 2
  player.x = canvasW.value < 500 ? 48 : 96
  player.y = groundY - player.h
  player.vy = 0
  player.onGround = true
  gameState.value = 'playing'
  rafId = requestAnimationFrame(tick)
}

const jump = () => {
  if (activeGame.value !== 'runner' || gameState.value !== 'playing') return
  if (player.onGround) {
    player.vy = -13.2
    player.onGround = false
    burst(player.x + player.w / 2, getGroundY(), '#10B981', 6)
  }
}

const handleCanvasClick = () => {
  if (activeGame.value === 'runner') {
    jump()
  }
}

const handleMouseMove = (e: MouseEvent) => {
  if (activeGame.value !== 'catch' || gameState.value !== 'playing' || !canvasRef.value) return
  const rect = canvasRef.value.getBoundingClientRect()
  const scaleX = canvasW.value / rect.width
  const mouseX = (e.clientX - rect.left) * scaleX
  paddle.x = Math.max(8, Math.min(canvasW.value - paddle.w - 8, mouseX - paddle.w / 2))
}

const handleTouchMove = (e: TouchEvent) => {
  if (activeGame.value !== 'catch' || gameState.value !== 'playing' || !canvasRef.value) return
  const touch = e.touches[0]
  if (!touch) return
  const rect = canvasRef.value.getBoundingClientRect()
  const scaleX = canvasW.value / rect.width
  const touchX = (touch.clientX - rect.left) * scaleX
  paddle.x = Math.max(8, Math.min(canvasW.value - paddle.w - 8, touchX - paddle.w / 2))
}

const handleTouchStart = (e: TouchEvent) => {
  if (gameState.value !== 'playing') return
  if (activeGame.value === 'runner') {
    e.preventDefault()
    jump()
  } else {
    handleTouchMove(e)
  }
}

const handleKeyDown = (e: KeyboardEvent) => {
  if (activeGame.value === 'catch') {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = true
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = true
  } else if (activeGame.value === 'runner' && gameState.value === 'playing') {
    if (e.code === 'Space' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
      e.preventDefault()
      jump()
    }
  }
}

const handleKeyUp = (e: KeyboardEvent) => {
  if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = false
  if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = false
}

watch(activeGame, () => {
  stopLoop()
  gameState.value = 'idle'
  score.value = 0
  lives.value = 3
  isNewHigh.value = false
  items = []
  obstacles = []
  particles = []
  player.y = getGroundY() - player.h
  player.vy = 0
  player.onGround = true
  if (activeGame.value === 'catch') {
    drawCatchFrame()
  } else {
    drawRunnerFrame()
  }
})

const handleResize = () => {
  if (gameState.value !== 'playing') {
    updateCanvasDimensions()
    player.x = canvasW.value < 500 ? 48 : 96
    player.y = getGroundY() - player.h
    if (activeGame.value === 'catch') {
      drawCatchFrame()
    } else {
      drawRunnerFrame()
    }
  }
}

onMounted(() => {
  updateCanvasDimensions()
  player.x = canvasW.value < 500 ? 48 : 96
  player.y = getGroundY() - player.h
  window.addEventListener('keydown', handleKeyDown)
  window.addEventListener('keyup', handleKeyUp)
  window.addEventListener('resize', handleResize)
  drawRunnerFrame()
})

onBeforeUnmount(() => {
  stopLoop()
  window.removeEventListener('keydown', handleKeyDown)
  window.removeEventListener('keyup', handleKeyUp)
  window.removeEventListener('resize', handleResize)
})
</script>

<template>
  <section
    id="mini-game"
    class="scroll-mt-24 mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 sm:pb-20 sm:pt-10 lg:px-8"
  >
    <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div class="flex flex-1 items-end gap-6">
        <div class="space-y-3">
          <h2 class="text-3xl font-black tracking-tight text-slate-950 dark:text-white sm:text-4xl">
            {{ props.lang === 'id' ? 'Sudut Interaktif' : 'Interactive Corner' }}
          </h2>
        </div>
        <div class="hidden h-px flex-1 bg-gradient-to-r from-slate-300 to-transparent dark:from-white/10 lg:block"></div>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <button
          type="button"
          @click="activeGame = 'runner'"
          class="rounded-full px-4 py-2 text-xs font-semibold transition sm:text-sm"
          :class="
            activeGame === 'runner'
              ? 'bg-slate-950 text-white shadow-md dark:bg-white dark:text-slate-900'
              : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-white/10 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
          "
        >
          Dev Runner
        </button>
        <button
          type="button"
          @click="activeGame = 'catch'"
          class="rounded-full px-4 py-2 text-xs font-semibold transition sm:text-sm"
          :class="
            activeGame === 'catch'
              ? 'bg-slate-950 text-white shadow-md dark:bg-white dark:text-slate-900'
              : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-white/10 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
          "
        >
          Catch Tech Stack
        </button>
        <span class="hidden items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 shadow-xs dark:border-white/10 dark:bg-slate-900 dark:text-slate-300 lg:inline-flex">
          <Gamepad2 class="h-3.5 w-3.5 text-sky-500" />
          {{ props.lang === 'id' ? 'Semua Perangkat' : 'All Devices' }}
        </span>
      </div>
    </div>

    <div class="mt-8 overflow-hidden rounded-[2rem] border border-slate-200 bg-[#F4F7FB] p-4 shadow-[0_20px_60px_-25px_rgba(15,23,42,0.16)] dark:border-white/10 dark:bg-slate-900/80 sm:p-6">
      <div class="mb-4 flex flex-wrap items-center justify-between gap-4">
        <div class="flex flex-wrap items-center gap-2 sm:gap-3">
          <div class="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 dark:border-white/10 dark:bg-slate-950 dark:text-white sm:px-3.5">
            {{ props.lang === 'id' ? 'Skor' : 'Score' }}: <span class="text-sky-600 dark:text-sky-400">{{ score }}</span>
          </div>
          <div
            v-if="activeGame === 'catch'"
            class="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 dark:border-white/10 dark:bg-slate-950 dark:text-white sm:px-3.5"
          >
            {{ props.lang === 'id' ? 'Nyawa' : 'Lives' }}:
            <span class="ml-1 tracking-widest text-rose-500">{{ '♥'.repeat(Math.max(0, lives)) }}{{ '♡'.repeat(Math.max(0, 3 - lives)) }}</span>
          </div>
          <div class="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-700 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300 sm:px-3.5">
            <Trophy class="h-3.5 w-3.5" />
            {{ props.lang === 'id' ? 'Rekor' : 'Best' }}: {{ currentHigh }}
          </div>
        </div>

        <p class="text-xs font-medium text-slate-500 dark:text-slate-400">
          <template v-if="activeGame === 'runner'">
            {{ props.lang === 'id' ? 'Tekan Spasi / ↑ / Ketuk layar untuk melompat' : 'Press Space / ↑ / Tap to jump' }}
          </template>
          <template v-else>
            {{ props.lang === 'id' ? 'Geser layar, Mouse, atau tombol ← → / A D' : 'Drag, Mouse, or ← → / A D keys' }}
          </template>
        </p>
      </div>

      <div class="relative overflow-hidden rounded-2xl border border-slate-200 dark:border-white/10">
        <canvas
          ref="canvasRef"
          :width="canvasW"
          :height="canvasH"
          @mousemove="handleMouseMove"
          @click="handleCanvasClick"
          @touchstart="handleTouchStart"
          @touchmove.prevent="handleTouchMove"
          class="block h-auto w-full touch-none select-none"
          :class="activeGame === 'runner' ? 'cursor-pointer' : 'cursor-crosshair'"
        ></canvas>

        <!-- Idle Overlay -->
        <div
          v-if="gameState === 'idle'"
          class="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/65 p-4 text-center backdrop-blur-[2px] sm:p-6"
        >
          <span class="rounded-full border border-sky-400/30 bg-sky-500/15 px-3 py-0.5 text-[11px] font-semibold text-sky-300 sm:py-1 sm:text-xs">
            {{ activeGame === 'runner' ? 'Dev Runner' : 'Catch the Tech Stack' }}
          </span>
          <h3 class="mt-2 text-lg font-black leading-snug text-white sm:mt-3 sm:text-2xl">
            <template v-if="activeGame === 'runner'">
              {{ props.lang === 'id' ? 'Lompati Bug & Error 404!' : 'Jump Over Bugs & Error 404!' }}
            </template>
            <template v-else>
              {{ props.lang === 'id' ? 'Tangkap Tech Stack & Hindari Bug!' : 'Catch the Tech Stack & Dodge Bugs!' }}
            </template>
          </h3>
          <p class="mt-1.5 max-w-md text-xs text-slate-300 sm:mt-2 sm:text-sm">
            <template v-if="activeGame === 'runner'">
              {{
                props.lang === 'id'
                  ? 'Tekan Spasi, ↑, atau ketuk layar untuk melompati rintangan.'
                  : 'Press Space, ↑, or tap the screen to jump over obstacles.'
              }}
            </template>
            <template v-else>
              {{
                props.lang === 'id'
                  ? 'Tangkap logo teknologi (+10) dan hindari lingkaran merah BUG.'
                  : 'Catch tech badges (+10) and avoid the red BUG orbs.'
              }}
            </template>
          </p>
          <button
            type="button"
            @click="startGame"
            class="mt-3.5 inline-flex items-center gap-2 rounded-full bg-sky-500 px-5 py-2 text-xs font-bold text-white shadow-lg shadow-sky-500/30 transition hover:-translate-y-0.5 hover:bg-sky-400 sm:mt-5 sm:px-6 sm:py-2.5 sm:text-sm"
          >
            <Play class="h-4 w-4 fill-current" />
            {{ props.lang === 'id' ? 'Mulai Main' : 'Start Game' }}
          </button>
        </div>

        <!-- Game Over Overlay -->
        <div
          v-if="gameState === 'gameover'"
          class="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/75 p-4 text-center backdrop-blur-[2px] sm:p-6"
        >
          <span
            v-if="isNewHigh"
            class="mb-1.5 rounded-full bg-amber-400/20 px-3 py-0.5 text-[11px] font-bold text-amber-300 sm:mb-2 sm:text-xs"
          >
            {{ props.lang === 'id' ? 'Rekor Baru!' : 'New High Score!' }}
          </span>
          <h3 class="text-xl font-black text-white sm:text-2xl">
            {{ props.lang === 'id' ? 'Permainan Selesai!' : 'Game Over!' }}
          </h3>
          <p class="mt-1 text-sm font-semibold text-sky-300 sm:text-base">
            {{ props.lang === 'id' ? `Skor Akhir: ${score}` : `Final Score: ${score}` }}
          </p>
          <button
            type="button"
            @click="startGame"
            class="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2 text-xs font-bold text-slate-950 shadow-lg transition hover:-translate-y-0.5 hover:bg-slate-100 sm:mt-5 sm:px-6 sm:py-2.5 sm:text-sm"
          >
            <RotateCcw class="h-4 w-4" />
            {{ props.lang === 'id' ? 'Main Lagi' : 'Play Again' }}
          </button>
        </div>
      </div>
    </div>
  </section>
</template>
