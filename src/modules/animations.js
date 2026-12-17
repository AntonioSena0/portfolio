import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { createHeroIntro } from './particles.js'
import { recommendations } from '../data/recommendations.js'
import { pickText, highlightJava, RESUME } from './ui.js'
import { thoughts } from '../data/thoughts.js'
import { initScrollRunner } from './pixel.js'
import { initGame } from './game.js'

gsap.registerPlugin(ScrollTrigger)

export function initAnimations(lenis) {
  initCursor()
  initHero()
  initReveals()
  initHeadings()
  initTilt()
  initAnchors(lenis)
  initToTop(lenis)
  initThoughts()
  initQuote()
  initActiveNav()
  initMagnetic()
  initCopy()
  initRecommendationModal(lenis)
  initResumeModal(lenis)
  initGame()
  initScrollRunner()
  greet()
}

// Pensamento: abas acessíveis (setas, Home/End). Trocar de pensador refaz
// o painel e o código entra linha a linha, como se estivesse sendo digitado.
function initThoughts() {
  const tabs = [...document.querySelectorAll('.thought-tab')]
  const panel = document.getElementById('thought-panel')
  if (!tabs.length || !panel) return

  const quote = panel.querySelector('.thought-quote p')
  const idea = panel.querySelector('.thought-idea')
  const text = panel.querySelector('.thought-text')
  const code = panel.querySelector('.thought-code code')
  let current = 0

  const fill = () => {
    const item = thoughts[current]
    quote.textContent = `“${pickText(item.quote)}”`
    idea.textContent = `${pickText(item.idea)}.`
    text.textContent = pickText(item.bridge)
    code.innerHTML = highlightJava(item.code)
  }

  const select = (index, focus) => {
    current = (index + tabs.length) % tabs.length
    tabs.forEach((tab, i) => {
      const active = i === current
      tab.setAttribute('aria-selected', String(active))
      tab.tabIndex = active ? 0 : -1
    })
    panel.setAttribute('aria-labelledby', tabs[current].id)
    if (focus) tabs[current].focus()

    fill()
    panel.classList.remove('is-typing')
    void panel.offsetWidth
    panel.classList.add('is-typing')
    gsap.fromTo(quote, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' })
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => select(index))
    tab.addEventListener('keydown', (event) => {
      const keys = { ArrowRight: current + 1, ArrowDown: current + 1, ArrowLeft: current - 1, ArrowUp: current - 1, Home: 0, End: tabs.length - 1 }
      if (!(event.key in keys)) return
      event.preventDefault()
      select(keys[event.key], true)
    })
  })

  document.addEventListener('langchange', fill)
  fill()

  // O primeiro código só é "digitado" quando o painel aparece na tela.
  ScrollTrigger.create({
    trigger: panel,
    start: 'top 75%',
    once: true,
    onEnter: () => panel.classList.add('is-typing')
  })
}

// A citação final acende palavra por palavra conforme a rolagem.
function initQuote() {
  document.querySelectorAll('.quote-text').forEach((paragraph) => {
    gsap.fromTo(
      paragraph.querySelectorAll('.w'),
      { opacity: 0.14 },
      {
        opacity: 1,
        stagger: 0.1,
        ease: 'none',
        scrollTrigger: { trigger: '.quote', start: 'top 80%', end: 'center 45%', scrub: true }
      }
    )
  })
}

function initActiveNav() {
  document.querySelectorAll('.nav-links a').forEach((link) => {
    const section = document.querySelector(link.getAttribute('href'))
    if (!section) return
    ScrollTrigger.create({
      trigger: section,
      start: 'top 50%',
      end: 'bottom 50%',
      onToggle: (self) => link.classList.toggle('is-active', self.isActive)
    })
  })
}

// Botões puxados de leve pelo cursor.
function initMagnetic() {
  if (window.matchMedia('(hover: none), (prefers-reduced-motion: reduce)').matches) return

  document.querySelectorAll('.btn, .nav-lang, .to-top, .contact-copy').forEach((element) => {
    element.addEventListener('pointermove', (event) => {
      const rect = element.getBoundingClientRect()
      gsap.to(element, {
        x: (event.clientX - rect.left - rect.width / 2) * 0.25,
        y: (event.clientY - rect.top - rect.height / 2) * 0.35,
        duration: 0.4,
        ease: 'power3.out'
      })
    })
    element.addEventListener('pointerleave', () => {
      gsap.to(element, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1, 0.4)' })
    })
  })
}

function initCopy() {
  document.querySelectorAll('[data-copy]').forEach((button) => {
    button.addEventListener('click', async () => {
      const done = document.documentElement.lang === 'en' ? 'Copied' : 'Copiado'
      try {
        await navigator.clipboard.writeText(button.dataset.copy)
        button.textContent = done
      } catch (error) {
        window.location.href = `mailto:${button.dataset.copy}`
        return
      }
      window.setTimeout(() => {
        button.textContent = document.documentElement.lang === 'en' ? 'Copy' : 'Copiar'
      }, 1800)
    })
  })
}

function greet() {
  console.log(
    '%cΓνῶθι σεαυτόν — conhece-te a ti mesmo.\n%cCódigo deste site: https://github.com/AntonioSena0/portfolio',
    'font: 16px Georgia, serif; color: #f4f4f4',
    'font: 12px monospace; color: #8f8f8f'
  )
}

// Overlay genérico: fundo escuro, painel com animação, fecha por ✕, clique
// fora e Esc — com a rolagem da página travada enquanto está aberto.
function createOverlay(modal, lenis) {
  const panel = modal.querySelector('.modal-panel')
  const backdrop = modal.querySelector('.modal-backdrop')

  let opener = null

  const open = () => {
    opener = document.activeElement
    modal.hidden = false
    document.body.classList.add('is-locked')
    if (lenis) lenis.stop()

    gsap.fromTo(backdrop, { opacity: 0 }, { opacity: 1, duration: 0.35, ease: 'power2.out' })
    gsap.fromTo(
      panel,
      { opacity: 0, y: 26, scale: 0.97 },
      { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: 'power3.out' }
    )
    const closeButton = modal.querySelector('.modal-close')
    if (closeButton) closeButton.focus()
  }

  const close = () => {
    if (modal.hidden) return

    gsap.to(panel, {
      opacity: 0,
      y: 14,
      duration: 0.25,
      ease: 'power2.in',
      onComplete: () => {
        modal.hidden = true
        document.body.classList.remove('is-locked')
        if (lenis) lenis.start()
        if (opener && opener.focus) opener.focus()
      }
    })
    gsap.to(backdrop, { opacity: 0, duration: 0.25, ease: 'power2.in' })
  }

  modal.querySelectorAll('[data-modal-close]').forEach((element) => {
    element.addEventListener('click', close)
  })

  window.addEventListener('keydown', (event) => {
    if (modal.hidden) return
    if (event.key === 'Escape') close()
    if (event.key === 'Tab') {
      const focusable = [...modal.querySelectorAll('button, a[href], [tabindex]:not([tabindex="-1"])')].filter(
        (element) => !element.hidden && element.offsetParent !== null
      )
      if (!focusable.length) return
      event.preventDefault()
      const index = focusable.indexOf(document.activeElement)
      const next = event.shiftKey
        ? index <= 0 ? focusable.length - 1 : index - 1
        : index === -1 || index === focusable.length - 1 ? 0 : index + 1
      focusable[next].focus()
    }
  })

  return { open, close }
}

function initRecommendationModal(lenis) {
  const modal = document.getElementById('recommendation-modal')
  if (!modal) return

  const nameEl = modal.querySelector('.modal-name')
  const roleEl = modal.querySelector('.modal-role')
  const dateEl = modal.querySelector('.modal-date')
  const textEl = modal.querySelector('.modal-text')

  const overlay = createOverlay(modal, lenis)

  document.querySelectorAll('.recommendation-more').forEach((button) => {
    button.addEventListener('click', () => {
      const item = recommendations[Number(button.dataset.index)]
      if (!item) return

      nameEl.textContent = item.name
      roleEl.textContent = pickText(item.role) || ''
      roleEl.hidden = !item.role
      dateEl.textContent = pickText(item.date)
      textEl.textContent = pickText(item.message)

      overlay.open()
    })
  })
}

// “Ver PDF” nunca abre aba do navegador: o visor de PDF traz ferramentas de
// edição. O arquivo é exibido aqui, dentro do overlay, só de leitura — com a
// altura do iframe ajustada à página (carta, 612×792) para sair em tamanho cheio.
function initResumeModal(lenis) {
  const modal = document.getElementById('resume-modal')
  if (!modal) return

  const overlay = createOverlay(modal, lenis)
  const downloadModal = document.getElementById('resume-download-modal')
  const downloadOverlay = downloadModal ? createOverlay(downloadModal, lenis) : null
  const frame = modal.querySelector('.resume-modal-frame iframe')
  const langButtons = [...modal.querySelectorAll('[data-resume-lang]')]
  const pageLang = () => (document.documentElement.lang === 'en' ? 'en' : 'pt')

  const setResumeLang = (next) => {
    const resumeLang = next === 'en' ? 'en' : 'pt'
    langButtons.forEach((button) => {
      const active = button.dataset.resumeLang === resumeLang
      button.classList.toggle('is-active', active)
      button.setAttribute('aria-pressed', String(active))
    })
    if (frame) {
      const src = `${RESUME[resumeLang].pdf}#toolbar=0&navpanes=0`
      if (frame.getAttribute('src') !== src) frame.setAttribute('src', src)
    }
  }

  const fitFrame = () => {
    if (!frame) return
    const width = frame.clientWidth
    if (width) frame.style.height = `${Math.round((width * 792) / 612)}px`
  }

  window.addEventListener('resize', fitFrame)

  langButtons.forEach((button) => {
    button.addEventListener('click', () => setResumeLang(button.dataset.resumeLang))
  })

  document.querySelectorAll('[data-open-resume]').forEach((button) => {
    button.addEventListener('click', () => {
      setResumeLang(pageLang())
      overlay.open()
      fitFrame()
    })
  })

  document.querySelectorAll('[data-open-resume-download]').forEach((button) => {
    button.addEventListener('click', () => {
      if (downloadOverlay) downloadOverlay.open()
    })
  })

  if (downloadModal && downloadOverlay) {
    downloadModal.querySelectorAll('a[download]').forEach((link) => {
      link.addEventListener('click', () => downloadOverlay.close())
    })
  }
}

function initAnchors(lenis) {
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      const href = link.getAttribute('href')
      if (!href) return

      if (href === '#') {
        event.preventDefault()
        lenis.scrollTo(0, { duration: 1.2 })
        return
      }

      const target = document.querySelector(href)
      if (!target) return

      event.preventDefault()
      lenis.scrollTo(target, { offset: -80, duration: 1.3 })
    })
  })
}

function initCursor() {
  const dot = document.getElementById('cursor')
  const glow = document.getElementById('cursor-glow')
  if (!dot || !glow) return

  const pos = { x: window.innerWidth / 2, y: window.innerHeight / 2 }
  const dotPos = { ...pos }

  gsap.set([dot, glow], { xPercent: -50, yPercent: -50 })

  const move = (event) => {
    pos.x = event.clientX
    pos.y = event.clientY
  }

  window.addEventListener('pointermove', move, { passive: true })

  gsap.ticker.add(() => {
    glow.style.transform = `translate(${pos.x}px, ${pos.y}px) translate(-50%, -50%)`

    dotPos.x += (pos.x - dotPos.x) * 0.22
    dotPos.y += (pos.y - dotPos.y) * 0.22
    dot.style.transform = `translate(${dotPos.x}px, ${dotPos.y}px) translate(-50%, -50%)`
  })

  // Sobre algo clicável a bolinha cresce e vira uma lente que desfoca o que
  // está embaixo. O tamanho muda por classe (CSS), porque o transform é do ticker.
  const CLICKABLE = 'a, button, [role="tab"], .game-canvas, .project'
  window.addEventListener('pointerover', (event) => {
    const active = Boolean(event.target.closest && event.target.closest(CLICKABLE))
    if (dot.classList.contains('is-hover') === active) return
    dot.classList.toggle('is-hover', active)
    gsap.to(glow, { opacity: active ? 0.5 : 0.28, duration: 0.5, ease: 'power3.out' })
  })
}

function initHero() {
  const canvas = document.querySelector('.hero-canvas')
  const introEl = document.querySelector('.hero-intro')
  const hero = document.querySelector('.hero')
  if (!canvas || !introEl || !hero) return

  const reveal = () => {
    hero.classList.add('is-photo', 'is-ready')
    introEl.classList.add('is-name', 'is-role', 'is-gone')
  }

  let intro = null

  try {
    intro = createHeroIntro(canvas, {
      onName: () => introEl.classList.add('is-name'),
      onRole: () => introEl.classList.add('is-role'),
      onExplode: () => introEl.classList.add('is-gone'),
      onPhoto: () => {
        hero.classList.add('is-photo')
        hero.classList.add('is-ready')
      }
    })
  } catch (error) {
    reveal()
  }

  window.setTimeout(() => {
    if (!hero.classList.contains('is-ready')) reveal()
  }, 7000)

  const scroll = gsap.timeline({
    scrollTrigger: {
      trigger: '.hero',
      start: 'top top',
      end: '+=90%',
      scrub: 0.5,
      pin: true,
      anticipatePin: 1,
      onUpdate: (self) => {
        hero.classList.toggle('is-scrolled', self.progress > 0.05)
        if (intro && intro.setDisperse) intro.setDisperse(self.progress)
      }
    }
  })

  scroll.to('.hero-copy', { yPercent: -16, ease: 'none' }, 0)
}

function initReveals() {
  const elements = document.querySelectorAll('.section-lead, .about-text > p, .about-card, .project, .thoughts, .recommendation, .contact-list li')

  elements.forEach((element) => {
    gsap.from(element, {
      y: 40,
      opacity: 0,
      duration: 0.9,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: element,
        start: 'top 88%',
        once: true
      }
    })
  })
}

// Títulos sobem de dentro de uma máscara e a régua do cabeçalho se desenha.
function initHeadings() {
  document.querySelectorAll('.section-head').forEach((head) => {
    ScrollTrigger.create({
      trigger: head,
      start: 'top 85%',
      once: true,
      onEnter: () => {
        head.classList.add('is-in')
        decode(head.querySelector('h2'))
      }
    })
  })
}

// O título chega em binário e se decodifica da esquerda para a direita.
function decode(element) {
  if (!element || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const final = element.textContent
  const state = { p: 0 }
  gsap.to(state, {
    p: 1,
    duration: 1.1,
    ease: 'power2.out',
    onUpdate: () => {
      const solved = Math.floor(state.p * final.length)
      element.textContent =
        final.slice(0, solved) +
        [...final.slice(solved)].map((char) => (char === ' ' ? ' ' : Math.random() < 0.5 ? '0' : '1')).join('')
    },
    onComplete: () => {
      element.textContent = final
    }
  })
}

function initTilt() {
  const cards = document.querySelectorAll('.project, .about-card, .recommendation, .contact-list li')

  cards.forEach((card) => {
    const strength = 7

    const onMove = (event) => {
      const rect = card.getBoundingClientRect()
      const relX = (event.clientX - rect.left) / rect.width
      const relY = (event.clientY - rect.top) / rect.height

      card.style.setProperty('--mx', `${relX * 100}%`)
      card.style.setProperty('--my', `${relY * 100}%`)

      gsap.to(card, {
        rotateY: (relX - 0.5) * strength,
        rotateX: (0.5 - relY) * strength,
        transformPerspective: 900,
        duration: 0.4,
        ease: 'power2.out'
      })
    }

    const onLeave = () => {
      gsap.to(card, { rotateX: 0, rotateY: 0, duration: 0.6, ease: 'power3.out' })
    }

    card.addEventListener('pointermove', onMove)
    card.addEventListener('pointerleave', onLeave)
  })
}

function initToTop(lenis) {
  const button = document.getElementById('to-top')
  if (!button) return

  button.addEventListener('click', () => {
    if (lenis) {
      lenis.scrollTo(0, { duration: 1.4 })
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  })

  ScrollTrigger.create({
    start: 300,
    end: 'max',
    onToggle: (self) => {
      gsap.to(button, {
        autoAlpha: self.isActive ? 1 : 0,
        y: self.isActive ? 0 : 16,
        duration: 0.35,
        ease: 'power2.out'
      })
    }
  })
}
