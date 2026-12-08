// Runs inside headless Chrome. Loads every page into an iframe of a fixed width, inspects the
// rendered layout and writes the results as JSON into <pre id="result">.
/* global PAGES, WIDTHS */
const VIEW_HEIGHT = 900

const describe = el => {
  if (!el || el.nodeType !== 1) return '(text)'
  let s = el.tagName.toLowerCase()
  if (el.id) s += `#${el.id}`
  const cls = typeof el.className === 'string' ? el.className : el.className?.baseVal
  if (cls) s += '.' + cls.trim().split(/\s+/).slice(0, 3).join('.')
  const text = (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40)
  return text ? `${s} "${text}"` : s
}
// Content of a closed <details> (mobile menu panel, FAQ answers) is not on screen.
const inClosedDetails = el => {
  const details = el.matches('details') ? el.parentElement?.closest('details') : el.closest('details')
  return !!details && !details.open && !el.closest('summary')
}
const visible = (win, el) => {
  if (inClosedDetails(el)) return false
  for (let node = el; node && node.nodeType === 1; node = node.parentElement) {
    const cs = win.getComputedStyle(node)
    if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) return false
  }
  const r = el.getBoundingClientRect()
  return r.width > 0 && r.height > 0
}
const isVisuallyHidden = el => !!el.closest('.visually-hidden, .skip')
const isDecor = el => !!el.closest('svg[aria-hidden="true"], [aria-hidden="true"]')
const area = r => Math.max(0, r.width) * Math.max(0, r.height)
const intersect = (a, b) => {
  const w = Math.min(a.right, b.right) - Math.max(a.left, b.left)
  const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)
  return w > 0 && h > 0 ? w * h : 0
}

function textRects(win, doc) {
  const out = []
  const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT)
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!node.textContent.trim()) continue
    const el = node.parentElement
    if (!el || el.closest('svg, script, style, .visually-hidden, .skip') || !visible(win, el)) continue
    const range = doc.createRange()
    range.selectNodeContents(node)
    for (const r of range.getClientRects()) if (r.width > 1 && r.height > 1) out.push({ r, el })
  }
  return out
}

function checkPage(win, doc, width, page) {
  const issues = []
  const add = (level, type, detail) => issues.push({ level, type, detail })
  const vw = doc.documentElement.clientWidth

  // 1. Horizontal scrolling
  const sw = doc.documentElement.scrollWidth
  if (sw > vw + 1) add('fail', 'horizontal-scroll', `halaman selebar ${sw}px pada viewport ${vw}px`)

  // 2. Content outside the viewport (decorative art is allowed to bleed and be clipped)
  for (const el of doc.body.querySelectorAll('*')) {
    if (isDecor(el) || isVisuallyHidden(el) || !visible(win, el)) continue
    const r = el.getBoundingClientRect()
    if (r.right > vw + 1 || r.left < -1) {
      add('fail', 'outside-viewport', `${describe(el)} (kiri ${Math.round(r.left)}, kanan ${Math.round(r.right)})`)
    }
  }

  // 3. Text that overflows its own box (long words, fixed widths)
  for (const el of doc.body.querySelectorAll('h1, h2, h3, p, li, dt, dd, summary, address, .button, .ticket-value')) {
    if (!visible(win, el) || isVisuallyHidden(el)) continue
    if (el.scrollWidth > el.clientWidth + 2) add('fail', 'text-overflow', `${describe(el)} (${el.scrollWidth}px > ${el.clientWidth}px)`)
  }

  // 4. Decorative SVG covering text
  const texts = textRects(win, doc)
  for (const svg of doc.querySelectorAll('svg[aria-hidden="true"]')) {
    if (svg.closest('a, button, summary, .ticket-label') || !visible(win, svg)) continue
    const s = svg.getBoundingClientRect()
    // Full-section background layers (e.g. the hero orbit trail) sit behind text by design.
    const parent = svg.parentElement.getBoundingClientRect()
    if (s.width >= parent.width * .9 && s.height >= parent.height * .9) continue
    for (const { r, el } of texts) {
      const hit = intersect(s, r)
      if (hit > 120 || (hit > 0 && hit / area(r) > .25)) {
        add('fail', 'art-over-text', `${describe(svg)} menutupi ${describe(el)} (${Math.round(hit)}px²)`)
      }
    }
  }

  // 4b. Decorative SVGs must stay readable: not hidden, not clipped, not tiny, not over buttons
  const clipRect = el => {
    // Visible area = viewport ∩ every ancestor that clips its overflow.
    let box = { left: 0, top: -Infinity, right: vw, bottom: Infinity }
    for (let node = el.parentElement; node && node !== doc.body; node = node.parentElement) {
      const cs = win.getComputedStyle(node)
      if (/(hidden|clip|auto|scroll)/.test(cs.overflowX + cs.overflowY)) {
        const r = node.getBoundingClientRect()
        box = { left: Math.max(box.left, r.left), top: Math.max(box.top, r.top), right: Math.min(box.right, r.right), bottom: Math.min(box.bottom, r.bottom) }
      }
    }
    return box
  }
  const controls = [...doc.querySelectorAll('a, button, summary, input')].filter(el => visible(win, el) && !isVisuallyHidden(el))
  for (const svg of doc.querySelectorAll('svg.ill, svg.photo-ornament, svg.planet-sticker, svg.galaxy')) {
    if (svg.closest('details:not([open]) > :not(summary)')) continue
    const parent = svg.parentElement.getBoundingClientRect()
    const s = svg.getBoundingClientRect()
    const background = s.width >= parent.width * .9 && s.height >= parent.height * .9
    if (!visible(win, svg)) {
      if (!background) add('warn', 'art-hidden', `${describe(svg)} disembunyikan`)
      continue
    }
    if (background) continue
    const c = clipRect(svg)
    const shown = intersect(s, c) / area(s)
    if (shown < .8) add('fail', 'art-clipped', `${describe(svg)} hanya ${Math.round(shown * 100)}% terlihat`)
    if (s.width < 22) add('warn', 'art-tiny', `${describe(svg)} lebar ${Math.round(s.width)}px`)
    for (const el of controls) {
      if (svg.closest('a, button, summary') || el.contains(svg)) continue
      const hit = intersect(s, el.getBoundingClientRect())
      if (hit > 60) add('fail', 'art-over-control', `${describe(svg)} menutupi ${describe(el)} (${Math.round(hit)}px²)`)
    }
  }

  // 5. Tap targets (WCAG 2.5.8: at least 24x24, inline links in sentences are exempt)
  for (const el of doc.querySelectorAll('a, button, summary, input')) {
    if (!visible(win, el) || isVisuallyHidden(el)) continue
    if (win.getComputedStyle(el).display === 'inline') continue
    const r = el.getBoundingClientRect()
    if (r.height < 24 || r.width < 24) add('fail', 'tap-target', `${describe(el)} ${Math.round(r.width)}x${Math.round(r.height)}px`)
    else if (vw <= 820 && r.height < 40) add('warn', 'tap-target-small', `${describe(el)} tinggi ${Math.round(r.height)}px`)
  }

  // 6. Font size
  const seen = new Set()
  for (const { el } of texts) {
    if (seen.has(el)) continue
    seen.add(el)
    const size = parseFloat(win.getComputedStyle(el).fontSize)
    if (size < 12) add('fail', 'font-too-small', `${describe(el)} ${size}px`)
    else if (size < 13.5 && vw <= 820) add('warn', 'font-small', `${describe(el)} ${size}px`)
  }

  // 7. Images
  for (const img of doc.images) {
    if (img.complete && img.naturalWidth === 0) add('fail', 'broken-image', img.getAttribute('src'))
  }

  // 8. Navigation: desktop nav above 960px, menu button below; header stays one row
  const desktopNav = doc.querySelector('.desktop-nav')
  const menu = doc.querySelector('.mobile-menu')
  const header = doc.querySelector('.header')
  if (vw > 960) {
    if (!desktopNav || !visible(win, desktopNav)) add('fail', 'nav', 'navigasi desktop tidak terlihat')
    else if (desktopNav.getBoundingClientRect().height > 60) add('fail', 'nav', 'navigasi desktop turun ke dua baris')
  } else {
    if (desktopNav && visible(win, desktopNav)) add('fail', 'nav', 'navigasi desktop masih tampil di layar kecil')
    if (!menu || !visible(win, menu)) add('fail', 'nav', 'tombol Menu tidak terlihat')
    else {
      menu.open = true
      const panel = menu.querySelector('nav')
      const p = panel.getBoundingClientRect()
      if (p.right > vw + 1 || p.left < -1) add('fail', 'menu', 'panel menu keluar dari layar')
      if (p.bottom > VIEW_HEIGHT + 1 && panel.scrollHeight <= panel.clientHeight) add('fail', 'menu', 'panel menu lebih tinggi dari layar dan tidak bisa di-scroll')
      for (const a of panel.querySelectorAll('a')) {
        if (a.getBoundingClientRect().height < 40) add('fail', 'menu', `${describe(a)} terlalu pendek untuk disentuh`)
      }
      menu.open = false
    }
  }
  if (header && header.getBoundingClientRect().height > 110) add('fail', 'header', `header setinggi ${Math.round(header.getBoundingClientRect().height)}px`)

  return { page, width, issues }
}

async function run() {
  const results = []
  for (const width of WIDTHS) {
    for (const page of PAGES) {
      const frame = document.createElement('iframe')
      frame.style.cssText = `width:${width}px;height:${VIEW_HEIGHT}px;border:0;display:block`
      const loaded = new Promise(resolve => { frame.onload = resolve })
      frame.src = `site/${page}`
      document.body.append(frame)
      try {
        await loaded
        const win = frame.contentWindow
        await win.document.fonts.ready
        await new Promise(r => setTimeout(r, 400))
        results.push(checkPage(win, win.document, width, page))
      } catch (error) {
        results.push({ page, width, issues: [{ level: 'fail', type: 'error', detail: String(error) }] })
      }
      frame.remove()
    }
  }
  const out = document.createElement('pre')
  out.id = 'result'
  out.textContent = JSON.stringify(results)
  document.body.append(out)
}
run()
