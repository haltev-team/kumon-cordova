// Automated responsive test.  Usage:  node tests/responsive.mjs [--widths=360,390,1280]
// Needs only Node and Google Chrome (set CHROME_PATH if Chrome is installed elsewhere).
// 1. builds the site, 2. copies it to a temp folder with relative paths (no server needed),
// 3. loads every page at every width in headless Chrome, 4. prints a report.
// Exit code is 1 when any check fails, so it can run before publishing.
import { execFileSync } from 'node:child_process'
import { cp, mkdtemp, readFile, writeFile, readdir, rm } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, relative, sep } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const widthArg = process.argv.find(a => a.startsWith('--widths='))
const WIDTHS = widthArg ? widthArg.split('=')[1].split(',').map(Number) : [320, 360, 390, 430, 768, 820, 1024, 1280, 1440]
const PAGES = ['index.html', 'program/index.html', 'metode-kumon/index.html', 'tentang-kami/index.html', 'pendaftaran/index.html', 'kontak/index.html']

const chrome = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
].find(p => p && existsSync(p))
if (!chrome) { console.error('Chrome tidak ditemukan. Atur CHROME_PATH.'); process.exit(2) }

console.log('Membangun situs...')
execFileSync(process.execPath, ['build.mjs'], { cwd: root, stdio: 'inherit' })

const work = await mkdtemp(join(tmpdir(), 'kumon-responsive-'))
const site = join(work, 'site')
await cp(root, site, { recursive: true, filter: src => !src.includes(`${sep}tests`) && !src.includes(`${sep}.git`) })

// Root-absolute links (/styles.css, /program/) do not work over file://, so make them relative.
for (const page of PAGES) {
  const file = join(site, page)
  const depth = page.split('/').length - 1
  const prefix = depth ? '../'.repeat(depth) : './'
  let html = await readFile(file, 'utf8')
  html = html.replace(/(href|src)="\/(?!\/)/g, `$1="${prefix}`).replace(/(href="[^"#?]*\/)"/g, '$1index.html"')
  await writeFile(file, html)
}

const checks = await readFile(join(root, 'tests', 'responsive-checks.js'), 'utf8')
await writeFile(join(work, 'harness.html'), `<!doctype html><meta charset="utf-8"><body style="margin:0">
<script>const PAGES = ${JSON.stringify(PAGES)}; const WIDTHS = ${JSON.stringify(WIDTHS)};</script>
<script>${checks}</script>`)

console.log(`Menguji ${PAGES.length} halaman x ${WIDTHS.length} lebar layar (${WIDTHS.join(', ')} px)...`)
const dom = execFileSync(chrome, [
  '--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files',
  '--no-first-run', '--no-default-browser-check', `--user-data-dir=${join(work, 'profile')}`,
  '--virtual-time-budget=240000', '--dump-dom', pathToFileURL(join(work, 'harness.html')).href,
], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'], timeout: 300000 })

// The harness script also contains the marker text, so read from the LAST marker (the real output).
const marker = '<pre id="result">'
const start = dom.lastIndexOf(marker)
const end = dom.indexOf('</pre>', start)
if (start < 0 || end < 0 || !dom.slice(start + marker.length, end).trim().startsWith('[')) {
  console.error('Tes tidak selesai: hasil tidak ditemukan.'); process.exit(2)
}
const decode = s => s.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#39;/g, "'").replace(/&amp;/g, '&')
const results = JSON.parse(decode(dom.slice(start + marker.length, end)))

// Report: a page x width grid, then the details grouped per issue.
const label = page => page.replace('/index.html', '').replace('index.html', 'beranda')
const pad = (s, n) => String(s).padEnd(n)
console.log(`\n${pad('halaman', 14)}${WIDTHS.map(w => pad(w, 8)).join('')}`)
for (const page of PAGES) {
  const row = WIDTHS.map(width => {
    const { issues } = results.find(r => r.page === page && r.width === width)
    const fails = issues.filter(i => i.level === 'fail').length
    const warns = issues.length - fails
    return pad(fails ? `✗ ${fails}` : warns ? `! ${warns}` : '✓', 8)
  })
  console.log(`${pad(label(page), 14)}${row.join('')}`)
}

const grouped = new Map()
for (const { page, width, issues } of results) {
  for (const issue of issues) {
    const key = `${issue.level}|${issue.type}|${issue.detail.replace(/\(.*?\)|\d+(\.\d+)?px/g, '').trim()}|${label(page)}`
    if (!grouped.has(key)) grouped.set(key, { ...issue, page: label(page), widths: [] })
    grouped.get(key).widths.push(width)
  }
}
const all = [...grouped.values()]
const fails = all.filter(i => i.level === 'fail')
const warns = all.filter(i => i.level === 'warn')
const print = (title, list) => {
  if (!list.length) return
  console.log(`\n${title}`)
  for (const i of list) console.log(`  [${i.type}] ${i.page} @ ${i.widths.join(', ')}px: ${i.detail}`)
}
print('GAGAL', fails)
print('PERINGATAN', warns)
console.log(`\nRingkasan: ${results.length} pengujian, ${fails.length} masalah gagal, ${warns.length} peringatan.`)

await rm(work, { recursive: true, force: true }).catch(() => {})
process.exit(fails.length ? 1 : 0)
