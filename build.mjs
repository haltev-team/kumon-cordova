import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import { branch } from './branch.mjs'
import * as art from './illustrations.mjs'
import { englishPath, englishHtml } from './english.mjs'

// [slug, nav label, <title>, description, intro colour]
const pages = [
  ['', 'Beranda', 'Program dan Tes Penempatan', 'Kenali cara belajar di Kumon Galaxy dan tanyakan jadwal tes penempatan anak.', 'cobalt'],
  ['program', 'Program', 'Program Belajar', 'Lihat materi latihan pada program Kumon Galaxy.', 'pink'],
  ['metode-kumon', 'Metode Kumon', 'Cara Belajar dengan Metode Kumon', 'Pelajari titik mulai, lembar latihan, dan peran pembimbing Kumon.', 'violet'],
  ['tentang-kami', 'Tentang Kami', 'Kenali Pembimbing dan Tempat Belajar', 'Kenali cabang kami sebelum berkunjung.', 'mint'],
  ['pendaftaran', 'Pendaftaran', 'Pendaftaran dan Tes Penempatan', 'Ketahui proses pendaftaran dan siapkan pertanyaan untuk kunjungan pertama.', 'lemon'],
  ['kontak', 'Kontak', 'Lokasi dan Kontak', 'Informasi kunjungan, biaya, dan jadwal kelas Kumon Galaxy.', 'cobalt'],
]

const escape = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char])
const name = escape(branch.name)
const external = url => /^(https?:|mailto:)/.test(url)
const instagramIcon = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle class="social-dot" cx="17.5" cy="6.5" r="1"/></svg>'
const whatsappIcon = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20.5 11.7a8.5 8.5 0 0 1-12.7 7.4L3 20.5l1.4-4.7a8.5 8.5 0 1 1 16.1-4.1Z"/><path d="M8.5 8.1c-.7.7-.5 2.7 1.5 4.7s3.9 2.3 4.7 1.6l.7-.7-2.1-1.2-.7.7c-1.2-.5-2.3-1.6-2.8-2.8l.7-.7-1.2-2.2Z" stroke-linejoin="round"/></svg>'
const link = (url, text, type = 'text-link') => external(url)
  ? `<a class="${type}" href="${escape(url)}" target="_blank" rel="noopener">${text}<span class="visually-hidden"> (tab baru)</span></a>`
  : `<a class="${type}" href="${escape(url)}">${text}</a>`
const assessment = () => link('/pendaftaran/', 'Tanya jadwal tes penempatan', 'button')
const media = (file, alt, className = '') => existsSync(new URL(`./assets/${file}`, import.meta.url))
  ? `<img class="${className}" src="/assets/${file}" alt="${escape(alt)}">` : ''
const logo = media('kumon-logo.png', '', 'logo') || media('logo.svg', '', 'logo') || media('logo.png', '', 'logo')

// Galaxy illustration: a smiling planet (the Kumon face as a planet) orbited by the three programs.
const sparkle = (x, y, s, cls = '') => `<path class="spark ${cls}" transform="translate(${x} ${y}) scale(${s})" d="M0-12C1.5-2 2-1.5 12 0 2 1.5 1.5 2 0 12-1.5 2-2 1.5-12 0-2-1.5-1.5-2 0-12Z"/>`
const moons = [['1+2', 'pink'], ['ABC', 'violet'], ['Aa', 'mint']]
const galaxy = `<svg class="galaxy" viewBox="0 0 420 420" role="img" aria-label="Ilustrasi planet tersenyum dikelilingi tiga program: Matematika, Bahasa Inggris, dan Bahasa Indonesia">
  ${sparkle(46, 60, 1.4)}${sparkle(372, 48, 1)}${sparkle(390, 300, 1.6)}${sparkle(30, 330, .9)}${sparkle(300, 395, .7)}${sparkle(120, 20, .6)}
  <ellipse class="orbit-line" cx="210" cy="210" rx="170" ry="170"/>
  <g class="planet">
    <path class="planet-ring" transform="rotate(-14 210 275)" d="M50 275A160 32 0 0 1 370 275"/>
    <circle cx="210" cy="210" r="104" class="planet-body"/>
    <path class="planet-line" d="M216 104c-60-4-110 44-111 106-1 60 46 108 106 109 61 1 108-46 107-107-1-57-44-104-102-108"/>
    <path class="planet-eye" d="M176 172c-6 0-10 8-10 15s4 11 8 11 10-5 10-13-2-13-8-13zM246 180c-5 0-8 6-8 12s4 9 8 9 8-4 8-11-2-10-8-10z"/>
    <path class="planet-line" d="M168 246c22 26 66 27 88-2"/>
    <path class="planet-ring" transform="rotate(-14 210 275)" d="M50 275A160 32 0 0 0 370 275"/>
  </g>
  <g class="moons">${moons.map(([label, colour], i) => {
    const angle = (i * 120 - 90) * Math.PI / 180
    const x = (210 + 170 * Math.cos(angle)).toFixed(1), y = (210 + 170 * Math.sin(angle)).toFixed(1)
    return `<g class="moon moon-${colour}"><circle cx="${x}" cy="${y}" r="38"/><text x="${x}" y="${y}" dy=".35em">${label}</text></g>`
  }).join('')}</g>
</svg>`
const planetSticker = `<svg class="planet-sticker" viewBox="0 0 160 120" aria-hidden="true"><circle cx="80" cy="60" r="42"/><path class="ring" d="M22 78c-14 10-12 20 6 20 30 0 82-20 112-46 14-12 10-22-8-20"/><path class="eye" d="M66 48c-3 0-5 4-5 7s2 5 4 5 5-2 5-6-1-6-4-6zM96 52c-2 0-4 3-4 6s2 4 4 4 4-2 4-5-1-5-4-5z"/><path class="mouth" d="M64 74c10 10 26 10 34-1"/></svg>`

const slugFor = label => pages.find(([, navLabel]) => navLabel === label)?.[0]
const intro = (label, heading, copy) => `<section class="intro"><div class="wrap intro-inner"><div><p class="eyebrow">${label}</p><h1>${heading}</h1><p class="lead">${copy}</p></div>${art.introArt[slugFor(label)] || planetSticker}</div></section>`
const rows = items => `<ul class="rows">${items.map(([title, copy]) => `<li><h2>${title}</h2><p>${copy}</p></li>`).join('')}</ul>`
const band = (heading, copy, action, colour = 'violet', illustration = '') => `<section class="wrap visit-banner"><div class="band-inner block-${colour}">${illustration}<div class="visit-copy"><h2>${heading}</h2><p>${copy}</p></div>${action}</div></section>`
const visitBanner = () => band('Ingin melihat tempat belajarnya?', 'Tanyakan jadwal kunjungan dan cari tahu lokasi cabang.', link('/kontak/', 'Lihat lokasi dan kontak', 'button'), 'violet', art.building)
const subjects = [
  ['Matematika', 'Latihan dapat dimulai dari mengenal angka dan berhitung. Setelah menguasai operasi dasar, anak berlatih mengerjakan pecahan dan desimal sebelum melangkah ke materi yang lebih lanjut.', '1+2', 'pink'],
  ['Bahasa Inggris (EFL)', 'Gambar dan audio membantu anak menghubungkan kata bahasa Inggris dengan benda yang dikenalnya. Dari latihan menyimak dan menirukan ucapan, anak beranjak ke membaca kalimat dan memahami isi teks.', 'ABC', 'violet'],
  ['Bahasa Indonesia', 'Anak berlatih mengenali kata dan memahami kalimat. Saat bacaannya semakin panjang, anak belajar menemukan gagasan utama dan merangkum isi teks.', 'Aa', 'mint'],
].filter(([subject]) => branch.programs.includes(subject))
const subjectCard = tag => ([title, copy, glyph, colour]) => `<article class="card has-art subject-${colour}">${art.subjectArt[colour] || ''}<div class="card-top"><span class="glyph" aria-hidden="true">${glyph}</span><${tag}>${title}</${tag}></div><p>${copy}</p></article>`
const curricula = {
  Matematika: {
    id: 'matematika',
    promise: 'Dari berhitung hingga kalkulus',
    focus: 'Program ini memiliki 20 level utama, dari 6A hingga O, serta empat level pilihan. Lembar kerjanya menguatkan keterampilan berhitung sebagai bekal untuk mempelajari konsep matematika yang lebih kompleks.',
    stages: [
      ['Mengenal bilangan', 'Anak berlatih menyebut dan menulis angka serta membaca urutan bilangan.'],
      ['Menguasai operasi hitung', 'Latihan berkembang dari penjumlahan dan pengurangan ke perkalian dan pembagian. Anak kemudian memakai keterampilan itu saat mengerjakan pecahan dan desimal.'],
      ['Mengerjakan materi lanjut', 'Program berlanjut hingga materi matematika SMA, termasuk kalkulus diferensial dan integral.'],
    ],
    source: 'https://id.kumonglobal.com/matematika/?lang=id',
  },
  'Bahasa Inggris (EFL)': {
    id: 'bahasa-inggris',
    promise: 'Dari menyimak kata hingga memahami bacaan',
    focus: 'English as a Foreign Language dirancang untuk siswa yang bahasa pertamanya bukan bahasa Inggris. Fokusnya adalah memahami bacaan bahasa Inggris secara mandiri.',
    stages: [
      ['Mengenal kata lewat gambar dan audio', 'Anak melihat gambar, menyimak pengucapan kata, lalu mencoba mengucapkannya.'],
      ['Membaca dan memahami kalimat', 'Anak membaca sambil menyimak audio. Arti kata baru dalam bahasa Indonesia dan catatan pada lembar kerja membantu anak memahami ungkapan yang ditemuinya.'],
      ['Memahami bacaan yang lebih panjang', 'Anak menggunakan kosakata dan pola kalimat yang sudah dipelajari untuk menangkap isi teks dengan lebih mandiri.'],
    ],
    source: 'https://id.kumonglobal.com/bahasa-inggris-efl/?lang=id',
  },
  'Bahasa Indonesia': {
    id: 'bahasa-indonesia',
    promise: 'Dari membaca kalimat hingga menangkap maksud penulis',
    focus: 'Program ini melatih anak membaca dengan tepat, memahami maksud penulis, dan menyampaikan kembali isi bacaan dengan kalimat yang jelas.',
    stages: [
      ['Mengenal kata dan kalimat', 'Anak menghubungkan kata dengan gambar, lalu berlatih membaca dan menulis kalimat sederhana.'],
      ['Memahami isi paragraf', 'Anak berlatih mencari gagasan utama, mengenali informasi pendukung, dan menceritakan kembali isi bacaan.'],
      ['Membaca berbagai jenis teks', 'Di tingkat lanjut, anak berlatih menarik kesimpulan dan menelaah isi bacaan dari berbagai jenis teks.'],
    ],
    source: 'https://id.kumonglobal.com/bahasa-indonesia/?lang=id',
  },
}
const curriculumCard = ([title, , , colour]) => {
  const { id, focus, stages, source, promise } = curricula[title]
  return `<article id="${id}" class="curriculum subject-${colour}">
    <div class="curriculum-overview">
      ${art.subjectArt[colour] || ''}
      <h2>${title}</h2>
      <p class="curriculum-promise">${promise}</p>
      <p>${focus}</p>
    </div>
    <div class="curriculum-materials">
      <h3>Materi yang dipelajari</h3>
      <ol class="curriculum-stages">${stages.map(([label, copy]) => `<li><strong>${label}</strong><p>${copy}</p></li>`).join('')}</ol>
      ${link(source, `Lihat panduan ${title} dari Kumon Indonesia`)}
    </div>
  </article>`
}
const curriculumPicker = ([title, , , colour]) => {
  const { id, promise } = curricula[title]
  return `<a class="curriculum-choice subject-${colour}" href="#${id}"><strong>${title}</strong><span>${promise}</span><span class="curriculum-arrow" aria-hidden="true">↓</span></a>`
}
const chat = message => branch.whatsapp
  ? `https://wa.me/${branch.whatsapp}?text=${encodeURIComponent(message)}`
  : branch.email ? `mailto:${branch.email}?body=${encodeURIComponent(message)}` : ''
const ask = chat(`Halo ${branch.name}, saya ingin bertanya tentang jadwal tes penempatan anak.`)
const visit = chat(`Halo ${branch.name}, saya ingin melihat tempat belajar dan bertanya tentang program untuk anak saya. Kapan saya bisa berkunjung?`)
const classInfo = chat(`Halo ${branch.name}, saya ingin bertanya tentang biaya dan jadwal kelas untuk program ___. Anak saya berusia ___ tahun.`)
const faqs = [
  ['Berapa biayanya?', branch.fees ? escape(branch.fees) : 'Hubungi cabang untuk menanyakan biaya pendaftaran dan biaya bulanan untuk program yang Anda pilih.'],
  ['Apakah anak usia prasekolah bisa ikut?', 'Pembimbing dapat membantu menilai kesiapan anak dan menjelaskan bentuk latihan yang sesuai untuk tahap belajarnya.'],
  ['Apa yang dilihat saat tes penempatan?', 'Pembimbing melihat kemampuan anak saat mengerjakan latihan. Hasilnya dipakai untuk memilih materi yang bisa mulai dikerjakan anak secara mandiri.'],
  ['Kapan jadwal kelasnya?', branch.classSchedule ? escape(branch.classSchedule) : 'Tanyakan pilihan hari dan jam kelas saat menghubungi cabang.'],
  ['Bagaimana latihan di rumah?', 'Anak mengerjakan lembar kerja secara rutin di rumah. Orang tua bisa membantu dengan menyiapkan waktu belajar yang konsisten dan memberi apresiasi saat anak menyelesaikan latihannya.'],
]

// Branch facts as "tickets": only rendered when the data exists in branch.mjs.
const facts = [
  branch.instructor && ['Pembimbing', escape(branch.instructor), 'lemon'],
  branch.studyDays?.length && ['Hari belajar', branch.studyDays.map(escape).join('<br>atau '), 'pink'],
  branch.studyHours && ['Jam belajar', escape(branch.studyHours), 'mint'],
  (branch.shortAddress || branch.address) && ['Lokasi', escape(branch.shortAddress || branch.address), 'violet'],
].filter(Boolean)
const branchStarStyles = [
  ['255 255 255 / .9', '1.5px', '2.5px'],
  ['255 255 255 / .7', '1px', '2px'],
  ['255 210 63 / .9', '1.5px', '2.5px'],
  ['255 255 255 / .5', '1px', '2px'],
]
const branchStars = Array.from({ length: 40 }, (_, index) => {
  const [colour, radius, edge] = branchStarStyles[index % branchStarStyles.length]
  const atEdge = index >= 30
  const x = (atEdge ? (index % 2 ? 94 : 1) + Math.random() * 5 : 1 + Math.random() * 98).toFixed(2)
  const y = (atEdge ? 9 + Math.random() * 82 : index < 16 ? 3 + Math.random() * 24 : 82 + Math.random() * 15).toFixed(2)
  return `radial-gradient(circle at ${x}% ${y}%, rgb(${colour}) 0 ${radius}, transparent ${edge})`
}).join(',')
const branchSection = facts.length ? `<section class="branch block-ink" style="--branch-stars:${branchStars}">${art.rocket}<div class="wrap">
  <div class="section-head"><h2>Kenalan dengan cabang Grand Galaxy Cordova</h2>${link('/tentang-kami/', 'Lihat tentang kami', 'text-link on-dark')}</div>
  <div class="tickets">${facts.map(([label, value, colour]) => `<div class="ticket ticket-${colour}"><p class="ticket-label">${art.ticketIcons[label] || ''}${label}</p><p class="ticket-value">${value}</p></div>`).join('')}</div>
</div></section>` : ''

const ornament = (className, path) => `<svg class="photo-ornament ${className}" viewBox="0 0 64 64" aria-hidden="true" focusable="false">${path}</svg>`
const heroPhoto = existsSync(new URL('./assets/hero-kumon.png', import.meta.url)) ? `<div class="hero-visual">
  <div class="hero-photo-frame"><img class="hero-photo" src="/assets/hero-kumon.png" width="1919" height="1280" alt="Anak dengan tas Kumon membuka pintu pusat belajar" fetchpriority="high"></div>
  ${ornament('photo-spark', '<path d="M32 3c1 17 8 24 29 29-21 5-28 12-29 29C31 44 24 37 3 32 24 27 31 20 32 3Z"/>')}
  ${ornament('photo-orbit', '<circle cx="32" cy="32" r="17"/><ellipse cx="32" cy="32" rx="30" ry="9" transform="rotate(-28 32 32)"/>')}
  ${art.heroStars}
</div>` : galaxy
const learningPhoto = existsSync(new URL('./assets/belajar-kumon.png', import.meta.url)) ? `<div class="learning-visual">
  <img class="learning-photo" src="/assets/belajar-kumon.png" width="900" height="507" alt="Seorang anak dan pendamping melihat lembar latihan bersama" loading="lazy" decoding="async">
  ${ornament('photo-pencil', '<path d="m12 40 28-28 12 12-28 28-17 5 5-17Z"/><path d="m34 18 12 12M12 40l12 12"/>')}
</div>` : ''

const testimonials = language => {
  const english = language === 'en'
  const reviews = branch.testimonials.filter(review => review.id?.trim())
  const heading = english ? 'Students’ Learning Journeys' : 'Cerita Perjalanan Belajar Siswa'
  const items = reviews.map(review => {
    const index = english ? 1 : 0
    return {
      quote: english && review.en ? review.en : review.id,
      author: review.author || (english ? 'Fictional example' : 'Contoh fiktif'),
      headline: review.headline[index],
      program: review.program[index],
      child: review.child?.[index],
      initials: review.initials,
    }
  })
  return `<section class="section block-mint testimonials" aria-labelledby="testimonials-heading">
    <div class="wrap">
      <h2 id="testimonials-heading">${heading}</h2>
      ${items.length ? `<div class="testimonial-grid" data-testimonials>
        <div class="testimonial-spotlight" aria-live="polite" aria-atomic="true">
          ${items.map((item, index) => `<div class="testimonial-panel${index === 0 ? ' is-active' : ''}" id="testimonial-panel-${index}" role="tabpanel" aria-labelledby="testimonial-tab-${index}" aria-hidden="${index !== 0}"${index === 0 ? ' tabindex="0"' : ' inert'}>
            <div class="testimonial-top"><span class="testimonial-badge">${escape(item.program)}</span><span class="testimonial-mark" aria-hidden="true">“</span></div>
            <blockquote><h3>${escape(item.headline)}</h3><p>${escape(item.quote)}</p></blockquote>
            <div class="testimonial-profile"><span class="testimonial-avatar" aria-hidden="true">${escape(item.initials)}</span><div><strong>${escape(item.author)}</strong>${item.child ? `<span>${escape(item.child)}</span>` : ''}</div></div>
          </div>`).join('')}
        </div>
        <div class="testimonial-choices" role="tablist" aria-orientation="vertical" aria-label="${english ? 'Choose a testimonial' : 'Pilih testimoni'}">
          ${items.map((item, index) => `<button class="testimonial-choice" type="button" id="testimonial-tab-${index}" role="tab" aria-controls="testimonial-panel-${index}" aria-selected="${index === 0}" tabindex="${index === 0 ? 0 : -1}">
            <strong>${escape(item.author)}</strong><span>${escape(item.program)}</span><span class="testimonial-preview">${escape(item.headline)}</span>
          </button>`).join('')}
        </div>
      </div>` : `<div class="testimonial-invite">
        <p>${english ? 'Has your child been learning with us? Tell us what practice at home looks like or share a moment you remember from class.' : 'Anak Anda sudah belajar bersama kami? Ceritakan seperti apa latihannya di rumah atau pengalaman di kelas yang paling Anda ingat.'}</p>
        <a class="button" href="${english ? '/en/contact/' : '/kontak/'}">${english ? 'Share your experience' : 'Bagikan pengalaman Anda'}</a>
      </div>`}
      ${reviews.some(review => review.sample) ? `<p class="testimonial-note">${english ? '*Note: The stories above are synthetic illustrations of student experiences with the Kumon Method.' : '*Catatan: Kisah di atas merupakan ilustrasi sintetis yang menggambarkan pengalaman belajar siswa dalam metode Kumon.'}</p>` : ''}
    </div>
  </section>`
}

const content = {
  '': `<section class="home-hero block-cobalt">${art.heroDoodles}<div class="wrap hero-layout"><div class="hero-copy"><p class="eyebrow">${name}</p><h1>Anak mulai dari materi yang bisa ia kerjakan</h1><p class="lead">Anak berlatih berhitung atau membaca dengan lembar kerja yang sesuai kemampuannya. Pembimbing menyesuaikan materi seiring kemajuan anak agar ia makin terbiasa mencoba sendiri.</p><div class="actions">${assessment()}${link('/program/', 'Lihat pilihan program', 'text-link on-dark')}</div></div>${heroPhoto}</div></section>
    <section class="block-lemon section"><div class="wrap"><div class="section-head"><h2>Apa yang ingin anak Anda latih?</h2>${link('/program/', 'Lihat materi setiap program')}</div><div class="cards">${subjects.map(subjectCard('h3')).join('')}</div></div></section>
    ${branchSection}
    <section class="block-pink section"><div class="wrap split learning-preview">${learningPhoto}<div><h2>Seperti apa anak belajar di Kumon?</h2><p>Anak mulai dari soal yang bisa ia kerjakan. Saat bentuk soalnya berubah, ia membaca contoh dan memakai cara yang sudah dipelajari. Pembimbing melihat hasil latihannya untuk memilih materi berikutnya.</p>${link('/metode-kumon/', 'Kenali Metode Kumon', 'button button-ink')}</div></div></section>
    <!--TESTIMONIALS-->
    ${visitBanner()}`,
  program: `${intro('Program', 'Apa yang akan anak Anda pelajari?', 'Jelajahi materi setiap program dari latihan awal hingga tingkat lanjut. Pembimbing membantu memilih titik mulai sesuai kemampuan anak.')}<section class="section program-section"><div class="wrap"><nav class="curriculum-nav" aria-label="Pilih program">${subjects.map(curriculumPicker).join('')}</nav><div class="curriculum-list">${subjects.map(curriculumCard).join('')}</div></div></section><section class="section block-mint"><div class="wrap"><div class="section-head"><h2>Contoh latihan di tiap tahap belajar</h2></div>${rows([
    ['Prasekolah', 'Anak dapat berlatih mencocokkan kata dengan gambar atau mengenal urutan angka.'],
    ['Usia sekolah dasar', 'Latihan dapat mencakup pecahan dan desimal, atau membaca paragraf dan menceritakan kembali isinya.'],
    ['Usia remaja', 'Seiring kemajuan, siswa dapat mengerjakan soal matematika yang lebih kompleks atau berlatih memahami dan merangkum bacaan yang lebih panjang.'],
  ])}</div></section>${band('Ingin tahu materi mana yang cocok untuk anak?', 'Ceritakan apa yang sudah bisa anak kerjakan dan bagian yang masih terasa sulit.', assessment(), 'cobalt')}`,
  'metode-kumon': `${intro('Metode Kumon', 'Dari latihan yang sudah dikuasai ke soal yang baru', 'Saat materi baru diperkenalkan, anak bisa menggunakan contoh pada lembar kerja dan keterampilan dari latihan sebelumnya.')}<section class="section"><div class="wrap">${rows([
    ['Materi awal sesuai kemampuan anak', 'Pembimbing menggunakan tes penempatan untuk memilih tingkat awal. Dua anak yang duduk di kelas yang sama bisa mulai dari lembar latihan yang berbeda.'],
    ['Lembar latihan yang disusun bertahap', 'Lembar kerja mengenalkan perubahan kecil dari satu latihan ke latihan berikutnya. Anak bisa mengulang satu bagian untuk menguatkan keterampilan yang akan ia pakai di tingkat berikutnya.'],
    ['Belajar mencoba sendiri', 'Saat menemukan soal yang belum pernah dikerjakan, anak berlatih membaca contoh dan mencoba langkah berikutnya.'],
    ['Pembimbing mengikuti perkembangan anak', 'Pembimbing memperhatikan jawaban dan cara anak mengerjakan soal. Dari situ, pembimbing bisa memberi petunjuk, memilih latihan ulang, atau mengajak anak mencoba materi berikutnya.'],
  ])}</div></section><section class="section block-mint"><div class="wrap split"><div><h2>Berawal dari latihan berhitung di rumah</h2>${art.firstWorksheet}</div><div><p>Pada 1954, guru matematika Toru Kumon menulis latihan berhitung untuk putranya. Ia menyesuaikan soal sedikit demi sedikit seiring kemajuan anaknya. Kebiasaan itulah yang menjadi dasar lembar kerja Kumon.</p>${link('https://id.kumonglobal.com/metode-kumon/?lang=id', 'Baca sejarah Metode Kumon')}</div></div></section>${band('Kenali titik mulai anak Anda', 'Lihat apa yang terjadi sebelum anak mulai belajar di Kumon.', link('/pendaftaran/', 'Lihat proses pendaftaran', 'button'), 'pink')}`,
  'tentang-kami': `${intro('Tentang Kami', 'Kenali cabang kami sebelum berkunjung', 'Saat pertama bertemu pembimbing, ceritakan materi yang disukai anak atau soal yang sering membuatnya berhenti. Percakapan ini membantu pembimbing mengenali kebiasaan belajarnya.')}
    <section class="section"><div class="wrap about"><article class="card subject-lemon">${media('pembimbing.webp', 'Pembimbing Kumon Galaxy', 'about-photo') || art.aboutArt.instructor}<h2>Kenali pembimbing kami</h2>${branch.instructor ? `<p class="instructor">${escape(branch.instructor)}</p>` : ''}<p>Saat bertemu pembimbing, Anda bisa bertanya bagaimana materi awal dipilih, kapan anak siap melanjutkan, dan bagaimana Anda bisa mendampingi latihan di rumah.</p></article><article class="card subject-violet">${media('suasana-belajar-cabang.png', 'Murid mengerjakan latihan di ruang belajar Kumon Grand Galaxy Cordova', 'about-photo classroom-photo') || media('tempat-belajar.webp', 'Ruang belajar di Kumon Galaxy', 'about-photo') || art.aboutArt.place}<h2>Lihat tempat anak akan belajar</h2><p>Saat berkunjung, Anda bisa melihat ruang belajar dan bertanya tentang kegiatan anak selama di kelas.</p>${link('/kontak/', 'Tanya jadwal kunjungan')}</article></div></section>${branchSection}${visitBanner()}`,
  pendaftaran: `${intro('Pendaftaran', 'Dari mana anak saya akan mulai belajar?', 'Lewat tes penempatan, pembimbing Kumon dapat menentukan materi awal yang sesuai dengan kemampuan anak. Saat bertemu pembimbing, Anda juga bisa bertanya tentang kegiatan di kelas dan latihan di rumah.')}
    <section class="section"><div class="wrap registration"><div><h2>Sebelum anak mulai belajar</h2><ol class="process"><li>Hubungi cabang untuk membuat janji.</li><li>Saat orientasi, tanyakan cara belajar di kelas dan latihan di rumah.</li><li>Anak mengikuti tes penempatan. Pembimbing menggunakan hasilnya untuk memilih lembar latihan pertama.</li></ol>${ask ? link(ask, 'Tanya jadwal tes penempatan', 'button') : link('/kontak/', 'Lihat informasi kontak', 'button')}</div><aside class="card subject-pink checklist"><h2>Simpan tiga pertanyaan ini untuk kunjungan pertama</h2><ul><li>Dari materi apa anak saya akan mulai?</li><li>Seperti apa latihan yang akan dikerjakan di rumah?</li><li>Bagaimana saya bisa mengetahui perkembangan anak?</li></ul></aside></div></section>
    <section class="section faq-section block-mint"><div class="wrap faq"><h2 class="faq-title">${art.questionBubble}Pertanyaan orang tua</h2>${faqs.map(([title, answer]) => `<details><summary>${title}</summary><p>${answer}</p></details>`).join('')}</div></section>${band('Siapkan kunjungan pertama', 'Cek lokasi cabang dan hubungi kami untuk menanyakan waktu kunjungan.', link('/kontak/', 'Lihat lokasi dan kontak', 'button'), 'violet')}`,
  kontak: `${intro('Kontak', 'Mau tanya biaya, jadwal kelas, atau rencana kunjungan?', 'Ceritakan usia anak dan program yang ingin Anda ketahui. Kami bisa membantu menjelaskan pilihan kelas dan cara memulai di cabang kami.')}
    <section class="section"><div class="wrap">
      <div class="contact contact-panel" aria-labelledby="contact-heading">
        ${media('tampak-depan-cabang.png', 'Tampak depan Kumon Grand Galaxy Cordova dengan papan Kumon di atas pintu masuk', 'branch-front-photo')}
        <div class="contact-content">
          <h2 id="contact-heading">Hubungi ${name}</h2>
          ${branch.phoneLabel || branch.instagram ? `<p class="contact-channels">${branch.phoneLabel ? link(`https://wa.me/${branch.whatsapp}`, `${whatsappIcon}<span class="visually-hidden">WhatsApp </span>${escape(branch.phoneLabel)}`, 'contact-channel') : ''}${branch.instagram ? link(branch.instagram, `${instagramIcon}Instagram cabang`, 'contact-channel') : ''}</p>` : ''}
          ${classInfo ? `<div class="actions">${link(classInfo, 'Tanya biaya dan jadwal kelas', 'button')}${link(visit, 'Tanya jadwal kunjungan')}</div>` : '<p>Informasi kontak cabang sedang dilengkapi.</p>'}
          <div class="location">
            <h3>Lokasi dan jam kunjungan</h3>
            ${branch.address ? `<address>${escape(branch.address)}</address>` : '<p>Alamat dan jam kunjungan cabang akan ditampilkan setelah dikonfirmasi.</p>'}
            ${branch.hours ? `<p>${escape(branch.hours)}</p>` : '<p>Tanyakan jam kunjungan melalui WhatsApp sebelum datang.</p>'}
            ${branch.mapEmbed ? `<iframe class="contact-map" title="Peta lokasi ${name}" src="${escape(branch.mapEmbed)}" width="420" height="200" loading="lazy" referrerpolicy="strict-origin-when-cross-origin"></iframe>` : ''}
            ${branch.map ? link(branch.map, 'Buka petunjuk arah') : link('https://id.kumonglobal.com/find-us/?lang=id', 'Cari cabang di Kumon Indonesia')}
          </div>
        </div>
      </div>
    </div></section>${band('Apa yang akan anak Anda pelajari?', 'Lihat contoh materi Matematika, Bahasa Inggris EFL, dan Bahasa Indonesia.', link('/program/', 'Lihat pilihan program', 'button'), 'violet')}`,
}

const pathFor = slug => slug ? `/${slug}/` : '/'
const footerStars = Array.from({ length: 48 }, () => {
  const x = (Math.random() * 98 + 1).toFixed(2)
  const y = (Math.random() * 94 + 3).toFixed(2)
  const radius = (.6 + Math.random() ** 2 * 1.15).toFixed(2)
  const opacity = (.19 + Math.random() ** 2 * .43).toFixed(2)
  return `radial-gradient(circle at ${x}% ${y}%, rgb(227 237 255 / ${opacity}) 0 ${radius}px, transparent calc(${radius}px + .45px))`
}).join(',')
const navigation = current => pages.map(([slug, label]) =>
  `<a href="${pathFor(slug)}"${slug === current ? ' aria-current="page"' : ''}>${label}</a>`).join('')
const testimonialScriptVersion = createHash('sha256').update(await readFile(new URL('./testimonials.js', import.meta.url))).digest('hex').slice(0, 10)
const languageSwitch = (slug, language) => {
  const local = pathFor(slug)
  return `<nav class="language-switch" aria-label="${language === 'en' ? 'Language' : 'Bahasa'}"><a href="${englishPath(local)}" lang="en" hreflang="en" aria-label="English"${language === 'en' ? ' aria-current="page"' : ''}>EN</a><span aria-hidden="true">|</span><a href="${local}" lang="id" hreflang="id" aria-label="Bahasa Indonesia"${language === 'id' ? ' aria-current="page"' : ''}>IND</a></nav>`
}

for (const [slug, , title, description, colour] of pages) {
  const html = `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${description}">
  <meta name="theme-color" content="#2747e8">
  <title>${title} | ${name}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@700;800&family=Figtree:wght@400;600;800&display=swap">
  <link rel="stylesheet" href="/styles.css">
  <script src="/script.js" defer></script>
${slug ? '' : `  <script src="/testimonials.js?v=${testimonialScriptVersion}" defer></script>\n`}</head>
<body class="page-${colour}">
  <a class="skip" href="#utama">Lewati ke isi halaman</a>
  <header class="header"><div class="wrap header-inner">
    <a class="brand" href="/" aria-label="${name}, Beranda">${logo || name}<span class="brand-branch">Grand Galaxy Cordova</span></a>
    <nav class="desktop-nav" aria-label="Navigasi utama">${navigation(slug)}</nav>
    <div class="header-tools"><!--LANGUAGE--><details class="mobile-menu"><summary>Menu</summary><nav aria-label="Navigasi utama">${navigation(slug)}</nav></details></div>
  </div></header>
  <main id="utama" tabindex="-1">${content[slug]}</main>
  <footer class="site-footer">
    <div class="footer-stars" aria-hidden="true" style="--footer-stars:${footerStars}"></div>
    <div class="wrap">
      <div class="footer-invitation">
        <div><h2>Anak saya akan mulai dari materi apa?</h2><p>Lewat tes penempatan, pembimbing menentukan materi awal sesuai kemampuan anak. Tanyakan jadwalnya ke cabang kami.</p></div>
        <div class="footer-actions">
          ${branch.instagram || branch.facebook ? `<nav class="footer-socials" aria-label="Media sosial cabang">
            ${branch.instagram ? link(branch.instagram, `${instagramIcon}<span>Instagram</span>`, 'footer-social-link') : ''}
            ${branch.facebook ? link(branch.facebook, '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path class="social-dot" d="M13.7 21v-8h2.7l.4-3.1h-3.1v-2c0-.9.3-1.5 1.6-1.5H17V3.6c-.3 0-1.3-.1-2.5-.1-2.5 0-4.3 1.5-4.3 4.4v2H7.4V13h2.8v8z"/></svg><span>Facebook</span>', 'footer-social-link') : ''}
          </nav>` : ''}
          ${ask ? link(ask, branch.whatsapp ? 'Tanya jadwal lewat WhatsApp' : 'Tanya jadwal lewat email', 'button') : assessment()}
        </div>
      </div>
      <div class="footer-details">
        <div class="footer-location">
          <p class="footer-name"><a href="/">${name}</a></p>
          ${branch.address ? `<address>${escape(branch.address)}</address>` : ''}
          ${branch.map ? link(branch.map, 'Buka petunjuk arah', 'footer-link') : ''}
        </div>
        <nav class="footer-nav" aria-label="Tautan footer">
          <a href="/program/">Pilihan program</a>
          <a href="/pendaftaran/">Pendaftaran &amp; FAQ</a>
          <a href="/kontak/">Lokasi &amp; Kontak</a>
        </nav>
      </div>
    </div>
  </footer>
</body>
</html>
`
  for (const language of ['id', 'en']) {
    const path = language === 'en' ? englishPath(pathFor(slug)) : pathFor(slug)
    const folder = new URL(`.${path}`, import.meta.url)
    const page = language === 'en' ? englishHtml(html.replace('<html lang="id">', '<html lang="en">'), branch, escape) : html
    await mkdir(folder, { recursive: true })
    await writeFile(new URL('index.html', folder), page.replace('<!--LANGUAGE-->', languageSwitch(slug, language)).replace('<!--TESTIMONIALS-->', () => testimonials(language)))
  }
}
