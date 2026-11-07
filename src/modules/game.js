import { SPRITES, PALETTE, drawSprite } from './pixel.js'
import { getLang } from './ui.js'

// Intervalo: plataforma 2D em pixel art. O mundo é medido em "pixels de arte"
// (SCALE px de tela cada); a física roda em quadros de 60 fps, ajustada por dt.
const SCALE = 3
const GRAVITY = 0.24
const JUMP = -4.3
const DOUBLE_JUMP = -3.6
const PLAYER_W = 10
const PLAYER_H = SPRITES.idle.length

const TEXT = {
  start: { pt: 'Espaço, ↑ ou toque para começar', en: 'Space, ↑ or tap to start' },
  over: { pt: 'BugException: você encontrou um bug', en: 'BugException: you found a bug' },
  retry: { pt: 'Espaço, ↑ ou toque para tentar de novo', en: 'Space, ↑ or tap to try again' }
}

const say = (key) => TEXT[key][getLang() === 'en' ? 'en' : 'pt']
const rand = (min, max) => min + Math.random() * (max - min)
// Bit "aleatório" mas fixo por posição: o chão não pisca quando é redesenhado.
const bitAt = (index) => {
  const n = Math.sin(Math.floor(index) * 12.9898) * 43758.5453
  return n - Math.floor(n) < 0.5 ? 0 : 1
}

export function initGame() {
  const canvas = document.querySelector('.game-canvas')
  const scoreEl = document.querySelector('.game-score')
  const bestEl = document.querySelector('.game-best')
  if (!canvas || !scoreEl) return

  const ctx = canvas.getContext('2d')
  let W = 0
  let H = 0
  let ground = 0
  let state = 'idle'
  let rafId = 0
  let last = 0
  let visible = true

  let player
  let entities
  let speed
  let distance
  let nextSpawn
  let score
  let best = 0

  try {
    best = Number(window.localStorage.getItem('game-best')) || 0
  } catch (error) {
    // sem storage: o recorde vale só nesta visita
  }

  const binary = (value) => `0b${value.toString(2)} (${value})`

  const showScore = () => {
    scoreEl.textContent = binary(score)
    if (bestEl) bestEl.textContent = binary(best)
  }

  const reset = () => {
    player = { x: 24, y: ground - PLAYER_H, vy: 0, onGround: true, jumps: 0 }
    entities = []
    speed = 1.4
    distance = 0
    nextSpawn = 80
    score = 0
    showScore()
  }

  const resize = () => {
    const rect = canvas.getBoundingClientRect()
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    W = Math.floor(rect.width / SCALE)
    H = Math.floor(rect.height / SCALE)
    canvas.width = Math.round(rect.width * dpr)
    canvas.height = Math.round(rect.height * dpr)
    ctx.setTransform(SCALE * dpr, 0, 0, SCALE * dpr, 0, 0)
    ctx.imageSmoothingEnabled = false
    ground = H - 9
    if (player && player.onGround) player.y = ground - PLAYER_H
  }

  const spawn = () => {
    const x = W + 8
    const roll = Math.random()

    if (roll < 0.45) {
      entities.push({ type: 'bug', x, y: ground - 6, w: 8, h: 6 })
    } else if (roll < 0.8) {
      const w = Math.round(rand(26, 44))
      const y = ground - Math.round(rand(20, 30))
      entities.push({ type: 'platform', x, y, w, h: 4 })
      for (let i = 4; i < w - 4; i += 9) {
        entities.push({ type: 'bit', x: x + i, y: y - 10, w: 5, h: 7, v: bitAt(i + distance) })
      }
      if (Math.random() < 0.5) entities.push({ type: 'bug', x: x + w / 2, y: ground - 6, w: 8, h: 6 })
    } else {
      for (let i = 0; i < 4; i += 1) {
        const arc = Math.sin((i / 3) * Math.PI) * 14
        entities.push({ type: 'bit', x: x + i * 9, y: ground - 12 - arc, w: 5, h: 7, v: bitAt(i + distance) })
      }
    }

    nextSpawn = rand(70, 150) * (1 + speed * 0.15)
  }

  const overlap = (a, b) =>
    a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y

  const jump = () => {
    if (state !== 'running') {
      reset()
      state = 'running'
      start()
      return
    }
    if (player.onGround) {
      player.vy = JUMP
      player.onGround = false
      player.jumps = 1
    } else if (player.jumps < 2) {
      player.vy = DOUBLE_JUMP
      player.jumps = 2
    }
  }

  const gameOver = () => {
    state = 'over'
    if (score > best) {
      best = score
      try {
        window.localStorage.setItem('game-best', String(best))
      } catch (error) {
        // sem storage
      }
    }
    showScore()
  }

  const update = (dt) => {
    const move = speed * dt
    distance += move
    speed = Math.min(3.2, speed + 0.0007 * dt)
    nextSpawn -= move
    if (nextSpawn <= 0) spawn()

    const prevBottom = player.y + PLAYER_H
    player.vy += GRAVITY * dt
    player.y += player.vy * dt

    const box = { x: player.x + 1, y: player.y, w: PLAYER_W - 2, h: PLAYER_H }
    let landed = false

    if (player.y + PLAYER_H >= ground) {
      player.y = ground - PLAYER_H
      landed = true
    }

    for (const entity of entities) {
      entity.x -= move
      if (entity.type === 'platform' && player.vy >= 0) {
        const over = box.x + box.w > entity.x && box.x < entity.x + entity.w
        if (over && prevBottom <= entity.y + 1 && player.y + PLAYER_H >= entity.y) {
          player.y = entity.y - PLAYER_H
          landed = true
        }
      }
    }

    if (landed) {
      player.vy = 0
      player.onGround = true
      player.jumps = 0
    } else {
      player.onGround = false
    }

    box.y = player.y

    for (const entity of entities) {
      if (entity.gone || !overlap(box, entity)) continue

      if (entity.type === 'bit') {
        entity.gone = true
        score += 1
        showScore()
      } else if (entity.type === 'bug' && !entity.dead) {
        // Caiu por cima: esmaga o bug. De lado: fim de jogo.
        if (player.vy > 0 && prevBottom <= entity.y + 3) {
          entity.dead = true
          player.vy = -3.2
          player.jumps = 1
          score += 5
          showScore()
        } else {
          gameOver()
          return
        }
      }
    }

    entities = entities.filter((entity) => entity.x + (entity.w || 0) > -10 && !entity.gone)
  }

  const drawText = (text, y, color) => {
    ctx.save()
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    const dpr = canvas.width / (W * SCALE || 1)
    ctx.font = `${Math.round(12 * dpr)}px 'JetBrains Mono Variable', monospace`
    ctx.fillStyle = color
    ctx.textAlign = 'center'
    ctx.fillText(text, canvas.width / 2, y * SCALE * dpr)
    ctx.restore()
  }

  const render = () => {
    ctx.clearRect(0, 0, W, H)

    // Fundo: colunas de bits bem apagadas, em paralaxe lenta.
    ctx.globalAlpha = 0.12
    const far = distance * 0.25
    for (let col = -1; col < W / 12 + 1; col += 1) {
      const index = col + Math.floor(far / 12)
      const sx = col * 12 - (far % 12)
      for (let row = 0; row < 3; row += 1) {
        drawSprite(ctx, SPRITES[bitAt(index * 7 + row)], sx, 6 + row * 10 + (index % 3) * 4, { color: PALETTE.d })
      }
    }
    ctx.globalAlpha = 1

    // Chão de bits.
    ctx.fillStyle = PALETTE.g
    ctx.fillRect(0, ground, W, 1)
    for (let col = -1; col < W / 7 + 1; col += 1) {
      const index = col + Math.floor(distance / 7)
      drawSprite(ctx, SPRITES[bitAt(index)], col * 7 - (distance % 7), ground + 2, { color: PALETTE.d })
    }

    for (const entity of entities) {
      if (entity.type === 'platform') {
        ctx.fillStyle = PALETTE.g
        ctx.fillRect(Math.round(entity.x), entity.y, entity.w, 1)
        ctx.fillStyle = PALETTE.d
        ctx.fillRect(Math.round(entity.x), entity.y + 1, entity.w, 3)
      } else if (entity.type === 'bit') {
        drawSprite(ctx, SPRITES[entity.v], entity.x, entity.y + Math.sin((distance + entity.x) / 8))
      } else if (entity.type === 'bug') {
        drawSprite(ctx, entity.dead ? SPRITES.bugDead : SPRITES.bug, entity.x, entity.y)
      }
    }

    let sprite = SPRITES.idle
    if (state === 'running') {
      sprite = !player.onGround ? SPRITES.jump : Math.floor(distance / 6) % 2 ? SPRITES.run1 : SPRITES.run2
    }
    drawSprite(ctx, sprite, player.x, player.y)

    if (state === 'idle') drawText(say('start'), H * 0.42, PALETTE.g)
    if (state === 'over') {
      drawText(say('over'), H * 0.36, PALETTE.W)
      drawText(say('retry'), H * 0.36 + 7, PALETTE.g)
    }
  }

  const frame = (now) => {
    const dt = Math.min(2.5, (now - last) / (1000 / 60))
    last = now
    update(dt)
    render()
    if (state === 'running' && visible) {
      rafId = requestAnimationFrame(frame)
    } else {
      rafId = 0
    }
  }

  function start() {
    if (rafId) return
    last = performance.now()
    rafId = requestAnimationFrame(frame)
  }

  canvas.addEventListener('pointerdown', (event) => {
    event.preventDefault()
    canvas.focus({ preventScroll: true })
    jump()
  })

  // Só captura o teclado com o jogo em foco, para não roubar a rolagem da página.
  canvas.addEventListener('keydown', (event) => {
    if (event.key !== ' ' && event.key !== 'ArrowUp' && event.key !== 'w') return
    event.preventDefault()
    if (!event.repeat) jump()
  })

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible && state === 'running') start()
    }).observe(canvas)
  }

  window.addEventListener('resize', () => {
    resize()
    if (!rafId) render()
  })
  document.addEventListener('langchange', () => {
    if (!rafId) render()
  })

  resize()
  reset()
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(render)
  render()
}
