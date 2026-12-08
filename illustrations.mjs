// Inline SVG illustrations. All are decorative (aria-hidden) and share one sticker style:
// ink outline, rounded joins, fills from the site palette (classes defined in styles.css).
const svg = (className, viewBox, body, extra = '') =>
  `<svg class="ill ${className}" viewBox="${viewBox}" aria-hidden="true" focusable="false"${extra}>${body}</svg>`
const spark = (x, y, s = 1, fill = 'fl', cls = '') =>
  `<path class="${fill} ${cls}" transform="translate(${x} ${y}) scale(${s})" d="M0-12C1.5-2 2-1.5 12 0 2 1.5 1.5 2 0 12-1.5 2-2 1.5-12 0-2-1.5-1.5-2 0-12Z"/>`
const planet = (x, y, r, fill) =>
  `<g transform="translate(${x} ${y})"><circle class="${fill}" r="${r}"/><ellipse class="no-fill" rx="${r * 1.7}" ry="${r * .45}" transform="rotate(-20)"/></g>`

// Home hero: a faint orbit trail stretched across the section (kept to the bottom edge on the
// left so it never runs through the copy) ...
export const heroDoodles = svg('hero-doodles', '0 0 1200 600', `
  <path class="trail" vector-effect="non-scaling-stroke" d="M-40 596C300 588 520 600 760 560S1100 420 1260 380"/>
  <path class="trail" vector-effect="non-scaling-stroke" d="M760 -10C820 50 960 60 1040 20"/>`,
' preserveAspectRatio="none"')
// ... and the planet and stars are anchored to the photo, so they move with it at every width.
const heroStar = (cls, body, vb = '0 0 40 40') => svg(`hero-star ${cls}`, vb, body)
export const heroStars = [
  heroStar('hs-planet', planet(30, 20, 11, 'fp'), '0 0 60 40'),
  heroStar('hs-a', spark(20, 20, 1.4, 'fl', 'twinkle')),
  heroStar('hs-b', spark(20, 20, 1.1, 'fv', 'twinkle')),
  heroStar('hs-c', spark(20, 20, 1, 'fm', 'twinkle')),
].join('')

// Subject stickers that poke out of each programme card.
export const subjectArt = {
  pink: svg('card-art', '0 0 72 72', `
    <rect class="fp" x="6" y="38" width="28" height="28" rx="6"/><rect class="fl" x="38" y="38" width="28" height="28" rx="6"/><rect class="fm" x="22" y="6" width="28" height="28" rx="6"/>
    <text class="t" x="20" y="58" text-anchor="middle">1</text><text class="t" x="52" y="58" text-anchor="middle">2</text><text class="t" x="36" y="26" text-anchor="middle">+</text>`),
  violet: svg('card-art', '0 0 72 72', `
    <path class="fv" d="M12 10h48a7 7 0 0 1 7 7v26a7 7 0 0 1-7 7H32L18 62V50h-6a7 7 0 0 1-7-7V17a7 7 0 0 1 7-7Z"/>
    <text class="t t-white" x="36" y="37" text-anchor="middle">Hi!</text>`),
  mint: svg('card-art', '0 0 72 72', `
    <path class="fm" d="M36 20C27 13 15 12 5 15v40c10-3 22-2 31 5Z"/><path class="fw" d="M36 20c9-7 21-8 31-5v40c-10-3-22-2-31 5Z"/>
    <path d="M12 26c6-1 12 0 17 2M12 35c6-1 12 0 17 2M43 28c5-2 11-3 17-2M43 37c5-2 11-3 17-2"/>${spark(60, 8, .55, 'fl')}`),
}

// Ticket icons for the branch facts.
export const ticketIcons = {
  Pembimbing: svg('ticket-icon', '0 0 40 40', `<circle class="fw" cx="20" cy="13" r="7"/><path class="fw" d="M7 35c1-8 6-13 13-13s12 5 13 13Z"/>${spark(33, 7, .4, 'fl')}`),
  'Hari belajar': svg('ticket-icon', '0 0 40 40', `<rect class="fw" x="5" y="8" width="30" height="27" rx="5"/><path d="M5 16h30M13 4v8M27 4v8"/><circle class="fi" cx="14" cy="24" r="2"/><circle class="fi" cx="26" cy="28" r="2"/>`),
  'Jam belajar': svg('ticket-icon', '0 0 40 40', `<circle class="fw" cx="20" cy="21" r="15"/><path d="M20 12v9l6 4"/>`),
  Lokasi: svg('ticket-icon', '0 0 40 40', `<path class="fw" d="M20 37S7 24 7 15a13 13 0 0 1 26 0c0 9-13 22-13 22Z"/><circle class="fp" cx="20" cy="15" r="5"/>`),
}

// Rocket flying through the dark branch section.
export const rocket = svg('rocket', '0 0 140 160', `
  <path class="trail trail-light" d="M30 150c10-20 4-34 20-48"/>
  <g transform="rotate(32 70 70)">
    <path class="fl" d="M60 104c0 16 4 26 10 34 6-8 10-18 10-34Z"/>
    <path class="fp" d="M50 84 32 104l20-4ZM90 84l18 20-20-4Z"/>
    <path class="fw" d="M70 10c20 16 26 44 20 76H50c-6-32 0-60 20-76Z"/>
    <circle class="fc" cx="70" cy="48" r="10"/>
    <path d="M52 86h36"/>
  </g>
  ${spark(124, 20, .7, 'fl', 'twinkle')}${spark(16, 40, .5, 'fw', 'twinkle')}`)

// Paper plane looping over the learning preview.
export const paperPlane = svg('paper-plane', '0 0 200 110', `
  <path class="trail" d="M6 96c30 4 52-8 56-26 4-18-18-22-20-6-2 18 34 26 70-6"/>
  <path class="fw" d="M118 40 192 8 168 92 150 66Z"/><path d="M192 8 150 66 146 86 162 74"/>`)

// Building with a star flag for the "come visit" banner.
export const building = svg('building', '0 0 96 96', `
  <path class="fl" d="M14 40h68v48H14Z"/><path class="fp" d="M8 42 48 14l40 28Z"/>
  <rect class="fw" x="40" y="62" width="16" height="26" rx="2"/><rect class="fw" x="22" y="52" width="12" height="12" rx="2"/><rect class="fw" x="62" y="52" width="12" height="12" rx="2"/>
  <path d="M48 14V2"/><path class="fm" d="M48 2h14l-4 5 4 5H48Z"/>`)

// Crescent moon for the footer invitation.
export const moon = svg('moon', '0 0 110 90', `
  <path class="fl" d="M52 8a36 36 0 1 0 30 56A30 30 0 0 1 52 8Z"/><circle class="fi" cx="38" cy="44" r="2.5"/><path d="M36 58c5 4 11 4 16 0"/>
  ${spark(88, 18, .8, 'fw', 'twinkle')}${spark(100, 56, .5, 'fm', 'twinkle')}`)

// Per-page intro stickers: each one says what the page is about.
export const introArt = {
  program: svg('intro-art', '0 0 170 150', `
    <rect class="fc" x="28" y="104" width="112" height="22" rx="5"/><rect class="fm" x="38" y="80" width="100" height="22" rx="5" transform="rotate(-4 88 91)"/><rect class="fp" x="32" y="56" width="104" height="22" rx="5" transform="rotate(3 84 67)"/>
    <path d="M46 115h18M50 90h14M48 66h16"/>
    ${planet(108, 32, 15, 'fl')}${spark(38, 28, .9, 'fv', 'twinkle')}`),
  'metode-kumon': svg('intro-art', '0 0 170 150', `
    <rect class="fm" x="14" y="104" width="34" height="34" rx="5"/><rect class="fl" x="52" y="80" width="34" height="58" rx="5"/><rect class="fp" x="90" y="56" width="34" height="82" rx="5"/><rect class="fw" x="128" y="32" width="34" height="106" rx="5"/>
    <path class="trail" d="M24 92c20-16 34-20 46-34s30-20 46-36"/>${spark(145, 16, .9, 'fl', 'twinkle')}`),
  'tentang-kami': svg('intro-art', '0 0 170 150', `
    <path class="fl" d="M30 64h110v74H30Z"/><path class="fp" d="M20 66 85 22l65 44Z"/>
    <rect class="fw" x="72" y="98" width="26" height="40" rx="3"/><rect class="fw" x="42" y="82" width="20" height="18" rx="3"/><rect class="fw" x="108" y="82" width="20" height="18" rx="3"/>
    <path d="M85 22V6"/><path class="fm" d="M85 6h20l-6 6 6 6H85Z"/>${spark(150, 30, .8, 'fv', 'twinkle')}`),
  pendaftaran: svg('intro-art', '0 0 170 150', `
    <rect class="fw" x="38" y="20" width="96" height="122" rx="10"/><rect class="fv" x="62" y="12" width="48" height="18" rx="6"/>
    <path class="no-fill check" d="m54 56 6 6 12-12M54 86l6 6 12-12M54 116l6 6 12-12"/><path d="M82 58h36M82 88h36M82 118h24"/>
    ${spark(146, 30, .9, 'fl', 'twinkle')}${spark(26, 120, .6, 'fp', 'twinkle')}`),
  kontak: svg('intro-art', '0 0 170 150', `
    <path class="fw" d="M14 22h96a10 10 0 0 1 10 10v40a10 10 0 0 1-10 10H50l-20 18V82H14A10 10 0 0 1 4 72V32a10 10 0 0 1 10-10Z"/>
    <circle class="fi" cx="38" cy="52" r="4"/><circle class="fi" cx="60" cy="52" r="4"/><circle class="fi" cx="82" cy="52" r="4"/>
    <path class="fp" d="M134 144s-24-24-24-42a24 24 0 0 1 48 0c0 18-24 42-24 42Z"/><circle class="fw" cx="134" cy="102" r="9"/>${spark(150, 30, .8, 'fl', 'twinkle')}`),
}
export const introFallback = svg('intro-art', '0 0 160 120', `${planet(80, 60, 40, 'fl')}`)

// Fallbacks for the About page while real photos are not available yet.
export const aboutArt = {
  instructor: svg('about-art', '0 0 240 160', `
    <rect class="fl-soft no-stroke" width="240" height="160" rx="16"/>
    <rect class="fw" x="58" y="26" width="104" height="116" rx="8" transform="rotate(-5 110 84)"/>
    <text class="t t-hand" x="74" y="62" transform="rotate(-5 110 84)">3 + 2 = 5</text><text class="t t-hand" x="74" y="92" transform="rotate(-5 110 84)">4 + 2 = 6</text>
    <path class="no-fill check-pink" d="m136 54 6 6 12-14M136 84l6 6 12-14" transform="rotate(-5 110 84)"/>
    ${spark(180, 110, 2, 'fp')}<text class="t" x="180" y="116" text-anchor="middle" font-size="14">A</text>
    <path class="fp" d="m170 28 34-14 6 10-34 14Z"/><path class="fw" d="m170 28 6 10-12 2Z"/>`),
  place: svg('about-art', '0 0 240 160', `
    <rect class="fv-soft no-stroke" width="240" height="160" rx="16"/>
    <rect class="fw" x="150" y="18" width="62" height="50" rx="6"/><path d="M181 18v50M150 43h62"/>${spark(196, 30, .5, 'fl')}
    <path class="fc" d="M30 96h120v10H30Z"/><path d="M42 106v34M138 106v34"/>
    <rect class="fp" x="160" y="104" width="34" height="8" rx="3"/><path d="M164 112v28M190 112v28M162 80v24"/><rect class="fm" x="158" y="74" width="10" height="34" rx="3"/>
    <rect class="fw" x="54" y="80" width="40" height="16" rx="2" transform="rotate(-6 74 88)"/><path class="fl" d="m106 92 26-14 4 6-26 14Z"/>`),
}

// 1954 worksheet doodle on the Method page.
export const firstWorksheet = svg('first-sheet', '0 0 220 150', `
  <rect class="fw" x="20" y="14" width="150" height="124" rx="8" transform="rotate(-4 95 76)"/>
  <g transform="rotate(-4 95 76)"><text class="t t-small" x="36" y="38">1954</text>
  <text class="t t-hand" x="36" y="70">1 + 1 = 2</text><text class="t t-hand" x="36" y="98">2 + 1 = 3</text><text class="t t-hand" x="36" y="126">3 + 1 = <tspan class="t-pink">4</tspan></text>
  <path class="no-fill check-pink" d="m134 60 6 6 12-14M134 88l6 6 12-14"/></g>
  <g transform="rotate(38 190 80)"><rect class="fl" x="182" y="20" width="16" height="96" rx="3"/><path class="fp" d="M182 20h16v14h-16Z"/><path class="fw" d="M182 116h16l-8 18Z"/></g>`)

// Question bubble beside the FAQ heading.
export const questionBubble = svg('q-bubble', '0 0 80 70', `
  <path class="fl" d="M12 6h46a10 10 0 0 1 10 10v24a10 10 0 0 1-10 10H34L18 64V50h-6A10 10 0 0 1 2 40V16A10 10 0 0 1 12 6Z"/>
  <text class="t" x="35" y="38" text-anchor="middle" font-size="30">?</text>${spark(72, 12, .5, 'fp', 'twinkle')}`)

// Mini map on the contact location card.
export const miniMap = svg('mini-map', '0 0 260 120', `
  <rect class="fm-soft no-stroke" width="260" height="120" rx="12"/>
  <path class="road" d="M-10 84C60 70 120 96 270 60M150 -10c-6 50 4 90-10 140"/>
  <path class="road-line" d="M-10 84C60 70 120 96 270 60M150 -10c-6 50 4 90-10 140"/>
  <rect class="fw" x="28" y="22" width="34" height="26" rx="4"/><rect class="fw" x="196" y="84" width="40" height="24" rx="4"/>
  <path class="fp" d="M168 68s-18-18-18-31a18 18 0 0 1 36 0c0 13-18 31-18 31Z"/><circle class="fw" cx="168" cy="37" r="7"/>
  ${spark(232, 22, .7, 'fl')}`)
