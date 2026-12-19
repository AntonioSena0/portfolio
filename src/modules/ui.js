import { projects } from '../data/projects.js'
import { thoughts } from '../data/thoughts.js'
import { recommendations } from '../data/recommendations.js'

let lang = 'pt'
try {
  if (window.localStorage.getItem('lang') === 'en') lang = 'en'
} catch (error) {
  // sem storage (modo privado): começa em português
}

export const getLang = () => lang

// Escolhe pt/en de um valor { pt, en } (ou repassa strings simples).
export const pickText = (value) => (value && typeof value === 'object' ? (lang === 'en' && value.en ? value.en : value.pt || value.en) : value)

const esc = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

// Pares de texto/atributos nas duas línguas: applyLang() troca no lugar,
// sem re-render — os listeners das animações continuam valendo.
const t = (pt, en) => `data-i18n-pt="${esc(pt)}" data-i18n-en="${esc(en)}"`
const aria = (pt, en) => `data-aria-pt="${esc(pt)}" data-aria-en="${esc(en)}"`
const alt = (pt, en) => `data-alt-pt="${esc(pt)}" data-alt-en="${esc(en)}"`
const title = (pt, en) => `data-title-pt="${esc(pt)}" data-title-en="${esc(en)}"`

export function applyLang() {
  document.documentElement.lang = lang === 'en' ? 'en' : 'pt-BR'
  document.title =
    lang === 'en'
      ? 'Antonio Sena — Backend Engineer'
      : 'Antonio Sena — Backend Engineer'

  document.querySelectorAll('[data-i18n-pt]').forEach((element) => {
    element.textContent = lang === 'en' ? element.dataset.i18nEn : element.dataset.i18nPt
  })
  document.querySelectorAll('[data-aria-pt]').forEach((element) => {
    element.setAttribute('aria-label', lang === 'en' ? element.dataset.ariaEn : element.dataset.ariaPt)
  })
  document.querySelectorAll('[data-alt-pt]').forEach((element) => {
    element.setAttribute('alt', lang === 'en' ? element.dataset.altEn : element.dataset.altPt)
  })
  document.querySelectorAll('[data-title-pt]').forEach((element) => {
    element.setAttribute('title', lang === 'en' ? element.dataset.titleEn : element.dataset.titlePt)
  })
}

function toggleLang() {
  lang = lang === 'pt' ? 'en' : 'pt'
  try {
    window.localStorage.setItem('lang', lang)
  } catch (error) {
    // sem storage: o estado vale só nesta sessão
  }
  applyLang()
  document.dispatchEvent(new Event('langchange'))
}

const NAV_LINKS = [
  { label: { pt: 'Sobre', en: 'About' }, href: '#sobre' },
  { label: { pt: 'Projetos', en: 'Projects' }, href: '#projetos' },
  { label: { pt: 'Pensamento', en: 'Thought' }, href: '#pensamento' },
  { label: { pt: 'Indicações', en: 'Recommendations' }, href: '#indicacoes' },
  { label: { pt: 'Contato', en: 'Contact' }, href: '#contato' }
]

export const RESUME = {
  pt: {
    pdf: '/docs/resume-pt.pdf',
    docx: '/docs/resume-pt.docx',
    pdfName: 'Curriculo-Antonio-Sena.pdf',
    docxName: 'Curriculo-Antonio-Sena.docx'
  },
  en: {
    pdf: '/docs/resume-en.pdf',
    docx: '/docs/resume-en.docx',
    pdfName: 'Antonio-Sena-Resume.pdf',
    docxName: 'Antonio-Sena-Resume.docx'
  }
}

const ARISTOTLE_QUOTE = {
  pt: 'Porque aprendemos a fazer as coisas fazendo-as: é construindo que nos tornamos construtores, e tocando lira que nos tornamos citaristas.',
  en: 'For we learn a craft by doing the things we do: it is by building that we become builders, and by playing the lyre that we become lyre-players.'
}
const ARISTOTLE_AUTHOR = { pt: 'Aristóteles, Ética a Nicômaco', en: 'Aristotle, Nicomachean Ethics' }

const EMAIL = 'antonioneto.developer@gmail.com'

const SKILLS = [
  { pt: 'Java', en: 'Java' },
  { pt: 'Spring Boot', en: 'Spring Boot' },
  { pt: 'Laravel', en: 'Laravel' },
  { pt: 'PostgreSQL', en: 'PostgreSQL' },
  { pt: 'MySQL', en: 'MySQL' },
  { pt: 'MongoDB', en: 'MongoDB' },
  { pt: 'Redis', en: 'Redis' },
  { pt: 'RabbitMQ', en: 'RabbitMQ' },
  { pt: 'Docker', en: 'Docker' },
  { pt: 'Docker Compose', en: 'Docker Compose' },
  { pt: 'Nginx', en: 'Nginx' },
  { pt: 'REST API', en: 'REST API' },
  { pt: 'Arquitetura de Software', en: 'Software Architecture' },
  { pt: 'Design de Sistemas', en: 'Systems Design' }
]

export function renderApp() {
  const app = document.getElementById('app')
  if (!app) return

  app.innerHTML = `
    <div class="scroll-progress" aria-hidden="true"></div>

    <nav class="nav">
      <div class="nav-inner glass">
        <a href="#top" class="nav-mark">Antonio Sena</a>
        <ul class="nav-links">
          ${NAV_LINKS.map(
            (link) => `<li><a href="${link.href}" ${t(link.label.pt, link.label.en)}>${link.label.pt}</a></li>`
          ).join('')}
        </ul>
        <button class="nav-lang" type="button" data-lang-toggle ${aria('Mudar para inglês', 'Switch to Portuguese')} ${t('EN', 'PT')}>EN</button>
      </div>
    </nav>

    <main id="top">
      ${heroSection()}
      ${aboutSection()}
      ${projectsSection()}
      ${thoughtsSection()}
      ${recommendationsSection()}
      ${contactSection()}
      ${gameSection()}
      ${quoteSection()}
    </main>

    <footer class="footer">
      <p>&copy; ${new Date().getFullYear()} Antonio Sena</p>
      <a class="footer-source" href="https://github.com/AntonioSena0/portfolio" target="_blank" rel="noopener noreferrer" ${t('Ver o código deste site', 'View this site’s source')}>Ver o código deste site</a>
    </footer>

    <button id="to-top" class="to-top glass" type="button" ${aria('Voltar ao topo', 'Back to top')}>
      <span aria-hidden="true">&uarr;</span>
    </button>

    <div class="modal" id="recommendation-modal" hidden>
      <div class="modal-backdrop" data-modal-close></div>
      <div class="modal-panel glass" data-lenis-prevent role="dialog" aria-modal="true" aria-labelledby="modal-name">
        <button class="modal-close" type="button" ${aria('Fechar', 'Close')} data-modal-close>&times;</button>
        <cite class="modal-name" id="modal-name"></cite>
        <p class="recommendation-role modal-role"></p>
        <p class="recommendation-date modal-date"></p>
        <blockquote class="modal-quote">
          <p class="modal-text"></p>
        </blockquote>
      </div>
    </div>

    <div class="modal resume-modal" id="resume-modal" hidden>
      <div class="modal-backdrop" data-modal-close></div>
      <div class="modal-panel modal-panel--doc glass" data-lenis-prevent role="dialog" aria-modal="true" aria-labelledby="resume-modal-name">
        <button class="modal-close" type="button" ${aria('Fechar', 'Close')} data-modal-close>&times;</button>
        <cite class="modal-name" id="resume-modal-name" ${t('Currículo Antonio Sena', 'Antonio Sena — Résumé')}>Currículo Antonio Sena</cite>
        <div class="resume-toolbar">
          <p class="modal-role" ${t('Somente leitura — sem ferramentas de edição.', 'Read-only — no editing tools.')}>Somente leitura — sem ferramentas de edição.</p>
          <div class="resume-langs" role="group" ${aria('Idioma do currículo', 'Résumé language')}>
            <button class="resume-lang" type="button" data-resume-lang="pt" aria-pressed="true" ${aria('Ver currículo em português', 'View résumé in Portuguese')}>PT</button>
            <button class="resume-lang" type="button" data-resume-lang="en" aria-pressed="false" ${aria('Ver currículo em inglês', 'View résumé in English')}>EN</button>
          </div>
        </div>
        <div class="resume-modal-frame">
          <iframe ${title('Currículo de Antonio Sena', "Antonio Sena's résumé")} loading="lazy"></iframe>
        </div>
      </div>
    </div>

    <div class="modal resume-download-modal" id="resume-download-modal" hidden>
      <div class="modal-backdrop" data-modal-close></div>
      <div class="modal-panel modal-panel--download glass" data-lenis-prevent role="dialog" aria-modal="true" aria-labelledby="resume-download-title">
        <button class="modal-close" type="button" ${aria('Fechar', 'Close')} data-modal-close>&times;</button>
        <h3 class="modal-title" id="resume-download-title" ${t('Baixar currículo', 'Download résumé')}>Baixar currículo</h3>
        <p class="modal-sub" ${t('Escolha em qual idioma você quer baixar o currículo.', 'Choose which language you want to download the résumé in.')}>Escolha em qual idioma você quer baixar o currículo.</p>
        <div class="resume-download-options">
          <div class="resume-download-option glass">
            <div>
              <span class="resume-download-lang">Português</span>
              <span class="resume-download-note">PT-BR</span>
            </div>
            <div class="resume-download-links">
              <a class="btn" href="${RESUME.pt.pdf}" download="${RESUME.pt.pdfName}" ${aria('Baixar currículo em português em PDF', 'Download résumé in Portuguese as PDF')}>PDF</a>
              <a class="btn btn-ghost" href="${RESUME.pt.docx}" download="${RESUME.pt.docxName}" ${aria('Baixar currículo em português em DOCX', 'Download résumé in Portuguese as DOCX')}>DOCX</a>
            </div>
          </div>
          <div class="resume-download-option glass">
            <div>
              <span class="resume-download-lang">English</span>
              <span class="resume-download-note">EN</span>
            </div>
            <div class="resume-download-links">
              <a class="btn" href="${RESUME.en.pdf}" download="${RESUME.en.pdfName}" ${aria('Baixar currículo em inglês em PDF', 'Download résumé in English as PDF')}>PDF</a>
              <a class="btn btn-ghost" href="${RESUME.en.docx}" download="${RESUME.en.docxName}" ${aria('Baixar currículo em inglês em DOCX', 'Download résumé in English as DOCX')}>DOCX</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  `

  const langButton = app.querySelector('[data-lang-toggle]')
  if (langButton) langButton.addEventListener('click', toggleLang)

  applyLang()
}

function heroSection() {
  return `
    <section class="hero">
      <canvas class="hero-canvas" aria-hidden="true"></canvas>

      <div class="hero-main">
        <div class="hero-intro">
          <h1 class="hero-name">Antonio Sena</h1>
          <p class="hero-role">Backend Engineer</p>
        </div>
      </div>

      <div class="hero-copy">
        <p class="hero-desc" ${t(
          'Java, Spring Boot, Docker e PostgreSQL. Backend Engineer com foco em arquitetura de software e design de sistemas.',
          'Java, Spring Boot, Docker and PostgreSQL. Backend Engineer focused on software architecture and system design.'
        )}>
          Java, Spring Boot, Docker e PostgreSQL. Backend Engineer com foco em
          arquitetura de software e design de sistemas.
        </p>
        <p class="hero-hint" ${t(
          'Passe o cursor sobre o retrato. Clique para mandar uma onda.',
          'Move your cursor over the portrait. Click to send a wave.'
        )}>Passe o cursor sobre o retrato. Clique para mandar uma onda.</p>
        <ul class="hero-stack">
          <li>Java</li>
          <li>Spring</li>
          <li>Docker</li>
          <li>PostgreSQL</li>
          <li>RabbitMQ</li>
        </ul>
      </div>

      <div class="scroll-hint" aria-hidden="true">
        <span>scroll</span>
        <i></i>
      </div>
    </section>
  `
}

function aboutSection() {
  return `
    <section id="sobre" class="section">
      <header class="section-head">
        <span class="section-num" aria-hidden="true" title="1">001</span>
        <h2 ${t('Sobre', 'About')}>Sobre</h2>
      </header>

      <div class="about">
        <div class="about-text">
          <p class="lead" ${t(
            'Sou Backend Engineer e desenvolvo serviços em Java com Spring Boot. Também trabalho com Laravel e JavaScript quando o projeto pede.',
            'I am a Backend Engineer and build services in Java with Spring Boot. I also work with Laravel and JavaScript when the project calls for it.'
          )}>
            Sou Backend Engineer e desenvolvo serviços em Java com Spring Boot.
            Também trabalho com Laravel e JavaScript quando o projeto pede.
          </p>
          <p ${t(
            'Concluí o curso Técnico em Desenvolvimento de Sistemas na ETEC da Zona Leste e vou ingressar em Análise e Desenvolvimento de Sistemas na FATEC. Meu interesse vai além de fazer o código rodar: quero entender por que uma decisão de projeto é tomada, o que ela custa e quando deixa de valer a pena.',
            'I completed the Systems Development Technician program at ETEC da Zona Leste and I am starting Analysis and Development of Systems at FATEC. My interest goes beyond making code run: I want to understand why a design decision is made, what it costs and when it stops being worth it.'
          )}>
            Concluí o curso Técnico em Desenvolvimento de Sistemas na ETEC da Zona
            Leste e vou ingressar em Análise e Desenvolvimento de Sistemas na FATEC.
            Meu interesse vai além de fazer o código rodar: quero entender por que uma
            decisão de projeto é tomada, o que ela custa e quando deixa de valer a pena.
          </p>
          <p ${t(
            'Arquitetura de software e design de sistemas são áreas que estudo continuamente e aplico em cada projeto, de bancos de dados a mensageria.',
            'Software architecture and system design are fields I study continuously and apply in every project, from databases to messaging.'
          )}>
            Arquitetura de software e design de sistemas são áreas que estudo
            continuamente e aplico em cada projeto, de bancos de dados a mensageria.
          </p>

          <div class="about-actions">
            <button class="btn" type="button" data-open-resume ${t('Ver currículo', 'View résumé')}>Ver currículo</button>
            <button class="btn btn-ghost" type="button" data-open-resume-download ${t('Baixar currículo', 'Download résumé')}>Baixar currículo</button>
          </div>
        </div>

        <aside class="about-card glass">
          <img class="about-photo" src="/media/portrait-crop.jpg" ${alt('Retrato de Antonio Sena', 'Portrait of Antonio Sena')} alt="Retrato de Antonio Sena" loading="lazy">
          <h3>Stack</h3>
          <ul class="skill-list">
            ${SKILLS.map(skill => `<li ${t(skill.pt, skill.en)}>${skill.pt}</li>`).join('')}
          </ul>
          <div class="about-meta">
            <span>FATEC · ADS</span>
            <span>São Paulo, BR</span>
          </div>
        </aside>
      </div>
    </section>
  `
}

function projectsSection() {
  return `
    <section id="projetos" class="section">
      <header class="section-head">
        <span class="section-num" aria-hidden="true" title="2">010</span>
        <h2 ${t('Projetos', 'Projects')}>Projetos</h2>
      </header>

      <ul class="project-list">
        ${projects.map(renderProject).join('')}
      </ul>
    </section>
  `
}

function renderProject(project, index) {
  return `
    <li class="project glass">
      <a class="project-link" href="${project.url}" target="_blank" rel="noopener noreferrer">
        <span class="project-index">${String(index + 1).padStart(2, '0')}</span>
        <div class="project-body">
          <h3 class="project-title">${project.title}</h3>
          <p class="project-desc" ${t(project.description.pt, project.description.en)}>${project.description.pt}</p>
          <ul class="project-tags">
            ${project.tags.map(tag => `<li>${tag}</li>`).join('')}
          </ul>
        </div>
        <span class="project-arrow" aria-hidden="true">&nearr;</span>
      </a>
    </li>
  `
}

function recommendationsSection() {
  return `
    <section id="indicacoes" class="section">
      <header class="section-head">
        <span class="section-num" aria-hidden="true" title="4">100</span>
        <h2 ${t('Indicações', 'Recommendations')}>Indicações</h2>
      </header>

      <ul class="recommendation-list">
        ${recommendations.map(renderRecommendation).join('')}
      </ul>
    </section>
  `
}

function renderRecommendation(item, index) {
  return `
    <li class="recommendation glass">
      <blockquote>
        <p class="recommendation-text" ${t(item.message.pt, item.message.en)}>${item.message.pt}</p>
        <footer class="recommendation-foot">
          <div class="recommendation-who">
            <cite>${item.name}</cite>
            <span class="recommendation-date" ${t(item.date.pt, item.date.en)}>${item.date.pt}</span>
          </div>
          <button class="recommendation-more" type="button" data-index="${index}" ${aria(`Ver indicação completa de ${item.name}`, `Read full recommendation from ${item.name}`)} ${t('Ver mais', 'Read more')}>Ver mais</button>
        </footer>
      </blockquote>
    </li>
  `
}

function contactSection() {
  return `
    <section id="contato" class="section">
      <header class="section-head">
        <span class="section-num" aria-hidden="true" title="5">101</span>
        <h2 ${t('Contato', 'Contact')}>Contato</h2>
      </header>

      <ul class="contact-list">
        <li class="contact-mail">
          <a class="contact-link" href="mailto:${EMAIL}">
            <span class="contact-label" ${t('E-mail', 'Email')}>E-mail</span>
            <span class="contact-value">${EMAIL}</span>
          </a>
          <button class="contact-copy" type="button" data-copy="${EMAIL}" ${t('Copiar', 'Copy')}>Copiar</button>
        </li>
        <li>
          <a class="contact-link" href="https://www.linkedin.com/in/antonio-sena-neto/" target="_blank" rel="noopener noreferrer">
            <span class="contact-label">LinkedIn</span>
            <span class="contact-value">/in/antonio-sena-neto</span>
          </a>
        </li>
        <li>
          <a class="contact-link" href="https://github.com/AntonioSena0" target="_blank" rel="noopener noreferrer">
            <span class="contact-label">GitHub</span>
            <span class="contact-value">@AntonioSena0</span>
          </a>
        </li>
      </ul>
    </section>
  `
}

function quoteSection() {
  return `
    <section class="quote">
      <blockquote class="glass">
        <p class="quote-text" data-only="pt">${words(`“${ARISTOTLE_QUOTE.pt}”`)}</p>
        <p class="quote-text" data-only="en">${words(`“${ARISTOTLE_QUOTE.en}”`)}</p>
        <cite ${t(ARISTOTLE_AUTHOR.pt, ARISTOTLE_AUTHOR.en)}>${ARISTOTLE_AUTHOR.pt}</cite>
      </blockquote>
    </section>
  `
}

const words = (text) => text.split(' ').map((word) => `<span class="w">${esc(word)}</span>`).join(' ')

// Realce mínimo de Java, linha a linha (cada linha entra em sequência).
const JAVA_TOKENS = /(\/\/.*$)|("[^"]*")|(@\w+)|\b(record|class|final|var|new|return|if|int|void|sealed|interface|permits|switch|case|default|public|static|private|throw|enum|extends|abstract)\b|\b([A-Z]\w*)\b/g

export function highlightJava(code) {
  return code
    .split('\n')
    .map((line, index) => {
      let html = ''
      let last = 0
      line.replace(JAVA_TOKENS, (match, comment, string, annotation, keyword, type, offset) => {
        html += esc(line.slice(last, offset))
        const kind = comment ? 'c' : string ? 's' : annotation ? 'a' : keyword ? 'k' : 't'
        html += `<span class="tok-${kind}">${esc(match)}</span>`
        last = offset + match.length
        return match
      })
      html += esc(line.slice(last))
      return `<span class="code-line" style="--i:${index}">${html || ' '}</span>`
    })
    .join('\n')
}

function thoughtsSection() {
  return `
    <section id="pensamento" class="section">
      <header class="section-head">
        <span class="section-num" aria-hidden="true" title="3">011</span>
        <h2 ${t('Pensamento', 'Thought')}>Pensamento</h2>
      </header>

      <p class="section-lead" ${t(
        'Filosofia é o que eu leio quando não estou programando, e quase sempre volto ao código com uma ideia nova. Seis pensadores, seis princípios que uso todo dia. Escolha um.',
        'Philosophy is what I read when I am not programming, and I almost always come back to code with a new idea. Six thinkers, six principles I use every day. Pick one.'
      )}>
        Filosofia é o que eu leio quando não estou programando, e quase sempre volto ao
        código com uma ideia nova. Seis pensadores, seis princípios que uso todo dia. Escolha um.
      </p>

      <div class="thoughts">
        <div class="thought-tabs" role="tablist" ${aria('Pensadores', 'Thinkers')} aria-label="Pensadores">
          ${thoughts
            .map(
              (item, index) => `
            <button class="thought-tab" type="button" role="tab" id="thought-tab-${index}" aria-controls="thought-panel" aria-selected="${index === 0}" tabindex="${index === 0 ? 0 : -1}" data-index="${index}">
              <span class="thought-when" ${t(item.when.pt, item.when.en)}>${item.when.pt}</span>
              <span class="thought-who" ${t(item.who, item.whoEn)}>${item.who}</span>
            </button>`
            )
            .join('')}
        </div>

        <article class="thought-panel glass" id="thought-panel" role="tabpanel" aria-labelledby="thought-tab-0">
          <blockquote class="thought-quote"><p></p></blockquote>
          <p class="thought-bridge"><strong class="thought-idea"></strong> <span class="thought-text"></span></p>
          <pre class="thought-code"><code></code></pre>
        </article>
      </div>
    </section>
  `
}


function gameSection() {
  return `
    <section id="intervalo" class="section">
      <header class="section-head">
        <span class="section-num" aria-hidden="true" title="6">110</span>
        <h2 ${t('Intervalo', 'Break')}>Intervalo</h2>
      </header>

      <p class="section-lead" ${t(
        'Eu gosto de Jogos de plataforma em pixel art, então eu fiz um para cá: pule os bugs ou caia em cima deles, junte bits e veja o placar em binário. Espaço ou ↑ pulam, e dá para pular de novo no ar.',
        'I like pixel-art platformers, so I made one for here: jump over bugs or land on them, collect bits and watch the score in binary. Space or ↑ jumps, and you can jump again in mid-air.'
      )}>
        Eu gosto de Jogos de plataforma em pixel art, então eu fiz um para cá: pule os bugs ou caia em cima deles, junte bits e veja o placar em binário.
        Espaço ou ↑ pulam, e dá para pular de novo no ar.
      </p>

      <div class="game glass">
        <canvas class="game-canvas" tabindex="0" role="img" ${aria(
          'Jogo de plataforma: clique ou pressione Espaço para pular',
          'Platform game: click or press Space to jump'
        )}></canvas>
        <dl class="game-hud">
          <div><dt ${t('Placar', 'Score')}>Placar</dt><dd class="game-score" aria-live="polite">0b0 (0)</dd></div>
          <div><dt ${t('Recorde', 'Best')}>Recorde</dt><dd class="game-best">0b0 (0)</dd></div>
        </dl>
      </div>
    </section>
  `
}
