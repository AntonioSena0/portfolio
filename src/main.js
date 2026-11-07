import './style.css'
import '@fontsource-variable/inter'
import '@fontsource-variable/jetbrains-mono'
import '@fontsource/instrument-serif/400.css'
import '@fontsource/instrument-serif/400-italic.css'

import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

import { renderApp } from './modules/ui.js'
import { initAnimations } from './modules/animations.js'

gsap.registerPlugin(ScrollTrigger)

renderApp()

const lenis = new Lenis({
  duration: 1.1,
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  smoothWheel: true,
  wheelMultiplier: 0.9,
  touchMultiplier: 1.6
})

lenis.on('scroll', ScrollTrigger.update)

gsap.ticker.add((time) => {
  lenis.raf(time * 1000)
})

gsap.ticker.lagSmoothing(0)

// Shift + roda (ou gesto lateral do trackpad) rola na horizontal o bloco que
// tiver rolagem lateral. Roda na captura, antes do Lenis, que engole a roda.
const canScrollX = (element) => {
  const overflow = window.getComputedStyle(element).overflowX
  return (overflow === 'auto' || overflow === 'scroll') && element.scrollWidth > element.clientWidth
}

window.addEventListener(
  'wheel',
  (event) => {
    const horizontal = event.shiftKey ? event.deltaY || event.deltaX : event.deltaX
    if (!horizontal || (!event.shiftKey && Math.abs(event.deltaX) < Math.abs(event.deltaY))) return

    let element = event.target instanceof Element ? event.target : null
    while (element && element !== document.body && !canScrollX(element)) element = element.parentElement
    if (!element || element === document.body) return

    const delta = horizontal * (event.deltaMode === 1 ? 16 : 1)
    const max = element.scrollWidth - element.clientWidth
    const atEdge = (delta < 0 && element.scrollLeft <= 0) || (delta > 0 && element.scrollLeft >= max - 1)
    if (atEdge) return

    event.preventDefault()
    event.stopPropagation()
    element.scrollLeft += delta
  },
  { capture: true, passive: false }
)

initAnimations(lenis)

window.addEventListener('load', () => ScrollTrigger.refresh())
