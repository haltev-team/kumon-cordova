// Close the mobile menu with Escape and return focus to its toggle.
const menu = document.querySelector('.mobile-menu')
if (menu) {
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus() }
  })
}

const motionPreference = matchMedia('(prefers-reduced-motion: reduce)')
const motionElements = document.querySelectorAll('.twinkle, .rocket, .moons, .moons .moon')
const activeMotion = new Map()
const randomBetween = (min, max) => min + Math.random() * (max - min)

function moveOrnament(element, previous = {}) {
  const twinkle = element.classList.contains('twinkle')
  const orbit = element.matches('.moons, .moons .moon')
  const target = twinkle
    ? { opacity: randomBetween(.65, 1), scale: randomBetween(.8, 1.08) }
    : orbit
      ? { rotate: `${randomBetween(-28, 28)}deg` }
      : { translate: `${randomBetween(-7, 7)}px ${randomBetween(-10, 3)}px`, rotate: `${randomBetween(-3, 3)}deg` }
  const animation = element.animate([previous, target], {
    duration: twinkle ? randomBetween(5500, 11000) : randomBetween(11000, 21000),
    delay: randomBetween(1000, 5000),
    easing: 'ease-in-out',
    fill: 'both',
  })
  activeMotion.set(element, animation)
  animation.onfinish = () => {
    if (activeMotion.get(element) !== animation) return
    moveOrnament(element, target)
    animation.cancel()
  }
}

function syncOrnamentMotion() {
  if (motionPreference.matches || document.hidden) {
    for (const animation of activeMotion.values()) animation.cancel()
    activeMotion.clear()
    return
  }
  for (const element of motionElements) {
    if (!activeMotion.has(element)) moveOrnament(element)
  }
}

motionPreference.addEventListener('change', syncOrnamentMotion)
document.addEventListener('visibilitychange', syncOrnamentMotion)
syncOrnamentMotion()
