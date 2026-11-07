// Pixel art 1-bit: cada sprite é uma grade de caracteres, cada caractere uma cor.
// Personagem original: cabelo cacheado, camisa branca — como no retrato.
export const PALETTE = {
  W: '#f4f4f4',
  g: '#8f8f8f',
  d: '#5c5c5c'
}

const HEAD = [
  '..g.gg.g..',
  '.gggggggg.',
  'gggggggggg',
  '.ggWWWWgg.',
  '.gWdWWdWg.',
  '..WWWWWW..',
  '...WWWW...'
]

const BODY = ['..WWWWWW..', '.WWWWWWWW.', '.W.WWWW.W.', '...WWWW...']

export const SPRITES = {
  idle: [...HEAD, ...BODY, '...dddd...', '...d..d...', '...d..d...', '..dd..dd..'],
  run1: [...HEAD, ...BODY, '...dddd...', '..dd..d...', '.dd....d..', '.......dd.'],
  run2: [...HEAD, ...BODY, '...dddd...', '...d.dd...', '...d..dd..', '..dd......'],
  jump: [
    ...HEAD,
    'W..WWWW..W',
    'WWWWWWWWWW',
    '..WWWWWW..',
    '...WWWW...',
    '...WWWW...',
    '..dddddd..',
    '.dd....dd.',
    '..........'
  ],
  bug: ['.g....g.', '..g..g..', '.WWWWWW.', 'WdWWWWdW', '.WWWWWW.', 'W.W..W.W'],
  bugDead: ['........', '........', '........', '........', '.gggggg.', 'gdggggdg'],
  0: ['.WWW.', 'W...W', 'W..WW', 'W.W.W', 'WW..W', 'W...W', '.WWW.'],
  1: ['..W..', '.WW..', '..W..', '..W..', '..W..', '..W..', '.WWW.']
}

export function drawSprite(ctx, rows, x, y, { flip = false, color } = {}) {
  const width = rows[0].length
  for (let row = 0; row < rows.length; row += 1) {
    for (let col = 0; col < width; col += 1) {
      const key = rows[row][flip ? width - 1 - col : col]
      if (key === '.') continue
      ctx.fillStyle = color || PALETTE[key]
      ctx.fillRect(Math.round(x) + col, Math.round(y) + row, 1, 1)
    }
  }
}

// O personagem corre pela barra de leitura no rodapé da tela, na direção da rolagem.
export function initScrollRunner() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  const SCALE = 2
  const canvas = document.createElement('canvas')
  canvas.className = 'scroll-runner'
  canvas.setAttribute('aria-hidden', 'true')
  document.body.appendChild(canvas)

  const ctx = canvas.getContext('2d')
  const spriteW = SPRITES.idle[0].length
  const spriteH = SPRITES.idle.length
  let width = 0
  let x = 0
  let traveled = 0
  let facing = false
  let rafId = 0

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    width = Math.ceil(window.innerWidth / SCALE)
    canvas.width = width * SCALE * dpr
    canvas.height = spriteH * SCALE * dpr
    canvas.style.width = `${width * SCALE}px`
    canvas.style.height = `${spriteH * SCALE}px`
    ctx.setTransform(SCALE * dpr, 0, 0, SCALE * dpr, 0, 0)
  }

  const target = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight
    const progress = max > 0 ? window.scrollY / max : 0
    return progress * (width - spriteW)
  }

  const draw = (sprite) => {
    ctx.clearRect(0, 0, width, spriteH)
    drawSprite(ctx, sprite, x, 0, { flip: facing })
  }

  const tick = () => {
    const dx = target() - x
    if (Math.abs(dx) < 0.3) {
      draw(SPRITES.idle)
      rafId = 0
      return
    }
    const step = dx * 0.12
    x += step
    traveled += Math.abs(step)
    facing = dx < 0
    const running = Math.abs(dx) > 40 ? SPRITES.jump : Math.floor(traveled / 4) % 2 ? SPRITES.run1 : SPRITES.run2
    draw(running)
    rafId = requestAnimationFrame(tick)
  }

  const wake = () => {
    if (!rafId) rafId = requestAnimationFrame(tick)
  }

  resize()
  x = target()
  draw(SPRITES.idle)
  window.addEventListener('scroll', wake, { passive: true })
  window.addEventListener('resize', () => {
    resize()
    wake()
  })
}
