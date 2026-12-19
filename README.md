# Portfólio — Antonio Sena

Site pessoal de Antonio Sena, backend engineer Java.

## Stack do site

- Vite
- JavaScript puro (módulos ES)
- GSAP + ScrollTrigger
- Lenis
- Canvas 2D para a animação de partículas

## Projetos exibidos

| Projeto | Tecnologias |
| --- | --- |
| [Software Architecture](https://github.com/AntonioSena0/software-architecture) | Java, Spring Boot, PostgreSQL, MongoDB, Redis, Nginx, Docker |
| [Lumin](https://github.com/AntonioSena0/Lumin) | Java, Spring, Flutter, Next.js, PostgreSQL, RabbitMQ, Docker |
| [DevUp](https://github.com/AntonioSena0/DevUp) | Java, Docker, PostgreSQL, MySQL, JDBC, Maven |
| [Orbit](https://github.com/AntonioSena0/Orbit) | Java, Spring, TypeScript, Next.js, Docker |
| [Glint](https://github.com/AntonioSena0/Glint) | Laravel, Blade, JavaScript |

## Pensamento

A seção **Pensamento** liga seis filósofos (Sócrates, Platão, Aristóteles, Porfírio, Santo Agostinho e
São Tomás de Aquino) a princípios de programação, com um trecho de Java para cada um. Os textos ficam em
`src/data/thoughts.js`.

## Retrato em partículas

O retrato do topo é desenhado em canvas a partir de `public/media/portrait-crop.jpg`. Depois da
intro, os pontos reagem ao cursor (viram caracteres de código e letras gregas) e um clique manda
uma onda. O loop pausa quando o topo sai da tela.

## Intervalo e pixel art

Um jogo de plataforma em pixel art 1-bit (`src/modules/game.js`): pule ou esmague bugs, junte bits,
placar em binário. Os sprites ficam em `src/modules/pixel.js`, que também desenha o personagem que
corre sobre a barra de leitura no rodapé da tela.

## Indicações

Os depoimentos ficam em `src/data/recommendations.js`, com nome, data e a mensagem recebida.

## Como rodar

```bash
npm install
npm run dev
```

Build de produção:

```bash
npm run build
npm run preview
```

## Contato

- E-mail: antonioneto.developer@gmail.com
- LinkedIn: [antonio-sena-neto](https://www.linkedin.com/in/antonio-sena-neto/)
- GitHub: [AntonioSena0](https://github.com/AntonioSena0)